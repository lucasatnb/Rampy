import { useSyncExternalStore } from "react";

export type VideoAula = {
  titulo: string;
  url: string;
  duracao: string;
};

export type QuadroAula = {
  id: string;
  tempo: number;
  legenda: string;
};

export type MaterialAula = {
  conteudo: string;
  briefing: string;
  modelo?: string;
  geradoEm?: string;
  /** Fala literal do gestor na gravação que originou o material. */
  transcricao?: string;
  /** Como a explicação foi gravada. */
  origem?: "tela" | "audio";
  duracaoSegundos?: number;
  /** Imagens da tela guardadas no IndexedDB, por id. */
  quadros?: QuadroAula[];
};

export type CorrecaoTarefa = "humano" | "ia";

export type AvaliacaoTarefa = {
  tipo: "tarefa";
  enunciado: string;
  criterios: string;
  correcao: CorrecaoTarefa;
  notaMaxima: number;
};

export type AvaliacaoCodigo = {
  tipo: "codigo";
  enunciado: string;
  criterios: string;
  linguagem: "python";
  codigoInicial: string;
  testes: string;
  notaMaxima: number;
};

export type AvaliacaoAula = AvaliacaoTarefa | AvaliacaoCodigo;

export type Aula = {
  id: string;
  titulo: string;
  video?: VideoAula;
  material?: MaterialAula;
  avaliacao?: AvaliacaoAula;
};

export type BlocoAula = "video" | "material" | "avaliacao";

export type StatusTrilha = "Rascunho" | "Ativa";

export type Trilha = {
  id: string;
  nome: string;
  descricao: string;
  status: StatusTrilha;
  aulas: Aula[];
  atualizadaEm: string;
};

type EstadoTrilhas = { versao: 1; trilhas: Trilha[] };

const CHAVE = "rampy_trilhas";
const ouvintes = new Set<() => void>();
let cache: Trilha[] | null = null;

