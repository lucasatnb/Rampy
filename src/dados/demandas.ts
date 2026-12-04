import { useSyncExternalStore } from "react";

export type StatusDemanda =
  | "Disponível"
  | "Pendente"
  | "Entregue"
  | "Em revisão"
  | "Aprovada";

export type Demanda = {
  id: string;
  titulo: string;
  descricao: string;
  destinatario: string;
  prazo: string;
  criadaEm: string;
  status: StatusDemanda;
  entrega?: string;
  nota?: string;
  recusas?: string[];
  julgamento?: string;
  julgamentoEm?: string;
};

export const colaboradoresDemandas = [
  "Lucas Oliveira",
  "Ana Souza",
  "Pedro Lima",
  "Filipe Rocha",
  "Carla Mendes",
];

const sementes: Demanda[] = [
  {
    id: "d-1",
    titulo: "Revisar a documentação do Docker",
    descricao:
      "Atualize o guia de instalação com os comandos mais recentes e envie o link do documento.",
    destinatario: "",
    prazo: "2026-12-10",
    criadaEm: "2026-11-24",
    status: "Disponível",
  },
  {
    id: "d-2",
    titulo: "Preparar resumo da aula de Git",
    descricao:
      "Escreva um resumo curto sobre os comandos vistos na aula e compartilhe com a equipe.",
    destinatario: "Lucas Oliveira",
    prazo: "2026-12-03",
    criadaEm: "2026-11-25",
    status: "Pendente",
  },
  {
    id: "d-3",
    titulo: "Levantar dúvidas sobre LGPD",
    descricao:
      "Liste as principais dúvidas da equipe sobre privacidade para o próximo treinamento.",
    destinatario: "Ana Souza",
    prazo: "2026-12-02",
    criadaEm: "2026-11-20",
    status: "Em revisão",
    entrega: "Levantei 6 dúvidas, mas falta confirmar o item sobre retenção de dados.",
    nota: "Detalhe melhor o item sobre retenção de dados antes de aprovar.",
  },
  {
    id: "d-4",
    titulo: "Compartilhar boas práticas de código",
    descricao:
      "Publique um exemplo de padronização de código para o time de desenvolvimento.",
    destinatario: "Lucas Oliveira",
    prazo: "2026-11-22",
    criadaEm: "2026-11-15",
    status: "Aprovada",
    entrega: "Publiquei o exemplo no guia da equipe com nomenclatura e estrutura de pastas.",
    julgamento:
      "Boa clareza no exemplo e atenção aos detalhes da nomenclatura. Continue trazendo contextualização nas próximas entregas.",
    julgamentoEm: "2026-11-23",
  },
  {
    id: "d-5",
    titulo: "Testar o novo fluxo de onboarding",
    descricao:
      "Percorra a trilha de onboarding e aponte onde o texto ainda não está claro.",
    destinatario: "",
    prazo: "2026-12-05",
    criadaEm: "2026-11-26",
    status: "Disponível",
    recusas: ["Carla Mendes"],
  },
  {
    id: "d-6",
    titulo: "Revisar os textos da trilha de segurança",
    descricao:
      "Leia o material da aula e sugira frases mais simples para o time entender.",
    destinatario: "Carla Mendes",
    prazo: "2026-12-08",
    criadaEm: "2026-11-27",
    status: "Entregue",
    entrega: "Enviei três sugestões de redação e destaquei dois termos que confundem.",
  },
];

const CHAVE = "rampy_demandas";
const ouvintes = new Set<() => void>();
let cache: Demanda[] | null = null;

function normalizar(item: Demanda): Demanda {
  return {
    ...item,
    destinatario: item.destinatario ?? "",
    recusas: Array.isArray(item.recusas) ? item.recusas : [],
  };
}

function ler(): Demanda[] {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const dados: unknown = JSON.parse(bruto);
      if (Array.isArray(dados)) {
        cache = (dados as Demanda[]).map(normalizar);
        return cache;
      }
    }
  } catch {
    // armazenamento indisponível: usa os exemplos desta sessão
  }
  cache = sementes.map(normalizar);
  return cache;
}

function gravar(lista: Demanda[]) {
  cache = lista.map(normalizar);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cache));
  } catch {
    // sem persistência: a mudança ainda vale para esta sessão
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useDemandas(): Demanda[] {
  return useSyncExternalStore(inscrever, ler, ler);
}

export function criarDemanda(dados: {
  titulo: string;
  descricao: string;
  prazo: string;
}) {
  const hoje = new Date().toISOString().slice(0, 10);
  const id = `d-${Date.now()}`;
  gravar([
    ...ler(),
    {
      ...dados,
      id,
      destinatario: "",
      criadaEm: hoje,
      status: "Disponível",
      recusas: [],
    },
  ]);
  return id;
}

export function removerDemanda(id: string) {
  gravar(ler().filter((demanda) => demanda.id !== id));
}

export function pegarDemanda(id: string, colaborador: string) {
  gravar(
    ler().map((demanda) =>
      demanda.id === id
        ? {
            ...demanda,
            destinatario: colaborador,
            status: "Pendente" as const,
            recusas: (demanda.recusas ?? []).filter((nome) => nome !== colaborador),
          }
        : demanda,
    ),
  );
}

export function recusarDemanda(id: string, colaborador: string) {
  gravar(
    ler().map((demanda) => {
      if (demanda.id !== id || demanda.status !== "Disponível") return demanda;
      const recusas = demanda.recusas ?? [];
      if (recusas.includes(colaborador)) return demanda;
      return { ...demanda, recusas: [...recusas, colaborador] };
    }),
  );
}

export function entregarDemanda(id: string, entrega: string) {
  gravar(
    ler().map((demanda) =>
      demanda.id === id
        ? { ...demanda, entrega, status: "Entregue" as const, nota: undefined }
        : demanda,
    ),
  );
}

export function avaliarDemanda(id: string, aprovada: boolean, nota?: string) {
  gravar(
    ler().map((demanda) =>
      demanda.id === id
        ? {
            ...demanda,
            status: (aprovada ? "Aprovada" : "Em revisão") as StatusDemanda,
            nota: aprovada ? undefined : nota,
          }
        : demanda,
    ),
  );
}

export function julgarDemanda(id: string, julgamento: string, aprovar = false) {
  gravar(
    ler().map((demanda) =>
      demanda.id === id
        ? {
            ...demanda,
            status: (aprovar ? "Aprovada" : demanda.status) as StatusDemanda,
            julgamento: julgamento.trim(),
            julgamentoEm: new Date().toISOString().slice(0, 10),
          }
        : demanda,
    ),
  );
}

export function formatarPrazo(iso: string) {
  const meses = [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
  ];
  const [ano, mes, dia] = iso.split("-");
  const indice = Number(mes) - 1;
  if (!ano || !dia || !meses[indice]) return iso;
  return `${Number(dia)} ${meses[indice]}. ${ano}`;
}
