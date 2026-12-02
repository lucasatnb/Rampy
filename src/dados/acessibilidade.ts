import { useSyncExternalStore } from "react";

/**
 * Preferências de acessibilidade do app, válidas para gestor e funcionário.
 * Aplicadas no <html> (contraste, tamanho do texto e movimento) e lidas pelas
 * telas que mostram transcrições.
 */
export type PreferenciasAcesso = {
  altoContraste: boolean;
  textoGrande: boolean;
  reduzirAnimacoes: boolean;
  /** Abre as transcrições das aulas por padrão (apoio a pessoas surdas). */
  sempreTranscricao: boolean;
  atualizadoEm?: string;
};

export type ChaveAcesso = Exclude<keyof PreferenciasAcesso, "atualizadoEm">;

export const acessibilidadePadrao: PreferenciasAcesso = {
  altoContraste: false,
  textoGrande: false,
  reduzirAnimacoes: false,
  sempreTranscricao: false,
};

const CHAVE = "rampy_acessibilidade";
const ouvintes = new Set<() => void>();
let cache: PreferenciasAcesso | null = null;

function normalizar(dados: Partial<PreferenciasAcesso> | null): PreferenciasAcesso {
  return {
    altoContraste: Boolean(dados?.altoContraste),
    textoGrande: Boolean(dados?.textoGrande),
    reduzirAnimacoes: Boolean(dados?.reduzirAnimacoes),
    sempreTranscricao: Boolean(dados?.sempreTranscricao),
    atualizadoEm:
      typeof dados?.atualizadoEm === "string" ? dados.atualizadoEm : undefined,
  };
}

/** Aplica as preferências no <html>; a CSS cuida do resto. */
export function aplicarAcessibilidade(preferencias: PreferenciasAcesso) {
  const raiz = document.documentElement;
  raiz.dataset.contraste = preferencias.altoContraste ? "alto" : "padrao";
  raiz.dataset.texto = preferencias.textoGrande ? "grande" : "padrao";
  raiz.dataset.movimento = preferencias.reduzirAnimacoes ? "reduzido" : "padrao";
}

function ler(): PreferenciasAcesso {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    cache = bruto
      ? normalizar(JSON.parse(bruto) as Partial<PreferenciasAcesso>)
      : acessibilidadePadrao;
  } catch {
    cache = acessibilidadePadrao;
  }
  return cache;
}

function gravar(dados: Partial<PreferenciasAcesso>) {
  cache = normalizar({ ...ler(), ...dados, atualizadoEm: new Date().toISOString() });
  aplicarAcessibilidade(cache);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cache));
  } catch {
    // sem persistência: as preferências valem só nesta sessão
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useAcessibilidade(): PreferenciasAcesso {
  return useSyncExternalStore(inscrever, ler, ler);
}

export function alternarAcessibilidade(chave: ChaveAcesso) {
  gravar({ [chave]: !ler()[chave] });
}

export function restaurarAcessibilidade() {
  gravar(acessibilidadePadrao);
}

/** Aplica as preferências salvas antes do primeiro render (evita piscar). */
export function iniciarAcessibilidade() {
  aplicarAcessibilidade(ler());
}
