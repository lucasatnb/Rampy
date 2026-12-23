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

type EstadoTrilhas = { versao: number; trilhas: Trilha[] };

const CHAVE = "rampy_trilhas";
const VERSAO = 2;
const ouvintes = new Set<() => void>();
let cache: Trilha[] | null = null;

function aula(id: string, titulo: string, conteudo: string): Aula {
  return {
    id,
    titulo,
    material: { conteudo, briefing: titulo },
  };
}

const sementes: Trilha[] = [
  {
    id: "t-raciocinio-logico",
    nome: "Raciocínio Lógico",
    descricao: "Base de lógica para resolver problemas com clareza.",
    status: "Ativa",
    atualizadaEm: "2026-12-23T12:00:00.000Z",
    aulas: [
      aula(
        "a-rl-1",
        "Introdução ao raciocínio lógico",
        [
          "## O que é raciocínio lógico",
          "Raciocínio lógico é a habilidade de organizar ideias para chegar a uma conclusão que faça sentido. Ele aparece em decisões do dia a dia e na programação.",
          "",
          "## Ideias principais",
          "- **Proposição:** frase que pode ser verdadeira ou falsa.",
          "- **Premissa:** informação usada como ponto de partida.",
          "- **Conclusão:** resultado que vem das premissas.",
          "",
          "## Exemplo prático",
          "Se toda entrega atrasada precisa de aviso e a entrega de hoje está atrasada, então a entrega de hoje precisa de aviso.",
          "",
          "## Resumo",
          "Raciocínio lógico ajuda a sair de opiniões soltas e chegar a conclusões claras, com base em regras e evidências.",
        ].join("\n"),
      ),
      aula(
        "a-rl-2",
        "Verificações semanais",
        [
          "## Para que servem",
          "As verificações semanais ajudam a confirmar se os conceitos de lógica foram entendidos e onde ainda há dúvida.",
          "",
          "## Como estudar para elas",
          "- Revise as proposições e os conectivos da semana.",
          "- Refaça exercícios que geraram dúvida.",
          "- Explique o raciocínio em voz alta: se você consegue explicar, entendeu.",
          "",
          "## O que observar",
          "Não basta acertar a resposta. O importante é saber por que ela está correta.",
          "",
          "## Resumo",
          "Use a verificação semanal como um ponto de ajuste: ela mostra o que já está firme e o que precisa de mais prática.",
        ].join("\n"),
      ),
      aula(
        "a-rl-3",
        "Provas sintáticas",
        [
          "## O que são provas sintáticas",
          "Uma prova sintática mostra, passo a passo, que uma conclusão pode ser obtida a partir de regras e premissas, sem depender de exemplos soltos.",
          "",
          "## Como montar uma prova",
          "- Escreva as premissas com clareza.",
          "- Aplique uma regra por vez.",
          "- Registre cada passo e a regra usada.",
          "- Chegue à conclusão sem pular etapas.",
          "",
          "## Exemplo prático",
          "Premissas: \"Se chove, a rua molha\" e \"Chove\". Regra aplicada: modus ponens. Conclusão: \"A rua molha\".",
          "",
          "## Resumo",
          "A prova sintática deixa o raciocínio visível: cada passo precisa ser justificado por uma regra.",
        ].join("\n"),
      ),
    ],
  },
  {
    id: "t-java-inicial",
    nome: "Java Inicial",
    descricao: "Primeiros passos em Java e fundamentos de orientação a objetos.",
    status: "Ativa",
    atualizadaEm: "2026-12-23T12:00:00.000Z",
    aulas: [
      aula(
        "a-ji-1",
        "Introdução a Java",
        [
          "## Começando com Java",
          "Java é uma linguagem muito usada em sistemas corporativos. Nesta aula você vê a base para escrever e entender programas simples.",
          "",
          "## Estrutura de decisão e repetição",
          "- `if` e `else` escolhem caminhos conforme uma condição.",
          "- `for` e `while` repetem ações quando há uma regra clara de parada.",
          "",
          "## Arrays e manipulação de strings",
          "- Arrays guardam uma lista de valores do mesmo tipo.",
          "- Strings representam texto; operações comuns incluem comparar, cortar e juntar.",
          "",
          "## Resumo",
          "Com decisão, repetição, arrays e strings você já consegue resolver problemas simples em Java.",
        ].join("\n"),
      ),
      aula(
        "a-ji-2",
        "Programação orientada a objetos: fundamentos de POO",
        [
          "## O que é POO",
          "Programação orientada a objetos organiza o código em objetos que juntam dados e comportamentos.",
          "",
          "## Conceitos base",
          "- **Classe:** o modelo.",
          "- **Objeto:** uma instância desse modelo.",
          "- **Atributo:** informação do objeto.",
          "- **Método:** ação que o objeto pode fazer.",
          "",
          "## Exemplo prático",
          "Uma classe `Pedido` pode ter atributos como número e valor, e métodos como calcular total.",
          "",
          "## Resumo",
          "POO ajuda a representar partes do problema de forma mais próxima do mundo real.",
        ].join("\n"),
      ),
      aula(
        "a-ji-3",
        "Herança e hierarquia de classes",
        [
          "## Herança",
          "Herança permite que uma classe reaproveite características de outra.",
          "",
          "## Quando usar",
          "- Quando existe uma relação clara de \"é um tipo de\".",
          "- Quando atributos e comportamentos realmente são compartilhados.",
          "",
          "## Exemplo prático",
          "`Funcionario` pode ser a classe base, e `Gestor` pode herdar dela, adicionando responsabilidades próprias.",
          "",
          "## Resumo",
          "Use herança para modelar hierarquias reais, sem forçar reaproveitamento onde não faz sentido.",
        ].join("\n"),
      ),
      aula(
        "a-ji-4",
        "Polimorfismo e sobrescrita de métodos",
        [
          "## Polimorfismo",
          "Polimorfismo permite tratar objetos diferentes por uma mesma interface, com comportamentos específicos.",
          "",
          "## Sobrescrita",
          "Uma subclasse pode sobrescrever um método da classe base para mudar o comportamento.",
          "",
          "## Exemplo prático",
          "Um método `calcularBonus()` pode funcionar de um jeito para `Funcionario` e de outro para `Gestor`.",
          "",
          "## Resumo",
          "Polimorfismo reduz condicionais espalhadas e deixa o código mais flexível.",
        ].join("\n"),
      ),
      aula(
        "a-ji-5",
        "Classes abstratas",
        [
          "## O que é uma classe abstrata",
          "Uma classe abstrata define um modelo base que não deve ser instanciado diretamente.",
          "",
          "## Por que usar",
          "- Para compartilhar código comum.",
          "- Para obrigar subclasses a implementar comportamentos essenciais.",
          "",
          "## Exemplo prático",
          "Uma classe abstrata `Pagamento` pode definir o fluxo geral e exigir que cada tipo implemente `processar()`.",
          "",
          "## Resumo",
          "Classes abstratas combinam reaproveitamento com regras claras para as subclasses.",
        ].join("\n"),
      ),
      aula(
        "a-ji-6",
        "Composição e agregação",
        [
          "## Relações entre objetos",
          "Nem toda relação entre classes deve ser herança. Muitas vezes, um objeto apenas \"tem\" outro.",
          "",
          "## Diferença prática",
          "- **Composição:** a parte depende do todo.",
          "- **Agregação:** a parte pode existir sem o todo.",
          "",
          "## Exemplo prático",
          "Um `Pedido` tem itens (composição). Uma `Equipe` tem pessoas que também existem fora dela (agregação).",
          "",
          "## Resumo",
          "Prefira composição quando quiser montar comportamentos sem criar hierarquias rígidas.",
        ].join("\n"),
      ),
      aula(
        "a-ji-7",
        "Tratamento de exceções",
        [
          "## Lidando com erros",
          "Exceções representam situações inesperadas durante a execução do programa.",
          "",
          "## Ferramentas principais",
          "- `try` e `catch` para tratar falhas.",
          "- `finally` para ações que devem acontecer no fim.",
          "- Exceções personalizadas para erros do negócio.",
          "",
          "## Exemplo prático",
          "Ao ler um arquivo ou converter um número, o programa pode falhar; tratar a exceção evita uma quebra brusca.",
          "",
          "## Resumo",
          "Tratar exceções deixa o sistema mais seguro e mais fácil de diagnosticar.",
        ].join("\n"),
      ),
      aula(
        "a-ji-8",
        "Pacotes e organização de projeto",
        [
          "## Organizando o código",
          "Pacotes agrupam classes relacionadas e ajudam a manter o projeto legível.",
          "",
          "## Boas práticas",
          "- Separe por responsabilidade (modelo, serviço, controle, etc.).",
          "- Use nomes claros e consistentes.",
          "- Evite classes soltas sem contexto.",
          "",
          "## Exemplo prático",
          "Um pacote `br.empresa.pedido` pode reunir classes ligadas ao fluxo de pedidos.",
          "",
          "## Resumo",
          "Uma boa organização facilita manutenção, testes e trabalho em equipe.",
        ].join("\n"),
      ),
      aula(
        "a-ji-9",
        "Orientação para projeto grande",
        [
          "## Pensando além do exercício",
          "Em projetos grandes, o desafio não é só fazer funcionar, mas manter o código compreensível com o tempo.",
          "",
          "## Pontos de atenção",
          "- Nomeie bem classes e métodos.",
          "- Divida responsabilidades.",
          "- Evite duplicação.",
          "- Escreva código que outra pessoa consiga entender.",
          "",
          "## Exemplo prático",
          "Antes de criar uma classe nova, pergunte: qual responsabilidade ela terá e quem vai usar?",
          "",
          "## Resumo",
          "Projeto grande pede organização, clareza e decisões simples que aguentem crescimento.",
        ].join("\n"),
      ),
    ],
  },
  {
    id: "t-java-intermediario",
    nome: "Java Intermediário",
    descricao: "Generics, JavaFX, JDBC e testes para aplicações mais completas.",
    status: "Ativa",
    atualizadaEm: "2026-12-23T12:00:00.000Z",
    aulas: [
      aula(
        "a-jm-1",
        "Generics",
        [
          "## Por que usar generics",
          "Generics permitem escrever código reutilizável sem perder segurança de tipos.",
          "",
          "## Conceitos",
          "- Tipos genéricos (`List<String>`).",
          "- Wildcards (`?`, `? extends`, `? super`).",
          "- Tipos limitados para restringir o que pode ser usado.",
          "",
          "## Resumo",
          "Generics reduzem conversões manuais e erros descobertos só em tempo de execução.",
        ].join("\n"),
      ),
      aula(
        "a-jm-2",
        "JavaFX: introdução",
        [
          "## O que é JavaFX",
          "JavaFX é uma plataforma para criar interfaces gráficas em Java.",
          "",
          "## Quando faz sentido",
          "Use JavaFX para aplicações desktop com formulários, botões, tabelas e navegação entre telas.",
          "",
          "## Resumo",
          "JavaFX permite sair do console e construir aplicações com interface visual.",
        ].join("\n"),
      ),
      aula(
        "a-jm-3",
        "JavaFX: estrutura de aplicação",
        [
          "## Estrutura básica",
          "Uma aplicação JavaFX normalmente tem uma classe principal, uma cena (`Scene`) e um palco (`Stage`).",
          "",
          "## Organização",
          "- Separe a inicialização da tela da regra de negócio.",
          "- Mantenha controladores com responsabilidade clara.",
          "",
          "## Resumo",
          "Entender a estrutura da aplicação evita telas difíceis de manter.",
        ].join("\n"),
      ),
      aula(
        "a-jm-4",
        "JavaFX: controles e componentes visuais",
        [
          "## Componentes comuns",
          "Botões, campos de texto, rótulos, tabelas e listas são os blocos básicos da interface.",
          "",
          "## Boas práticas",
          "- Use rótulos claros.",
          "- Dê feedback ao usuário após ações.",
          "- Mantenha a tela simples.",
          "",
          "## Resumo",
          "Escolher bem os componentes torna a interface mais fácil de usar.",
        ].join("\n"),
      ),
      aula(
        "a-jm-5",
        "JavaFX: estilização com CSS e FXML",
        [
          "## Separando visual e comportamento",
          "FXML ajuda a descrever a estrutura da tela, enquanto CSS cuida da aparência.",
          "",
          "## Vantagens",
          "- Organização melhor do projeto.",
          "- Ajustes visuais sem mexer na lógica.",
          "- Reaproveitamento de estilos.",
          "",
          "## Resumo",
          "CSS e FXML deixam a interface mais organizada e fácil de evoluir.",
        ].join("\n"),
      ),
      aula(
        "a-jm-6",
        "JavaFX: navegação entre telas e componentização",
        [
          "## Navegação",
          "Aplicações reais têm mais de uma tela. É preciso trocar de cena ou carregar componentes sem perder organização.",
          "",
          "## Componentização",
          "Quebre telas grandes em partes menores e reutilizáveis.",
          "",
          "## Resumo",
          "Navegação clara e componentes pequenos facilitam manutenção e crescimento da interface.",
        ].join("\n"),
      ),
      aula(
        "a-jm-7",
        "Acesso a banco de dados com JDBC",
        [
          "## O que é JDBC",
          "JDBC é a API do Java para conectar e executar comandos em bancos de dados relacionais.",
          "",
          "## Passos básicos",
          "- Abrir conexão.",
          "- Preparar comando SQL.",
          "- Executar e ler o resultado.",
          "- Fechar recursos.",
          "",
          "## Resumo",
          "JDBC conecta a aplicação Java aos dados persistidos no banco.",
        ].join("\n"),
      ),
      aula(
        "a-jm-8",
        "Operações CRUD com JDBC",
        [
          "## CRUD",
          "CRUD reúne as quatro operações básicas: criar, consultar, atualizar e remover.",
          "",
          "## Cuidados",
          "- Use `PreparedStatement` para parâmetros.",
          "- Trate erros de conexão e SQL.",
          "- Confirme o resultado da operação.",
          "",
          "## Resumo",
          "CRUD com JDBC é a base para persistir e consultar dados em aplicações Java.",
        ].join("\n"),
      ),
      aula(
        "a-jm-9",
        "Boas práticas, transações e segurança",
        [
          "## Boas práticas com banco",
          "Além de funcionar, o acesso a dados precisa ser seguro e confiável.",
          "",
          "## Pontos importantes",
          "- Use transações quando operações dependem umas das outras.",
          "- Evite SQL montado por concatenação.",
          "- Não exponha dados sensíveis em logs.",
          "",
          "## Resumo",
          "Transações e segurança protegem a integridade dos dados e do sistema.",
        ].join("\n"),
      ),
      aula(
        "a-jm-10",
        "Fundamentos de testes de software",
        [
          "## Por que testar",
          "Testes ajudam a encontrar erros cedo e dão segurança para mudar o código.",
          "",
          "## Tipos comuns",
          "- Testes unitários: verificam uma parte pequena.",
          "- Testes de integração: verificam partes trabalhando juntas.",
          "",
          "## Resumo",
          "Testar é uma forma prática de proteger o comportamento do sistema.",
        ].join("\n"),
      ),
      aula(
        "a-jm-11",
        "TDD",
        [
          "## O que é TDD",
          "TDD (desenvolvimento guiado por testes) começa pelo teste antes da implementação.",
          "",
          "## Ciclo",
          "- Escreva um teste que falha.",
          "- Implemente o mínimo para passar.",
          "- Melhore o código mantendo o teste verde.",
          "",
          "## Resumo",
          "TDD ajuda a pensar no comportamento esperado antes de escrever a solução.",
        ].join("\n"),
      ),
      aula(
        "a-jm-12",
        "Testes unitários com JUnit",
        [
          "## JUnit na prática",
          "JUnit é a biblioteca mais comum para testes unitários em Java.",
          "",
          "## Boas práticas",
          "- Um teste deve ter um objetivo claro.",
          "- Use nomes que expliquem o cenário.",
          "- Teste casos comuns e casos de limite.",
          "",
          "## Resumo",
          "Com JUnit você automatiza verificações e evita regressões.",
        ].join("\n"),
      ),
      aula(
        "a-jm-13",
        "Orientação para projeto final",
        [
          "## Preparando o projeto final",
          "O projeto final junta interface, regras de negócio, banco e testes.",
          "",
          "## Checklist",
          "- Defina o problema e as funcionalidades principais.",
          "- Organize pacotes e responsabilidades.",
          "- Planeje telas e dados antes de codar.",
          "- Teste o que for crítico.",
          "",
          "## Resumo",
          "Um bom projeto final mostra integração das partes, não só código solto.",
        ].join("\n"),
      ),
    ],
  },
  {
    id: "t-java-avancado",
    nome: "Java Avançado",
    descricao: "ORM, serviços web e APIs REST para projetos profissionais.",
    status: "Ativa",
    atualizadaEm: "2026-12-23T12:00:00.000Z",
    aulas: [
      aula(
        "a-ja-1",
        "Introdução ao ORM e ao Hibernate",
        [
          "## O que é ORM",
          "ORM (mapeamento objeto-relacional) conecta objetos Java a tabelas do banco sem escrever SQL manual em todo lugar.",
          "",
          "## Hibernate",
          "Hibernate é uma implementação popular de ORM no ecossistema Java.",
          "",
          "## Resumo",
          "ORM reduz código repetitivo e aproxima o modelo do código do modelo do banco.",
        ].join("\n"),
      ),
      aula(
        "a-ja-2",
        "Mapeamento de entidades simples",
        [
          "## Entidades",
          "Uma entidade representa um objeto que será salvo no banco.",
          "",
          "## Pontos principais",
          "- Identificador (`id`).",
          "- Campos mapeados para colunas.",
          "- Anotações ou configurações de mapeamento.",
          "",
          "## Resumo",
          "Mapear entidades corretamente é a base para usar ORM com segurança.",
        ].join("\n"),
      ),
      aula(
        "a-ja-3",
        "Relacionamentos entre entidades",
        [
          "## Relacionamentos",
          "Entidades podem se relacionar como um-para-um, um-para-muitos ou muitos-para-muitos.",
          "",
          "## Cuidados",
          "- Escolha o dono do relacionamento.",
          "- Evite carregar dados demais sem necessidade.",
          "- Mantenha consistência ao salvar e remover.",
          "",
          "## Resumo",
          "Relacionamentos bem modelados deixam as consultas e as regras do sistema mais claras.",
        ].join("\n"),
      ),
      aula(
        "a-ja-4",
        "Consultas com JPQL",
        [
          "## JPQL",
          "JPQL é uma linguagem de consulta orientada a entidades, parecida com SQL, mas focada no modelo Java.",
          "",
          "## Quando usar",
          "Use JPQL para buscar dados com filtros, ordenação e projeções simples.",
          "",
          "## Resumo",
          "JPQL permite consultar o banco usando o vocabulário das entidades.",
        ].join("\n"),
      ),
      aula(
        "a-ja-5",
        "Consultas com Criteria API",
        [
          "## Criteria API",
          "Criteria API monta consultas de forma programática, útil quando os filtros mudam em tempo de execução.",
          "",
          "## Vantagens",
          "- Menos concatenação de strings.",
          "- Mais flexibilidade para filtros dinâmicos.",
          "",
          "## Resumo",
          "Use Criteria API quando a consulta precisa ser montada conforme as opções do usuário.",
        ].join("\n"),
      ),
      aula(
        "a-ja-6",
        "Web services: fundamentos",
        [
          "## O que é um web service",
          "Um web service permite que sistemas diferentes conversem pela rede usando padrões comuns.",
          "",
          "## Conceitos essenciais",
          "- Cliente e servidor.",
          "- Requisição e resposta.",
          "- Formatos de troca, como JSON.",
          "- Contrato: o que a API recebe e devolve.",
          "",
          "## Resumo",
          "Web services conectam aplicações e permitem integração entre sistemas.",
        ].join("\n"),
      ),
      aula(
        "a-ja-7",
        "Web services: boas práticas",
        [
          "## Construindo serviços confiáveis",
          "Um bom serviço web precisa ser claro, previsível e seguro.",
          "",
          "## Boas práticas",
          "- Use mensagens de erro claras.",
          "- Valide dados de entrada.",
          "- Controle autenticação e autorização.",
          "- Registre logs úteis sem expor segredos.",
          "",
          "## Resumo",
          "Boas práticas evitam integrações frágeis e falhas difíceis de rastrear.",
        ].join("\n"),
      ),
      aula(
        "a-ja-8",
        "API RESTful: conceitos",
        [
          "## O que é uma API RESTful",
          "Uma API RESTful organiza recursos e operações usando HTTP de forma consistente.",
          "",
          "## Conceitos principais",
          "- Recursos (ex.: `/pedidos`).",
          "- Métodos HTTP (GET, POST, PUT, DELETE).",
          "- Códigos de status (200, 201, 400, 404, etc.).",
          "- Representações em JSON.",
          "",
          "## Resumo",
          "RESTful é um padrão de desenho que torna APIs mais fáceis de entender e consumir.",
        ].join("\n"),
      ),
      aula(
        "a-ja-9",
        "API RESTful: implementação e testes",
        [
          "## Do desenho ao código",
          "Depois de definir os recursos, implemente endpoints, validações e respostas consistentes.",
          "",
          "## Checklist",
          "- Defina rotas e métodos.",
          "- Valide entrada e trate erros.",
          "- Retorne status corretos.",
          "- Teste os endpoints (casos de sucesso e falha).",
          "",
          "## Resumo",
          "Uma API RESTful boa é bem desenhada, bem validada e bem testada.",
        ].join("\n"),
      ),
      aula(
        "a-ja-10",
        "Orientação para projeto final",
        [
          "## Projeto final avançado",
          "O projeto final deve mostrar domínio de persistência, API e boas práticas de projeto.",
          "",
          "## Entregas esperadas",
          "- Modelo de dados com ORM.",
          "- Endpoints REST bem definidos.",
          "- Validação, tratamento de erros e testes.",
          "- Documentação mínima de uso da API.",
          "",
          "## Resumo",
          "O objetivo é entregar uma solução completa, organizada e pronta para evoluir.",
        ].join("\n"),
      ),
    ],
  },
];

