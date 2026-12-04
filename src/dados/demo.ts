import { useSyncExternalStore } from "react";
import {
  avaliarDemanda,
  criarDemanda,
  entregarDemanda,
  pegarDemanda,
  removerDemanda,
} from "@/dados/demandas";
import { definirAulaConcluida } from "@/dados/progresso";
import { encerrarTour } from "@/dados/tour";
import {
  criarTrilha,
  removerTrilha,
  salvarTrilha,
  type Aula,
} from "@/dados/trilhas";

/* ------------------------------------------------------------------------- */
/* Roteiro: o que a demonstração faz, em que ordem e por quanto tempo.        */
/* ------------------------------------------------------------------------- */

export type TipoAcao =
  | "navegar"
  | "criar-trilha"
  | "criar-demanda"
  | "concluir-aula"
  | "pegar-demanda"
  | "entregar-demanda"
  | "aprovar-demanda"
  | "clicar"
  | "digitar"
  | "rolar";

export type AcaoDemo =
  | { tipo: "navegar" }
  | { tipo: "criar-trilha"; nome: string; descricao: string }
  | { tipo: "criar-demanda"; titulo: string; descricao: string }
  | { tipo: "concluir-aula" }
  | { tipo: "pegar-demanda" }
  | { tipo: "entregar-demanda"; entrega: string }
  | { tipo: "aprovar-demanda" }
  | { tipo: "clicar"; alvo: string; contexto?: string }
  | { tipo: "digitar"; alvo: string; texto: string }
  | { tipo: "rolar"; alvo: string };

export type PassoDemo = {
  id: string;
  rota: string;
  legenda: string;
  duracao: number;
  acao: AcaoDemo;
};

export const rotasDemo = [
  { valor: "/gestor", rotulo: "Gestor · Início" },
  { valor: "/gestor/colaboradores", rotulo: "Gestor · Colaboradores" },
  { valor: "/gestor/demandas", rotulo: "Gestor · Demandas" },
  { valor: "/gestor/trilhas", rotulo: "Gestor · Trilhas" },
  {
    valor: "/gestor/trilhas/:demo",
    rotulo: "Gestor · Editor da trilha criada",
  },
  { valor: "/gestor/avaliacoes", rotulo: "Gestor · Avaliações" },
  { valor: "/gestor/relatorios", rotulo: "Gestor · Relatórios" },
  { valor: "/gestor/conteudo", rotulo: "Gestor · Conteúdo" },
  { valor: "/gestor/empresa", rotulo: "Gestor · Empresa" },
  { valor: "/gestor/chaves", rotulo: "Gestor · Chaves de API" },
  { valor: "/gestor/configuracoes", rotulo: "Gestor · Configurações" },
  { valor: "/funcionario", rotulo: "Funcionário · Início" },
  { valor: "/funcionario/demandas", rotulo: "Funcionário · Demandas" },
  { valor: "/funcionario/trilhas", rotulo: "Funcionário · Minhas Trilhas" },
  { valor: "/funcionario/biblioteca", rotulo: "Funcionário · Biblioteca" },
  { valor: "/funcionario/avaliacoes", rotulo: "Funcionário · Avaliações" },
  { valor: "/funcionario/perfil", rotulo: "Funcionário · Meu Perfil" },
  { valor: "/funcionario/configuracoes", rotulo: "Funcionário · Configurações" },
];

export const acoesDemo: { valor: TipoAcao; rotulo: string }[] = [
  { valor: "navegar", rotulo: "Só abrir a tela" },
  { valor: "criar-trilha", rotulo: "Criar trilha (com 3 aulas)" },
  { valor: "criar-demanda", rotulo: "Criar demanda" },
  { valor: "concluir-aula", rotulo: "Concluir a 1ª aula da trilha" },
  { valor: "pegar-demanda", rotulo: "Funcionário pega a demanda" },
  { valor: "entregar-demanda", rotulo: "Entregar a demanda" },
  { valor: "aprovar-demanda", rotulo: "Aprovar a demanda" },
  { valor: "clicar", rotulo: "Clicar em um elemento" },
  { valor: "digitar", rotulo: "Digitar em um campo" },
  { valor: "rolar", rotulo: "Rolar até um texto" },
];