const sementes: Trilha[] = [
  {
    id: "t-onboarding",
    nome: "Onboarding da Empresa",
    descricao: "Integração, cultura e rotina da equipe",
    status: "Ativa",
    atualizadaEm: "2026-11-26T14:00:00.000Z",
    aulas: [
      {
        id: "a-onb-1",
        titulo: "Boas-vindas à Rampy",
        video: {
          titulo: "Boas-vindas à equipe",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          duracao: "10 min",
        },
        material: {
          briefing: "Apresentar a Rampy, a trilha de onboarding e onde pedir ajuda.",
          conteudo: [
            "## Como funciona a Rampy",
            "A Rampy organiza o treinamento da empresa em trilhas. Cada trilha reúne aulas e cada aula pode ter vídeo, material de leitura e uma avaliação. Você avança no seu ritmo e acompanha o progresso na tela Minhas Trilhas.",
            "",
            "## Sua primeira semana",
            "- Conclua a trilha de onboarding até sexta-feira.",
            "- Anote as dúvidas que aparecerem em cada aula.",
            "- Participe do encontro de equipe na quinta, às 15h.",
            "",
            "## Onde pedir ajuda",
            "Fale com seu gestor pelo canal da equipe ou marque uma conversa de 15 minutos. Nenhuma dúvida é pequena: o objetivo do onboarding é deixar você seguro para trabalhar.",
            "",
            "> Guarde esta página: ela será atualizada sempre que a empresa mudar algum processo.",
          ].join("\n"),
          modelo: "gemini-2.5-flash",
          geradoEm: "2026-11-26T13:40:00.000Z",
        },
      },
      {
        id: "a-onb-2",
        titulo: "Cultura e rotina",
        material: {
          briefing: "Explicar os valores e a rotina de trabalho.",
          conteudo: [
            "## Nossos valores",
            "**Clareza** antes de velocidade, **cuidado** com quem usa o que construímos e **aprendizado** contínuo. Eles aparecem nas decisões pequenas, não só nas apresentações.",
            "",
            "## Rotina da equipe",
            "- Reunião rápida diária, às 9h30, com 15 minutos.",
            "- Sexta é dia de revisar a semana e ajustar prioridades.",
            "- Acordos ficam escritos no canal da equipe.",
            "",
            "## O que esperamos",
            "Traga contexto quando pedir ajuda, avise cedo quando algo atrasar e compartilhe o que aprendeu. Assim o time cresce junto.",
          ].join("\n"),
          modelo: "gemini-2.5-flash",
          geradoEm: "2026-11-25T17:10:00.000Z",
        },
        avaliacao: {
          tipo: "tarefa",
          enunciado:
            "Escreva, em até 10 linhas, como você aplicaria os três valores da empresa no seu dia a dia.",
          criterios:
            "Clareza do texto, relação com os valores e um exemplo prático do trabalho.",
          correcao: "humano",
          notaMaxima: 10,
        },
      },
    ],
  },
  {
    id: "t-boas-praticas",
    nome: "Boas Práticas de Dev",
    descricao: "Padrões, Git e código limpo",
    status: "Ativa",
    atualizadaEm: "2026-11-24T18:00:00.000Z",
    aulas: [
      {
        id: "a-dev-1",
        titulo: "Versionamento com Git",
        video: {
          titulo: "Git em 10 minutos",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          duracao: "10 min",
        },
        material: {
          briefing: "Commit, branch e pull request no fluxo da equipe.",
          conteudo: [
            "## O básico do fluxo",
            "Cada mudança nasce em uma branch curta. Você faz commits pequenos, abre um pull request e pede revisão antes de juntar com a `main`.",
            "",
            "## Commits que contam história",
            "- Um commit, uma ideia.",
            "- Mensagem no imperativo: `ajusta validação do formulário`.",
            "- Evite misturar formatação com mudança de comportamento.",
            "",
            "## Antes de abrir o pull request",
            "Rode os testes, releia o diff e descreva o que mudou e por quê. O revisor precisa entender o contexto sem adivinhar.",
            "",
            "## Se algo der errado",
            "Não reescreva o histórico de uma branch compartilhada. Prefira um commit novo que corrija o anterior e explique no pull request.",
          ].join("\n"),
          modelo: "gemini-2.5-flash",
          geradoEm: "2026-11-24T17:30:00.000Z",
        },
      },
      {
        id: "a-dev-2",
        titulo: "Revisão de código com testes",
        material: {
          briefing: "Como escrever uma função simples e validar com testes.",
          conteudo: [
            "## Por que testar",
            "Testes pequenos dão segurança para mudar o código depois. Nesta aula você implementa uma função de normalização de nomes e confere o resultado com pytest.",
            "",
            "## O contrato da função",
            "`normalizar_nome` recebe um texto e devolve o nome sem espaços nas pontas e com a primeira letra de cada palavra maiúscula.",
            "",
            "## Dica",
            "Use `strip()` para limpar as pontas e `title()` para ajustar as iniciais. Rode os testes na prévia quantas vezes precisar.",
          ].join("\n"),
          modelo: "gemini-2.5-flash",
          geradoEm: "2026-11-23T16:20:00.000Z",
        },
        avaliacao: {
          tipo: "codigo",
          enunciado:
            "Implemente `normalizar_nome(nome)` para remover espaços nas pontas e deixar as iniciais em maiúscula. A função está em `solucao.py`.",
          criterios: "Todos os testes precisam passar.",
          linguagem: "python",
          codigoInicial: [
            "def normalizar_nome(nome: str) -> str:",
            '    """Retorne o nome sem espaços nas pontas e com as iniciais maiúsculas."""',
            "    # TODO: implemente aqui",
            "    return nome",
          ].join("\n"),
          testes: [
            "from solucao import normalizar_nome",
            "",
            "",
            "def test_remove_espacos():",
            '    assert normalizar_nome("  ana souza  ") == "Ana Souza"',
            "",
            "",
            "def test_nome_simples():",
            '    assert normalizar_nome("lucas oliveira") == "Lucas Oliveira"',
            "",
            "",
            "def test_nome_vazio():",
            '    assert normalizar_nome("   ") == ""',
          ].join("\n"),
          notaMaxima: 10,
        },
      },
    ],
  },
  {
    id: "t-docker",
    nome: "Docker na Prática",
    descricao: "Containers e orquestração",
    status: "Rascunho",
    atualizadaEm: "2026-11-26T20:30:00.000Z",
    aulas: [
      {
        id: "a-doc-1",
        titulo: "Containers e imagens",
        video: {
          titulo: "O que é um container",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          duracao: "10 min",
        },
      },
      {
        id: "a-doc-2",
        titulo: "Primeiro Dockerfile",
        material: {
          briefing: "Passo a passo de um Dockerfile simples em Python.",
          conteudo: [
            "## Um Dockerfile mínimo",
            "Um Dockerfile descreve a imagem da sua aplicação. Comece escolhendo a imagem base, copie o código e defina o comando de início.",
            "",
            "## Exemplo",
            "```dockerfile",
            "FROM python:3.12-slim",
            "WORKDIR /app",
            "COPY requirements.txt .",
            "RUN pip install -r requirements.txt",
            "COPY . .",
            "CMD [\"python\", \"main.py\"]",
            "```",
            "",
            "## Ordem importa",
            "Copie primeiro o arquivo de dependências para aproveitar o cache: se só o código mudar, a instalação não roda de novo.",
          ].join("\n"),
        },
      },
    ],
  },
];

