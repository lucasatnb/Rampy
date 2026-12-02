import { chaveDeAudio } from "@/dados/chaves-ia";

export type Segmento = { inicio: number; fim: number; texto: string };

export type Transcricao = {
  texto: string;
  segmentos: Segmento[];
  duracao: number;
};

const ENDERECO = "https://api.groq.com/openai/v1/audio/transcriptions";
const MODELO = "whisper-large-v3-turbo";
export const LIMITE_MB = 24;

function nomeDoArquivo(tipo: string) {
  if (tipo.includes("mp4")) return "gravacao.mp4";
  if (tipo.includes("ogg")) return "gravacao.ogg";
  return "gravacao.webm";
}

function erroAmigavel(status: number, detalhe?: string) {
  if (status === 401) {
    return "A Groq recusou a chave. Confira em Configurações se copiou a chave inteira.";
  }
  if (status === 413) {
    return "A gravação passou do limite de 24 MB. Grave um trecho mais curto ou use só áudio.";
  }
  if (status === 429) {
    return "A Groq atingiu o limite gratuito por enquanto. Espere alguns minutos e tente de novo.";
  }
  return detalhe
    ? `A Groq recusou a transcrição: ${detalhe}`
    : "A Groq recusou a transcrição.";
}

export async function transcreverAudio(arquivo: Blob): Promise<Transcricao> {
  const chave = chaveDeAudio();
  if (arquivo.size > LIMITE_MB * 1024 * 1024) {
    throw new Error(
      `A gravação tem ${(arquivo.size / 1024 / 1024).toFixed(1)} MB e o limite é ${LIMITE_MB} MB. Grave um trecho mais curto.`,
    );
  }

  const dados = new FormData();
  dados.append("file", arquivo, nomeDoArquivo(arquivo.type));
  dados.append("model", MODELO);
  dados.append("language", "pt");
  dados.append("response_format", "verbose_json");
  dados.append("temperature", "0");
  dados.append("timestamp_granularities[]", "segment");

  let resposta: Response;
  try {
    resposta = await fetch(ENDERECO, {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}` },
      body: dados,
    });
  } catch {
    throw new Error(
      "Não foi possível falar com a Groq. Confira a internet e tente de novo.",
    );
  }

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(erroAmigavel(resposta.status, corpo?.error?.message));
  }

  const texto = typeof corpo?.text === "string" ? corpo.text.trim() : "";
  const brutos = Array.isArray(corpo?.segments) ? corpo.segments : [];
  const segmentos: Segmento[] = brutos
    .map((item: { start?: number; end?: number; text?: string }) => ({
      inicio: Number(item?.start) || 0,
      fim: Number(item?.end) || 0,
      texto: (item?.text ?? "").trim(),
    }))
    .filter((item: Segmento) => item.texto.length > 0);

  if (!texto) {
    throw new Error(
      "A transcrição veio vazia. Confira se o microfone estava captando a sua voz.",
    );
  }

  const duracao =
    Number(corpo?.duration) || segmentos.at(-1)?.fim || 0;

  return { texto, segmentos, duracao };
}

/** 75 → "01:15" */
export function formatarTempo(segundos: number) {
  const total = Math.max(0, Math.round(segundos));
  const minutos = Math.floor(total / 60);
  const resto = total % 60;
  return `${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

/**
 * Material sem IA: usa só as palavras de quem explicou, com os tempos.
 * Serve de rascunho e de reserva quando nenhum modelo de texto está configurado.
 */
export function montarRascunhoFiel(transcricao: Transcricao) {
  const linhas = ["## O que foi explicado", transcricao.texto.trim(), ""];
  if (transcricao.segmentos.length) {
    linhas.push("## Passo a passo, nas palavras de quem explicou", "");
    transcricao.segmentos.forEach((segmento, indice) => {
      linhas.push(
        `${indice + 1}. **${formatarTempo(segmento.inicio)}** — “${segmento.texto}”`,
      );
    });
    linhas.push("");
  }
  linhas.push(
    "## Para lembrar",
    "Este resumo foi montado a partir da gravação, sem reescrever o processo. Se algum ponto estiver diferente do dia a dia, confirme com quem explicou.",
  );
  return linhas.join("\n");
}
