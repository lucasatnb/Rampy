import { useCallback, useEffect, useRef, useState } from "react";

export type ModoGravacao = "tela" | "audio";

export type Captura = { tempo: number; imagem: Blob };

export type ResultadoGravacao = {
  audio: Blob;
  duracao: number;
  capturas: Captura[];
};

export type EstadoGravador = "parado" | "preparando" | "gravando";

/** Corte de segurança: 10 minutos cobrem uma explicação de processo. */
export const LIMITE_SEGUNDOS = 600;
const INTERVALO_CAPTURA = 3000;
const LIMITE_CAPTURAS = 240;

type Gravador = { parar: () => void; resultado: Promise<Blob> };

type Sessao = {
  gravador: Gravador;
  fluxos: MediaStream[];
  contextos: AudioContext[];
  capturas: Captura[];
  inicio: number;
  relogio: number;
  captura: number | null;
  video: HTMLVideoElement | null;
  ocupada: boolean;
};

const TIPOS_AUDIO = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg",
];

function criarGravador(fluxo: MediaStream): Gravador {
  const tipo = TIPOS_AUDIO.find((item) => MediaRecorder.isTypeSupported(item));
  const gravador = new MediaRecorder(
    fluxo,
    tipo ? { mimeType: tipo } : undefined,
  );
  const partes: Blob[] = [];
  gravador.ondataavailable = (evento) => {
    if (evento.data.size) partes.push(evento.data);
  };
  const resultado = new Promise<Blob>((resolver) => {
    gravador.onstop = () =>
      resolver(new Blob(partes, { type: gravador.mimeType || "audio/webm" }));
  });
  gravador.start(1000);
  return {
    parar: () => {
      if (gravador.state !== "inactive") gravador.stop();
    },
    resultado,
  };
}

function encerrar(sessao: Sessao) {
  window.clearInterval(sessao.relogio);
  if (sessao.captura !== null) window.clearInterval(sessao.captura);
  sessao.video?.pause();
  if (sessao.video) {
    sessao.video.srcObject = null;
    sessao.video.remove();
  }
  sessao.fluxos.forEach((fluxo) =>
    fluxo.getTracks().forEach((trilha) => trilha.stop()),
  );
  sessao.contextos.forEach((contexto) => {
    void contexto.close().catch(() => undefined);
  });
}

function capturar(sessao: Sessao, canvas: HTMLCanvasElement) {
  const video = sessao.video;
  if (!video || sessao.ocupada || video.readyState < 2) return;
  if (sessao.capturas.length >= LIMITE_CAPTURAS) return;
  const largura = video.videoWidth;
  const altura = video.videoHeight;
  if (!largura || !altura) return;

  const escala = Math.min(1, 1280 / largura);
  canvas.width = Math.round(largura * escala);
  canvas.height = Math.round(altura * escala);
  const pincel = canvas.getContext("2d");
  if (!pincel) return;
  pincel.drawImage(video, 0, 0, canvas.width, canvas.height);

  sessao.ocupada = true;
  canvas.toBlob(
    (imagem) => {
      sessao.ocupada = false;
      if (!imagem) return;
      sessao.capturas.push({
        tempo: (Date.now() - sessao.inicio) / 1000,
        imagem,
      });
    },
    "image/jpeg",
    0.72,
  );
}

function mensagemDeErro(falha: unknown) {
  const nome = falha instanceof Error ? falha.name : "";
  if (nome === "NotAllowedError") {
    return "Permissão de tela ou microfone não concedida. Tente de novo e escolha “Compartilhar”.";
  }
  if (nome === "NotFoundError") {
    return "Nenhum microfone encontrado. Conecte um microfone e tente de novo.";
  }
  if (nome === "NotReadableError") {
    return "O microfone ou a tela está em uso por outro programa. Feche o outro programa e tente de novo.";
  }
  return falha instanceof Error
    ? falha.message
    : "Não foi possível iniciar a gravação.";
}