function novoId(prefixo: string) {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function aulaVazia(indice: number): Aula {
  return { id: novoId("aula"), titulo: `Aula ${indice}` };
}

function ler(): Trilha[] {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const dados = JSON.parse(bruto) as Partial<EstadoTrilhas>;
      if (Array.isArray(dados.trilhas)) {
        cache = dados.trilhas as Trilha[];
        return cache;
      }
    }
  } catch {
    // armazenamento indisponível: usa os exemplos desta sessão
  }
  cache = sementes;
  return cache;
}

function gravar(trilhas: Trilha[]) {
  cache = trilhas;
  try {
    const estado: EstadoTrilhas = { versao: 1, trilhas };
    localStorage.setItem(CHAVE, JSON.stringify(estado));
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

export function useTrilhas(): Trilha[] {
  return useSyncExternalStore(inscrever, ler, ler);
}

export function criarTrilha(): Trilha {
  const trilha: Trilha = {
    id: novoId("trilha"),
    nome: "Nova trilha",
    descricao: "",
    status: "Rascunho",
    aulas: [aulaVazia(1)],
    atualizadaEm: new Date().toISOString(),
  };
  gravar([...ler(), trilha]);
  return trilha;
}

export function salvarTrilha(trilha: Trilha) {
  gravar(
    ler().map((item) =>
      item.id === trilha.id
        ? { ...trilha, atualizadaEm: new Date().toISOString() }
        : item,
    ),
  );
}

export function removerTrilha(id: string) {
  gravar(ler().filter((trilha) => trilha.id !== id));
}

export function adicionarAula(trilhaId: string) {
  const trilha = ler().find((item) => item.id === trilhaId);
  if (!trilha) return null;
  const aula = aulaVazia(trilha.aulas.length + 1);
  salvarTrilha({ ...trilha, aulas: [...trilha.aulas, aula] });
  return aula.id;
}

export function removerAula(trilhaId: string, aulaId: string) {
  const trilha = ler().find((item) => item.id === trilhaId);
  if (!trilha || trilha.aulas.length <= 1) return;
  salvarTrilha({
    ...trilha,
    aulas: trilha.aulas.filter((aula) => aula.id !== aulaId),
  });
}

export function blocosDaAula(aula: Aula): BlocoAula[] {
  const blocos: BlocoAula[] = [];
  if (aula.video?.url.trim()) blocos.push("video");
  if (aula.material?.conteudo.trim()) blocos.push("material");
  if (aula.avaliacao?.enunciado.trim()) blocos.push("avaliacao");
  return blocos;
}

export function aulaValida(aula: Aula) {
  return Boolean(aula.titulo.trim()) && blocosDaAula(aula).length > 0;
}

export function contarBlocos(trilha: Trilha) {
  return trilha.aulas.reduce((total, aula) => total + blocosDaAula(aula).length, 0);
}

export function formatarDataTrilha(iso: string) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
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
  return `${data.getDate()} ${meses[data.getMonth()]}, ${data.getFullYear()}`;
}
