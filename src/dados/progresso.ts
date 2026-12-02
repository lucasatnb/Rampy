import { useSyncExternalStore } from "react";

/**
 * Progresso do funcionário: aulas concluídas, rascunhos de resposta/código e a
 * última aula aberta. Chave nova no localStorage; não altera as existentes.
 */
export type ProgressoAulas = {
  concluidas: string[];
  respostas: Record<string, string>;
  codigos: Record<string, string>;
  ultima?: { trilhaId: string; aulaId: string };
  atualizadoEm?: string;
};

const CHAVE = "rampy_progresso_aulas";
const padrao: ProgressoAulas = { concluidas: [], respostas: {}, codigos: {} };
const ouvintes = new Set<() => void>();
let cache: ProgressoAulas | null = null;

function normalizar(dados: Partial<ProgressoAulas> | null): ProgressoAulas {
  return {
    concluidas: Array.isArray(dados?.concluidas)
      ? dados.concluidas.filter((id): id is string => typeof id === "string")
      : [],
    respostas:
      dados?.respostas && typeof dados.respostas === "object"
        ? { ...dados.respostas }
        : {},
    codigos:
      dados?.codigos && typeof dados.codigos === "object"
        ? { ...dados.codigos }
        : {},
    ultima:
      dados?.ultima &&
      typeof dados.ultima.trilhaId === "string" &&
      typeof dados.ultima.aulaId === "string"
        ? dados.ultima
        : undefined,
    atualizadoEm:
      typeof dados?.atualizadoEm === "string" ? dados.atualizadoEm : undefined,
  };
}

function ler(): ProgressoAulas {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    cache = bruto
      ? normalizar(JSON.parse(bruto) as Partial<ProgressoAulas>)
      : padrao;
  } catch {
    cache = padrao;
  }
  return cache;
}

function gravar(dados: Partial<ProgressoAulas>) {
  const atual = ler();
  cache = normalizar({
    ...atual,
    ...dados,
    atualizadoEm: new Date().toISOString(),
  });
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cache));
  } catch {
    // sem persistência: o progresso vale só nesta sessão
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useProgresso(): ProgressoAulas {
  return useSyncExternalStore(inscrever, ler, ler);
}

export function aulaConcluida(aulaId: string) {
  return ler().concluidas.includes(aulaId);
}

export function definirAulaConcluida(aulaId: string, concluida: boolean) {
  const atuais = ler().concluidas;
  if (concluida && atuais.includes(aulaId)) return;
  if (!concluida && !atuais.includes(aulaId)) return;
  gravar({
    concluidas: concluida
      ? [...atuais, aulaId]
      : atuais.filter((id) => id !== aulaId),
  });
}

export function registrarAulaAberta(trilhaId: string, aulaId: string) {
  const atual = ler().ultima;
  if (atual?.trilhaId === trilhaId && atual?.aulaId === aulaId) return;
  gravar({ ultima: { trilhaId, aulaId } });
}

export function salvarResposta(aulaId: string, texto: string) {
  const respostas = { ...ler().respostas };
  if (texto.trim()) respostas[aulaId] = texto;
  else delete respostas[aulaId];
  gravar({ respostas });
}

export function salvarCodigo(aulaId: string, codigo: string) {
  const codigos = { ...ler().codigos };
  if (codigo.trim()) codigos[aulaId] = codigo;
  else delete codigos[aulaId];
  gravar({ codigos });
}

export function reiniciarProgresso() {
  gravar(padrao);
}
