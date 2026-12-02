import { useCallback, useEffect, useRef, useState } from "react";

export type EstadoLeitura = "parado" | "lendo" | "pausado";

const EVENTO_LEITURA = "rampy:leitura";

/** Tira a marcação do Markdown para a voz não ler símbolos. */
export function limparTextoParaLeitura(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/[*_~>#|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Texto visível da página atual, para o botão “Ouvir esta página”. */
export function lerTextoDaPagina() {
  if (typeof document === "undefined") return "";
  return document.querySelector("main")?.innerText?.trim() ?? "";
}

function dividirEmTrechos(texto: string) {
  const frases = texto.match(/[^.!?;]+[.!?;]*/g) ?? [texto];
  const trechos: string[] = [];
  let atual = "";

  for (const frase of frases) {
    const limpa = frase.trim();
    if (!limpa) continue;
    if (atual && (atual + " " + limpa).length > 240) {
      trechos.push(atual);
      atual = limpa;
    } else {
      atual = atual ? `${atual} ${limpa}` : limpa;
    }
  }
  if (atual) trechos.push(atual);
  return trechos;
}

function escolherVoz() {
  const vozes = window.speechSynthesis.getVoices();
  return (
    vozes.find((voz) => voz.lang.toLowerCase() === "pt-br") ??
    vozes.find((voz) => voz.lang.toLowerCase().startsWith("pt"))
  );
}

/**
 * Leitura em voz alta com a voz do próprio navegador (sem enviar texto para
 * fora). Divide o texto em trechos curtos para a fila funcionar bem.
 */
export function useLeitura() {
  const [suportado] = useState(
    () => typeof window !== "undefined" && "speechSynthesis" in window,
  );
  const [estado, setEstado] = useState<EstadoLeitura>("parado");
  const [temVozPt, setTemVozPt] = useState(true);
  const [velocidade, setVelocidade] = useState(1);
  const dono = useRef({});
  const ativo = useRef(false);

  useEffect(() => {
    if (!suportado) return;
    const atualizar = () => {
      if (window.speechSynthesis.getVoices().length) {
        setTemVozPt(Boolean(escolherVoz()));
      }
    };
    atualizar();
    window.speechSynthesis.addEventListener("voiceschanged", atualizar);
    return () =>
      window.speechSynthesis.removeEventListener("voiceschanged", atualizar);
  }, [suportado]);

  useEffect(() => {
    const aoTrocar = (evento: Event) => {
      const detalhe = (evento as CustomEvent<{ dono: object }>).detail;
      if (detalhe?.dono !== dono.current) setEstado("parado");
    };
    window.addEventListener(EVENTO_LEITURA, aoTrocar);
    return () => window.removeEventListener(EVENTO_LEITURA, aoTrocar);
  }, []);

  useEffect(
    () => () => {
      if (ativo.current) window.speechSynthesis.cancel();
    },
    [],
  );

  const parar = useCallback(() => {
    if (!suportado) return;
    ativo.current = false;
    setEstado("parado");
    window.speechSynthesis.cancel();
  }, [suportado]);

  const falar = useCallback(
    (texto: string) => {
      if (!suportado) return;
      const trechos = dividirEmTrechos(limparTextoParaLeitura(texto));
      if (!trechos.length) return;

      window.speechSynthesis.cancel();
      window.dispatchEvent(
        new CustomEvent(EVENTO_LEITURA, { detail: { dono: dono.current } }),
      );
      const voz = escolherVoz();
      const falas = trechos.map((trecho) => {
        const fala = new SpeechSynthesisUtterance(trecho);
        fala.lang = "pt-BR";
        fala.rate = velocidade;
        if (voz) fala.voice = voz;
        return fala;
      });

      ativo.current = true;
      setEstado("lendo");
      falas.forEach((fala, indice) => {
        fala.onend = () => {
          if (indice === falas.length - 1) {
            ativo.current = false;
            setEstado("parado");
          }
        };
        fala.onerror = () => {
          ativo.current = false;
          setEstado("parado");
        };
        window.speechSynthesis.speak(fala);
      });
    },
    [suportado, velocidade],
  );

  const pausar = useCallback(() => {
    if (!suportado) return;
    window.speechSynthesis.pause();
    setEstado("pausado");
  }, [suportado]);

  const continuar = useCallback(() => {
    if (!suportado) return;
    window.speechSynthesis.resume();
    setEstado("lendo");
  }, [suportado]);

  return {
    suportado,
    estado,
    temVozPt,
    velocidade,
    definirVelocidade: setVelocidade,
    falar,
    pausar,
    continuar,
    parar,
  };
}

export type Leitura = ReturnType<typeof useLeitura>;
