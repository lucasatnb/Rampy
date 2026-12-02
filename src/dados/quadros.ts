import { salvarQuadro } from "@/dados/midia";
import type { Captura } from "@/dados/gravador";
import type { Segmento } from "@/dados/transcricao";

export type QuadroGerado = {
  id: string;
  tempo: number;
  legenda: string;
  url: string;
};

const LIMITE_QUADROS = 6;

function novoId(indice: number) {
  return `q${Date.now().toString(36)}${indice}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Escolhe um quadro por trecho da fala: a imagem mais próxima do meio do trecho.
 * A legenda é o próprio trecho transcrito, sem reescrever nada.
 */
export async function escolherQuadros(
  capturas: Captura[],
  segmentos: Segmento[],
): Promise<QuadroGerado[]> {
  if (!capturas.length) return [];

  const trechos = segmentos.filter((item) => item.texto.trim().length >= 25);
  if (!trechos.length) return [];

  const passo = Math.max(1, Math.ceil(trechos.length / LIMITE_QUADROS));
  const escolhidos: Segmento[] = [];
  for (let indice = 0; indice < trechos.length; indice += passo) {
    escolhidos.push(trechos[indice]);
    if (escolhidos.length >= LIMITE_QUADROS) break;
  }

  const quadros: QuadroGerado[] = [];
  const usadas = new Set<Captura>();

  for (const [indice, trecho] of escolhidos.entries()) {
    const meio = (trecho.inicio + trecho.fim) / 2;
    const proxima = capturas.reduce((melhor, atual) =>
      Math.abs(atual.tempo - meio) < Math.abs(melhor.tempo - meio) ? atual : melhor,
    );
    if (usadas.has(proxima)) continue;
    usadas.add(proxima);

    const id = novoId(indice);
    try {
      await salvarQuadro(id, proxima.imagem);
    } catch {
      // sem armazenamento local para imagens: segue só com a transcrição
      break;
    }
    quadros.push({
      id,
      tempo: proxima.tempo,
      legenda: trecho.texto.trim(),
      url: URL.createObjectURL(proxima.imagem),
    });
  }

  return quadros;
}