const CHAVE = "rampy_demo_roteiro";
const VERSAO = 2;

const NOME_TRILHA = "Análise de dados na prática";
const TITULO_DEMANDA = "Organizar o relatório mensal";

function passo(
  rota: string,
  legenda: string,
  duracao: number,
  acao: AcaoDemo,
): PassoDemo {
  return { id: `p-${Math.random().toString(36).slice(2, 9)}`, rota, legenda, duracao, acao };
}

export const roteiroPadrao: PassoDemo[] = [
  passo("/gestor/trilhas", "O gestor cria uma trilha para o time.", 4000, {
    tipo: "criar-trilha",
    nome: NOME_TRILHA,
    descricao: "Da planilha ao gráfico que responde uma pergunta de negócio",
  }),
  passo("/gestor/trilhas/:demo", "Três aulas: vídeo, leitura e prática.", 5000, {
    tipo: "navegar",
  }),
  passo("/funcionario", "A trilha já aparece para o funcionário.", 3500, {
    tipo: "navegar",
  }),
  passo(
    "/funcionario/trilhas",
    "Ele abre a trilha para ver as aulas.",
    5000,
    { tipo: "clicar", alvo: "Começar", contexto: "Análise de dados na prática" },
  ),
  passo("/funcionario/trilhas", "Conclui a primeira aula.", 4000, {
    tipo: "concluir-aula",
  }),
  passo("/funcionario/trilhas", "Segue para a aula de prática.", 4000, {
    tipo: "concluir-aula",
  }),
  passo("/funcionario/trilhas", "A avaliação fica dentro da aula.", 4500, {
    tipo: "rolar",
    alvo: "Avaliação",
  }),
  passo("/gestor/demandas", "O gestor publica uma demanda.", 4500, {
    tipo: "criar-demanda",
    titulo: TITULO_DEMANDA,
    descricao:
      "Reunir os números de vendas do mês e montar um resumo de uma página para a reunião de segunda.",
  }),
  passo("/funcionario/demandas", "O funcionário pega a demanda para si.", 4000, {
    tipo: "pegar-demanda",
  }),
  passo("/funcionario/demandas", "Entrega o que fez.", 4000, {
    tipo: "entregar-demanda",
    entrega:
      "Resumo pronto: os três produtos que mais cresceram, com o comparativo de setembro e outubro.",
  }),
  passo("/gestor/demandas", "O gestor revisa e aprova.", 4000, {
    tipo: "aprovar-demanda",
  }),
  passo("/gestor", "Do objetivo à entrega, no mesmo lugar.", 3500, {
    tipo: "navegar",
  }),
];

type EstadoRoteiro = { passos: PassoDemo[] };
let cacheRoteiro: PassoDemo[] | null = null;
const ouvintesRoteiro = new Set<() => void>();

function normalizarPasso(bruto: unknown, indice: number): PassoDemo | null {
  if (!bruto || typeof bruto !== "object") return null;
  const item = bruto as Partial<PassoDemo>;
  if (typeof item.rota !== "string" || typeof item.legenda !== "string") return null;
  const acao = (item.acao ?? { tipo: "navegar" }) as AcaoDemo;
  return {
    id: typeof item.id === "string" && item.id ? item.id : `p-${indice}-${Date.now()}`,
    rota: item.rota,
    legenda: item.legenda,
    duracao:
      typeof item.duracao === "number" && item.duracao >= 500
        ? item.duracao
        : 4000,
    acao: acoesDemo.some((a) => a.valor === acao.tipo) ? acao : { tipo: "navegar" },
  };
}