export function useGravador() {
  const [estado, setEstado] = useState<EstadoGravador>("parado");
  const [segundos, setSegundos] = useState(0);
  const [erro, setErro] = useState("");
  const [resultado, setResultado] = useState<ResultadoGravacao | null>(null);
  const sessaoAtual = useRef<Sessao | null>(null);

  const finalizar = useCallback(async () => {
    const sessao = sessaoAtual.current;
    if (!sessao) return null;
    sessaoAtual.current = null;
    window.clearInterval(sessao.relogio);
    if (sessao.captura !== null) window.clearInterval(sessao.captura);
    const duracao = (Date.now() - sessao.inicio) / 1000;

    sessao.gravador.parar();
    const audio = await sessao.gravador.resultado;
    const capturas = [...sessao.capturas];
    encerrar(sessao);

    setEstado("parado");
    setSegundos(0);
    const pronto = { audio, duracao, capturas };
    if (!audio.size) {
      setErro("A gravação saiu vazia. Verifique o microfone e tente de novo.");
      return null;
    }
    setResultado(pronto);
    return pronto;
  }, []);

  const descartar = useCallback(() => {
    const sessao = sessaoAtual.current;
    sessaoAtual.current = null;
    if (sessao) {
      sessao.gravador.parar();
      encerrar(sessao);
    }
    setEstado("parado");
    setSegundos(0);
    setResultado(null);
    setErro("");
  }, []);

  const iniciar = useCallback(async (modo: ModoGravacao) => {
    if (sessaoAtual.current) return;
    setErro("");
    setResultado(null);
    setSegundos(0);
    setEstado("preparando");

    const fluxos: MediaStream[] = [];
    const contextos: AudioContext[] = [];
    let video: HTMLVideoElement | null = null;

    try {
      if (!navigator.mediaDevices) {
        throw new Error(
          "Este navegador não libera microfone e tela. Use uma versão atualizada do Chrome.",
        );
      }

      let mistura: MediaStream;
      if (modo === "tela") {
        if (!navigator.mediaDevices.getDisplayMedia) {
          throw new Error(
            "Este navegador não compartilha tela. Você pode gravar só áudio.",
          );
        }
        const tela = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 15 },
          audio: true,
        });
        fluxos.push(tela);
        const microfone = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        });
        fluxos.push(microfone);

        const contexto = new AudioContext();
        contextos.push(contexto);
        const destino = contexto.createMediaStreamDestination();
        [microfone, new MediaStream(tela.getAudioTracks())].forEach(
          (fonte, indice) => {
            if (!fonte.getAudioTracks().length) return;
            const origem = contexto.createMediaStreamSource(fonte);
            const ganho = contexto.createGain();
            ganho.gain.value = indice === 0 ? 1 : 0.9;
            origem.connect(ganho).connect(destino);
          },
        );
        await contexto.resume().catch(() => undefined);
        mistura = destino.stream;
        fluxos.push(mistura);

        video = document.createElement("video");
        video.srcObject = tela;
        video.muted = true;
        video.playsInline = true;
        video.style.cssText =
          "position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
        document.body.appendChild(video);
        await video.play().catch(() => undefined);
      } else {
        mistura = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        });
        fluxos.push(mistura);
      }

      const inicio = Date.now();
      const sessao: Sessao = {
        gravador: criarGravador(mistura),
        fluxos,
        contextos,
        capturas: [],
        inicio,
        relogio: 0,
        captura: null,
        video,
        ocupada: false,
      };

      sessao.relogio = window.setInterval(() => {
        const decorrido = (Date.now() - inicio) / 1000;
        setSegundos(decorrido);
        if (decorrido >= LIMITE_SEGUNDOS) void finalizar();
      }, 500);

      if (video) {
        const canvas = document.createElement("canvas");
        capturar(sessao, canvas);
        sessao.captura = window.setInterval(
          () => capturar(sessao, canvas),
          INTERVALO_CAPTURA,
        );
      }

      const trilhaTela = fluxos[0]?.getVideoTracks()[0];
      if (trilhaTela) {
        trilhaTela.onended = () => {
          void finalizar();
        };
      }

      sessaoAtual.current = sessao;
      setEstado("gravando");
    } catch (falha) {
      fluxos.forEach((fluxo) =>
        fluxo.getTracks().forEach((trilha) => trilha.stop()),
      );
      contextos.forEach((contexto) => {
        void contexto.close().catch(() => undefined);
      });
      video?.remove();
      setEstado("parado");
      setErro(mensagemDeErro(falha));
    }
  }, [finalizar]);

  useEffect(() => () => descartar(), [descartar]);

  return {
    estado,
    segundos,
    erro,
    resultado,
    iniciar,
    parar: finalizar,
    descartar,
    limparResultado: () => setResultado(null),
    limparErro: () => setErro(""),
  };
}
