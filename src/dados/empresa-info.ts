import { useSyncExternalStore } from "react";
import { empresa as empresaPadrao } from "@/dados/gestor-internas";

/**
 * Informações cadastrais da empresa (nome, CNPJ e e-mail).
 * Chave nova no localStorage; a identidade visual continua em `rampy_empresa`.
 */
export type EmpresaInfo = {
  nome: string;
  cnpj: string;
  email: string;
  atualizadoEm?: string;
};

const CHAVE = "rampy_empresa_dados";
const padrao: EmpresaInfo = {
  nome: empresaPadrao.nome,
  cnpj: empresaPadrao.cnpj,
  email: empresaPadrao.email,
};
const ouvintes = new Set<() => void>();
let cache: EmpresaInfo | null = null;

function texto(valor: unknown, reserva: string) {
  return typeof valor === "string" && valor.trim() ? valor.trim() : reserva;
}

function normalizar(dados: Partial<EmpresaInfo> | null): EmpresaInfo {
  return {
    nome: texto(dados?.nome, padrao.nome),
    cnpj: typeof dados?.cnpj === "string" ? dados.cnpj.trim() : padrao.cnpj,
    email: texto(dados?.email, padrao.email),
    atualizadoEm:
      typeof dados?.atualizadoEm === "string" ? dados.atualizadoEm : undefined,
  };
}

function ler(): EmpresaInfo {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    cache = bruto
      ? normalizar(JSON.parse(bruto) as Partial<EmpresaInfo>)
      : padrao;
  } catch {
    cache = padrao;
  }
  return cache;
}

function gravar(dados: Partial<EmpresaInfo>) {
  cache = normalizar({
    ...ler(),
    ...dados,
    atualizadoEm: new Date().toISOString(),
  });
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cache));
  } catch {
    // sem persistência: a mudança vale só nesta sessão
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useEmpresaInfo(): EmpresaInfo {
  return useSyncExternalStore(inscrever, ler, ler);
}

export function salvarEmpresaInfo(dados: {
  nome: string;
  cnpj: string;
  email: string;
}) {
  gravar(dados);
}

export function formatarCnpj(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 14);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 5) return `${digitos.slice(0, 2)}.${digitos.slice(2)}`;
  if (digitos.length <= 8)
    return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5)}`;
  if (digitos.length <= 12)
    return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8)}`;
  return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8, 12)}-${digitos.slice(12)}`;
}

export function cnpjValido(valor: string) {
  const digitos = valor.replace(/\D/g, "");
  return digitos.length === 0 || digitos.length === 14;
}

export function emailValido(valor: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
}