function lerRoteiro(): PassoDemo[] {
  if (cacheRoteiro) return cacheRoteiro;
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE) || "null") as
      | { versao?: number; passos?: unknown[] }
      | null;
    if (bruto?.versao === VERSAO && Array.isArray(bruto.passos)) {
      const passos = bruto.passos
        .map((item, indice) => normalizarPasso(item, indice))
        .filter((item): item is PassoDemo => Boolean(item));
      if (passos.length) {
        cacheRoteiro = passos;
        return passos;
      }
    }
  } catch {
    // roteiro inválido: volta ao padrão
  }
  cacheRoteiro = roteiroPadrao.map((item) => ({ ...item, acao: { ...item.acao } }));
  return cacheRoteiro;
}

function gravarRoteiro(passos: PassoDemo[]) {
  cacheRoteiro = passos;
  const dados: EstadoRoteiro & { versao: number } = { versao: VERSAO, passos };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
  } catch {
    // sem persistência: vale só nesta sessão
  }
  ouvintesRoteiro.forEach((ouvinte) => ouvinte());
}

function inscreverRoteiro(ouvinte: () => void) {
  ouvintesRoteiro.add(ouvinte);
  return () => {
    ouvintesRoteiro.delete(ouvinte);
  };
}

export function useRoteiro(): PassoDemo[] {
  return useSyncExternalStore(inscreverRoteiro, lerRoteiro, lerRoteiro);
}

export function atualizarPasso(id: string, mudanca: Partial<PassoDemo>) {
  gravarRoteiro(
    lerRoteiro().map((item) => (item.id === id ? { ...item, ...mudanca } : item)),
  );
}

export function adicionarPasso() {
  gravarRoteiro([
    ...lerRoteiro(),
    passo("/gestor", "Nova cena", 4000, { tipo: "navegar" }),
  ]);
}

export function removerPasso(id: string) {
  gravarRoteiro(lerRoteiro().filter((item) => item.id !== id));
}

export function moverPasso(id: string, direcao: -1 | 1) {
  const passos = [...lerRoteiro()];
  const indice = passos.findIndex((item) => item.id === id);
  const alvo = indice + direcao;
  if (indice < 0 || alvo < 0 || alvo >= passos.length) return;
  [passos[indice], passos[alvo]] = [passos[alvo], passos[indice]];
  gravarRoteiro(passos);
}

export function restaurarRoteiro() {
  gravarRoteiro(
    roteiroPadrao.map((item) => ({
      ...item,
      id: `p-${Math.random().toString(36).slice(2, 9)}`,
      acao: { ...item.acao },
    })),
  );
}

export function duracaoDoRoteiro(passos: PassoDemo[]) {
  return passos.reduce((total, item) => total + item.duracao, 0);
}

/* ------------------------------------------------------------------------- */
/* Execução                                                                  */
/* ------------------------------------------------------------------------- */

let navegar: ((rota: string) => void) | null = null;
let timers: number[] = [];
let avancarTimer = 0;
let inicioCena = 0;
let restante = 0;
let roteiroAtivo: PassoDemo[] = [];
let trilhasCriadas: string[] = [];
let demandasCriadas: string[] = [];
let aulasConcluidas: string[] = [];

export function registrarNavegador(fn: ((rota: string) => void) | null) {
  navegar = fn;
}

function areaDaRota(rota: string) {
  return rota.startsWith("/funcionario") ? "Funcionário" : "Gestor";
}

function visivel(el: HTMLElement) {
  const caixa = el.getBoundingClientRect();
  return caixa.width > 0 && caixa.height > 0;
}

function combinaAlvo(el: HTMLElement, alvo: string) {
  const texto = `${el.textContent ?? ""} ${el.getAttribute("aria-label") ?? ""} ${
    el.getAttribute("title") ?? ""
  }`.toLowerCase();
  return (
    visivel(el) &&
    !el.hasAttribute("disabled") &&
    texto.includes(alvo.toLowerCase())
  );
}

