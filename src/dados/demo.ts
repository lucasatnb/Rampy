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

/**
 * Demonstração automática de 50 s. Roda sobre as telas reais e altera os dados
 * de verdade (trilha, progresso e demanda); ao sair ou recomeçar, tudo o que a
 * demo criou é removido.
 */

type Cena = {
  rota: string | (() => string);
  rotulo: string;
  duracao: number;
  acao?: () => void;
  rolarPara?: string;
};

const NOME_TRILHA = "Análise de dados na prática";
const TITULO_DEMANDA = "Organizar o relatório mensal";
const COLABORADOR = "Lucas Oliveira";

const criados = { trilhaId: "", demandaId: "", aulaId: "" };
let navegar: ((rota: string) => void) | null = null;
let timers: number[] = [];
let avancarTimer = 0;
let inicioCena = 0;
let restante = 0;

export function registrarNavegador(fn: ((rota: string) => void) | null) {
  navegar = fn;
}

function rolarPara(texto: string) {
  const alvos = [
    ...document.querySelectorAll<HTMLElement>("a, article, li"),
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

/* ---------------------------------- ações --------------------------------- */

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

function criarTrilhaDemo() {
  const base = criarTrilha();
  const aulas = montarAulas();
  salvarTrilha({
    ...base,
    nome: NOME_TRILHA,
    descricao: "Da planilha ao gráfico que responde uma pergunta de negócio",
    status: "Ativa",
    aulas,
  });
  criados.trilhaId = base.id;
  criados.aulaId = aulas[0].id;
}

function criarDemandaDemo() {
  criados.demandaId = criarDemanda({
    titulo: TITULO_DEMANDA,
    descricao:
      "Reunir os números de vendas do mês e montar um resumo de uma página para a reunião de segunda.",
    prazo: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
  });
}

function limparDemo() {
  if (criados.aulaId) definirAulaConcluida(criados.aulaId, false);
  if (criados.trilhaId) removerTrilha(criados.trilhaId);
  if (criados.demandaId) removerDemanda(criados.demandaId);
  criados.trilhaId = "";
  criados.demandaId = "";
  criados.aulaId = "";
}

/* --------------------------------- cenas ---------------------------------- */

const cenas: Cena[] = [
  {
    rota: "/gestor/trilhas",
    rotulo: "O gestor cria uma trilha para o time.",
    duracao: 4500,
    acao: criarTrilhaDemo,
    rolarPara: NOME_TRILHA,
  },
  {
    rota: () => `/gestor/trilhas/${criados.trilhaId}`,
    rotulo: "Três aulas: vídeo, leitura e prática.",
    duracao: 6000,
  },
  {
    rota: "/funcionario",
    rotulo: "A trilha já aparece para o funcionário.",
    duracao: 4500,
  },
  {
    rota: "/funcionario/trilhas",
    rotulo: "Ele conclui a primeira aula.",
    duracao: 6500,
    acao: () => definirAulaConcluida(criados.aulaId, true),
    rolarPara: NOME_TRILHA,
  },
  {
    rota: "/gestor/demandas",
    rotulo: "O gestor publica uma demanda.",
    duracao: 5500,
    acao: criarDemandaDemo,
    rolarPara: TITULO_DEMANDA,
  },
  {
    rota: "/funcionario/demandas",
    rotulo: "O funcionário pega a demanda para si.",
    duracao: 5500,
    acao: () => pegarDemanda(criados.demandaId, COLABORADOR),
    rolarPara: TITULO_DEMANDA,
  },
  {
    rota: "/funcionario/demandas",
    rotulo: "Entrega o que fez.",
    duracao: 5500,
    acao: () =>
      entregarDemanda(
        criados.demandaId,
        "Resumo pronto: os três produtos que mais cresceram, com o comparativo de setembro e outubro.",
      ),
    rolarPara: TITULO_DEMANDA,
  },
  {
    rota: "/gestor/demandas",
    rotulo: "O gestor revisa e aprova.",
    duracao: 6000,
    acao: () => avaliarDemanda(criados.demandaId, true),
    rolarPara: TITULO_DEMANDA,
  },
  {
    rota: "/gestor",
    rotulo: "Do objetivo à entrega, no mesmo lugar.",
    duracao: 6000,
  },
];

/* --------------------------------- estado --------------------------------- */

type Estado = { ativo: boolean; indice: number; pausado: boolean; finalizado: boolean };
export type DemoAtual = Estado & { cena: Cena | null };

let estado: Estado = { ativo: false, indice: 0, pausado: false, finalizado: false };
let cache: DemoAtual = montar();

function montar(): DemoAtual {
  return {
    ...estado,
    cena: estado.ativo ? (cenas[estado.indice] ?? null) : null,
  };
}

const ouvintes = new Set<() => void>();

function emitir() {
  cache = montar();
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useDemo(): DemoAtual {
  return useSyncExternalStore(inscrever, () => cache, () => cache);
}

function agendar(fn: () => void, ms: number) {
  timers.push(window.setTimeout(fn, ms));
}

function cancelarTimers() {
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  window.clearTimeout(avancarTimer);
}

function entrar(indice: number) {
  cancelarTimers();
  if (indice >= cenas.length) {
    estado = { ...estado, finalizado: true, pausado: false };
    emitir();
    return;
  }

  estado = { ativo: true, indice, pausado: false, finalizado: false };
  emitir();

  const cena = cenas[indice];
  const rota = typeof cena.rota === "function" ? cena.rota() : cena.rota;
  navegar?.(rota);

  if (cena.acao) agendar(cena.acao, 600);
  if (cena.rolarPara) agendar(() => rolarPara(cena.rolarPara!), 1100);

  restante = cena.duracao;
  inicioCena = Date.now();
  avancarTimer = window.setTimeout(() => entrar(indice + 1), cena.duracao);
}

export function iniciarDemo() {
  encerrarTour();
  limparDemo();
  entrar(0);
}

export function encerrarDemo() {
  cancelarTimers();
  limparDemo();
  estado = { ativo: false, indice: 0, pausado: false, finalizado: false };
  emitir();
}

export function recomecarDemo() {
  iniciarDemo();
}

export function alternarPausa() {
  if (!estado.ativo || estado.finalizado) return;

  if (estado.pausado) {
    estado = { ...estado, pausado: false };
    emitir();
    inicioCena = Date.now() - (cenas[estado.indice].duracao - restante);
    avancarTimer = window.setTimeout(() => entrar(estado.indice + 1), restante);
    return;
  }

  estado = { ...estado, pausado: true };
  emitir();
  cancelarTimers();
  restante = Math.max(
    600,
    cenas[estado.indice].duracao - (Date.now() - inicioCena),
  );
}

export function totalDemo() {
  return cenas.reduce((total, cena) => total + cena.duracao, 0);
}

export function totalCenas() {
  return cenas.length;
}