function novoId(prefixo: string) {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function aulaVazia(indice: number): Aula {
  return { id: novoId("aula"), titulo: `Aula ${indice}` };
}

function normalizar(trilhas: Trilha[]) {
  return trilhas.map((trilha) => ({
    ...trilha,
    descricao: trilha.descricao ?? "",
    aulas: Array.isArray(trilha.aulas) ? trilha.aulas : [],
  }));
}

function ler(): Trilha[] {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const dados = JSON.parse(bruto) as Partial<EstadoTrilhas>;
      if (Array.isArray(dados.trilhas) && dados.trilhas.length > 0) {
        cache = normalizar(dados.trilhas as Trilha[]);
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
    const estado: EstadoTrilhas = { versao: VERSAO, trilhas };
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
  const aulaNova = aulaVazia(trilha.aulas.length + 1);
  salvarTrilha({ ...trilha, aulas: [...trilha.aulas, aulaNova] });
  return aulaNova.id;
}

export function removerAula(trilhaId: string, aulaId: string) {
  const trilha = ler().find((item) => item.id === trilhaId);
  if (!trilha || trilha.aulas.length <= 1) return;
  salvarTrilha({
    ...trilha,
    aulas: trilha.aulas.filter((item) => item.id !== aulaId),
  });
}

export function blocosDaAula(item: Aula): BlocoAula[] {
  const blocos: BlocoAula[] = [];
  if (item.video?.url.trim()) blocos.push("video");
  if (item.material?.conteudo.trim()) blocos.push("material");
  if (item.avaliacao?.enunciado.trim()) blocos.push("avaliacao");
  return blocos;
}

export function aulaValida(item: Aula) {
  return Boolean(item.titulo.trim()) && blocosDaAula(item).length > 0;
}

export function contarBlocos(trilha: Trilha) {
  return trilha.aulas.reduce((total, item) => total + blocosDaAula(item).length, 0);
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