const SELETOR_CLICAVEL =
  "button, a, [role=button], [role=menuitem], [role=tab]";

function clicarEm(alvo: string, contexto?: string) {
  const buscarEm = (escopo: ParentNode) =>
    [...escopo.querySelectorAll<HTMLElement>(SELETOR_CLICAVEL)]
      .filter((el) => combinaAlvo(el, alvo))
      .sort((a, b) => (a.textContent?.length ?? 0) - (b.textContent?.length ?? 0))[0];

  if (contexto) {
    const escopos = [
      ...document.querySelectorAll<HTMLElement>(
        "article, li, section, div, tr",
      ),
    ]
      .filter((el) => el.textContent?.includes(contexto))
      .sort((a, b) => (a.textContent?.length ?? 0) - (b.textContent?.length ?? 0));

    for (const escopo of escopos) {
      const candidato = buscarEm(escopo);
      if (candidato) {
        candidato.click();
        return true;
      }
    }
  }

  const candidato = buscarEm(document.body);
  candidato?.click();
  return Boolean(candidato);
}

function localizarCampo(alvo: string): HTMLInputElement | HTMLTextAreaElement | null {
  const rotulos = [...document.querySelectorAll<HTMLLabelElement>("label")].filter(
    (label) => (label.textContent ?? "").toLowerCase().includes(alvo.toLowerCase()),
  );
  for (const label of rotulos) {
    const campo = label.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    );
    if (campo && visivel(campo)) return campo;
  }
  const campos = [
    ...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    ),
  ].filter((campo) => visivel(campo));
  return (
    campos.find((campo) =>
      (campo.placeholder ?? "").toLowerCase().includes(alvo.toLowerCase()),
    ) ?? null
  );
}

function digitarEm(alvo: string, texto: string) {
  const campo = localizarCampo(alvo);
  if (!campo) return false;
  const prototipo =
    campo instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototipo, "value")?.set?.call(campo, texto);
  campo.dispatchEvent(new Event("input", { bubbles: true }));
  campo.dispatchEvent(new Event("change", { bubbles: true }));
  campo.focus();
  return true;
}

function rolarPara(texto: string) {
  const alvos = [
    ...document.querySelectorAll<HTMLElement>("a, article, li, h2, h3, p, span"),
  ].filter((el) => el.textContent?.includes(texto));
  const alvo = alvos.sort(
    (a, b) => (a.textContent?.length ?? 0) - (b.textContent?.length ?? 0),
  )[0];
  if (!alvo) return;
  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  alvo.scrollIntoView({
    block: "center",
    behavior: reduzido ? "auto" : "smooth",
  });
}

function idsDe(chave: string, campo: string) {
  try {
    const bruto = JSON.parse(localStorage.getItem(chave) || "null") as Record<
      string,
      { id?: string }[]
    > | null;
    return new Set((bruto?.[campo] ?? []).map((item) => item.id ?? ""));
  } catch {
    return new Set<string>();
  }
}

function capturarTrilhasNovas(antes: Set<string>) {
  for (const id of idsDe("rampy_trilhas", "trilhas")) {
    if (id && !antes.has(id) && !trilhasCriadas.includes(id)) {
      trilhasCriadas.push(id);
    }
  }
}

function montarAulas(): Aula[] {
  const agora = Date.now();
  return [
    {
      id: `demo-${agora}-1`,
      titulo: "Do objetivo ao primeiro gráfico",
      video: {
        titulo: "O que é analisar dados",
        url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        duracao: "3 min",
      },
      material: {
        briefing:
          "Explicar, em linguagem simples, como transformar uma pergunta de negócio em um gráfico que responde a essa pergunta.",
        conteudo:
          "Antes de abrir a planilha, escreva a pergunta que você quer responder.\n\nExemplo: “quais meses venderam acima da média?”. Só então escolha o gráfico. Uma pergunta boa dispensa dez gráficos ruins.",
      },
    },
    {
      id: `demo-${agora}-2`,
      titulo: "Ler a planilha sem se perder",
      material: {
        briefing:
          "Mostrar como reconhecer cabeçalho, tipos de coluna e valores faltantes.",
        conteudo:
          "Comece pelo cabeçalho: cada coluna deve ter um nome e um tipo — texto, data ou número.\n\nLinhas vazias e datas como texto são os erros mais comuns. Corrija-os antes de somar qualquer coisa.",
      },
    },
    {
      id: `demo-${agora}-3`,
      titulo: "Prática: resumo de vendas",
      avaliacao: {
        tipo: "tarefa",
        enunciado:
          "Com a planilha de vendas do mês, escreva qual produto cresceu mais e como você chegou a essa conclusão.",
        criterios:
          "Resposta curta, com o número que sustenta a conclusão e o período comparado.",
        correcao: "humano",
        notaMaxima: 10,
      },
    },
  ];
}

function criarTrilhaDemo(nome: string, descricao: string) {
  const base = criarTrilha();
  const aulas = montarAulas();
  salvarTrilha({
    ...base,
    nome,
    descricao,
    status: "Ativa",
    aulas,
  });
  trilhasCriadas.push(base.id);
  aulasConcluidas.push(aulas[0].id);
}

function criarDemandaDemo(titulo: string, descricao: string) {
  const id = criarDemanda({
    titulo,
    descricao,
    prazo: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
  });
  demandasCriadas.push(id);
}

function executarAcao(acao: AcaoDemo) {
  const antes = idsDe("rampy_trilhas", "trilhas");
  switch (acao.tipo) {
    case "criar-trilha":
      criarTrilhaDemo(acao.nome || "Nova trilha", acao.descricao || "");
      break;
    case "criar-demanda":
      criarDemandaDemo(acao.titulo || "Nova demanda", acao.descricao || "");
      break;
    case "concluir-aula": {
      const clicou =
        clicarEm("Concluir e avançar") || clicarEm("Concluir aula");
      if (!clicou && aulasConcluidas[0]) {
        definirAulaConcluida(aulasConcluidas[0], true);
      }
      break;
    }
    case "pegar-demanda":
      if (demandasCriadas[0]) {
        pegarDemanda(demandasCriadas[0], "Lucas Oliveira");
      }
      break;
    case "entregar-demanda":
      if (demandasCriadas[0]) {
        entregarDemanda(
          demandasCriadas[0],
          acao.entrega || "Entrega da demonstração",
        );
      }
      break;
    case "aprovar-demanda":
      if (demandasCriadas[0]) avaliarDemanda(demandasCriadas[0], true);
      break;
    case "clicar":
      if (acao.alvo) clicarEm(acao.alvo, acao.contexto);
      break;
    case "digitar":
      if (acao.alvo) digitarEm(acao.alvo, acao.texto ?? "");
      break;
    case "rolar":
      if (acao.alvo) rolarPara(acao.alvo);
      break;
    case "navegar":
      break;
  }
  capturarTrilhasNovas(antes);
}

type EstadoDemo = {
  ativo: boolean;
  indice: number;
  pausado: boolean;
  finalizado: boolean;
};
export type DemoAtual = EstadoDemo & {
  passo: PassoDemo | null;
  total: number;
  duracaoTotal: number;
  area: string;
};

const VAZIO: EstadoDemo = {
  ativo: false,
  indice: 0,
  pausado: false,
  finalizado: false,
};

let estado: EstadoDemo = { ...VAZIO };
let cacheDemo: DemoAtual = montarDemo();

function montarDemo(): DemoAtual {
  const passoAtual = estado.ativo ? (roteiroAtivo[estado.indice] ?? null) : null;
  return {
    ...estado,
    passo: passoAtual,
    total: roteiroAtivo.length,
    duracaoTotal: duracaoDoRoteiro(roteiroAtivo),
    area: areaDaRota(passoAtual?.rota ?? ""),
  };
}

const ouvintesDemo = new Set<() => void>();

function emitirDemo() {
  cacheDemo = montarDemo();
  ouvintesDemo.forEach((ouvinte) => ouvinte());
}

function inscreverDemo(ouvinte: () => void) {
  ouvintesDemo.add(ouvinte);
  return () => {
    ouvintesDemo.delete(ouvinte);
  };
}

export function useDemo(): DemoAtual {
  return useSyncExternalStore(inscreverDemo, () => cacheDemo, () => cacheDemo);
}

function agendar(fn: () => void, ms: number) {
  timers.push(window.setTimeout(fn, ms));
}

function cancelarTimers() {
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  window.clearTimeout(avancarTimer);
}

function resolverRota(rota: string) {
  return rota
    .replace(":demo", trilhasCriadas[0] ?? "")
    .replace(/\/$/, "");
}

function entrar(indice: number) {
  cancelarTimers();
  if (indice >= roteiroAtivo.length) {
    estado = { ...estado, finalizado: true, pausado: false };
    emitirDemo();
    return;
  }

  estado = { ativo: true, indice, pausado: false, finalizado: false };
  emitirDemo();

  const passoAtual = roteiroAtivo[indice];
  const acao = passoAtual.acao;
  navegar?.(resolverRota(passoAtual.rota));

  if (acao.tipo !== "navegar") {
    agendar(() => executarAcao(acao), 700);
  }

  if (acao.tipo === "rolar") {
    const alvo = acao.alvo;
    agendar(() => rolarPara(alvo), 1100);
  }

  restante = passoAtual.duracao;
  inicioCena = Date.now();
  avancarTimer = window.setTimeout(() => entrar(indice + 1), passoAtual.duracao);
}

function limparDemo() {
  const aulasParaLimpar = new Set<string>(aulasConcluidas);
  try {
    const bruto = JSON.parse(
      localStorage.getItem("rampy_trilhas") || "null",
    ) as { trilhas?: { id: string; aulas?: { id: string }[] }[] } | null;
    for (const trilha of bruto?.trilhas ?? []) {
      if (trilhasCriadas.includes(trilha.id)) {
        for (const aula of trilha.aulas ?? []) aulasParaLimpar.add(aula.id);
      }
    }
  } catch {
    // sem acesso: limpa só as aulas conhecidas
  }
  for (const id of aulasParaLimpar) definirAulaConcluida(id, false);
  for (const id of trilhasCriadas) removerTrilha(id);
  for (const id of demandasCriadas) removerDemanda(id);
  trilhasCriadas = [];
  demandasCriadas = [];
  aulasConcluidas = [];
}

export function iniciarDemo() {
  encerrarTour();
  limparDemo();
  roteiroAtivo = lerRoteiro().map((item) => ({ ...item, acao: { ...item.acao } }));
  entrar(0);
}

export function encerrarDemo() {
  cancelarTimers();
  limparDemo();
  estado = { ...VAZIO };
  roteiroAtivo = [];
  emitirDemo();
}

export function recomecarDemo() {
  iniciarDemo();
}

export function alternarPausa() {
  if (!estado.ativo || estado.finalizado) return;

  if (estado.pausado) {
    estado = { ...estado, pausado: false };
    emitirDemo();
    inicioCena = Date.now() - (roteiroAtivo[estado.indice].duracao - restante);
    avancarTimer = window.setTimeout(() => entrar(estado.indice + 1), restante);
    return;
  }

  estado = { ...estado, pausado: true };
  emitirDemo();
  cancelarTimers();
  restante = Math.max(
    500,
    roteiroAtivo[estado.indice].duracao - (Date.now() - inicioCena),
  );
}
