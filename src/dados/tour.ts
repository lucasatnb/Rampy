import { useSyncExternalStore } from "react";

/** Paradas do modo demonstração: as áreas reais do app, na ordem do pitch. */
export type PassoTour = {
  id: string;
  area: "Gestor" | "Funcionário";
  titulo: string;
  dica: string;
  rota: string;
};

export const passosTour: PassoTour[] = [
  {
    id: "g-inicio",
    area: "Gestor",
    titulo: "Painel do gestor",
    dica: "Visão geral do progresso, das pendências e das trilhas da equipe.",
    rota: "/gestor",
  },
  {
    id: "g-colaboradores",
    area: "Gestor",
    titulo: "Colaboradores",
    dica: "Quem está em treinamento, em qual trilha e como está o ritmo.",
    rota: "/gestor/colaboradores",
  },
  {
    id: "g-demandas",
    area: "Gestor",
    titulo: "Demandas",
    dica: "Tarefas que o gestor publica e o time assume.",
    rota: "/gestor/demandas",
  },
  {
    id: "g-trilhas",
    area: "Gestor",
    titulo: "Trilhas",
    dica: "Monte trilhas com vídeo, leitura e avaliação.",
    rota: "/gestor/trilhas",
  },
  {
    id: "g-avaliacoes",
    area: "Gestor",
    titulo: "Avaliações",
    dica: "Tarefas e testes com correção automática ou humana.",
    rota: "/gestor/avaliacoes",
  },
  {
    id: "g-relatorios",
    area: "Gestor",
    titulo: "Relatórios",
    dica: "Evolução por trilha, time e período.",
    rota: "/gestor/relatorios",
  },
  {
    id: "g-conteudo",
    area: "Gestor",
    titulo: "Conteúdo",
    dica: "Materiais que alimentam as trilhas.",
    rota: "/gestor/conteudo",
  },
  {
    id: "g-empresa",
    area: "Gestor",
    titulo: "Empresa",
    dica: "Dados cadastrais, identidade visual e regras.",
    rota: "/gestor/empresa",
  },
  {
    id: "g-chaves",
    area: "Gestor",
    titulo: "Chaves de API",
    dica: "Conecte NVIDIA, Google e Groq para gerar materiais.",
    rota: "/gestor/chaves",
  },
  {
    id: "g-configuracoes",
    area: "Gestor",
    titulo: "Configurações",
    dica: "Aparência, acessibilidade e personalização da empresa.",
    rota: "/gestor/configuracoes",
  },
  {
    id: "f-inicio",
    area: "Funcionário",
    titulo: "Início do funcionário",
    dica: "A trilha em andamento e a próxima aula.",
    rota: "/funcionario",
  },
  {
    id: "f-demandas",
    area: "Funcionário",
    titulo: "Minhas Demandas",
    dica: "O que foi atribuído e o que está em aberto.",
    rota: "/funcionario/demandas",
  },
  {
    id: "f-trilhas",
    area: "Funcionário",
    titulo: "Minhas Trilhas",
    dica: "Aulas com vídeo, leitura, transcrição e progresso salvo.",
    rota: "/funcionario/trilhas",
  },
  {
    id: "f-biblioteca",
    area: "Funcionário",
    titulo: "Biblioteca",
    dica: "Materiais de apoio para consultar quando precisar.",
    rota: "/funcionario/biblioteca",
  },
  {
    id: "f-avaliacoes",
    area: "Funcionário",
    titulo: "Avaliações",
    dica: "Entregas e testes, com feedback.",
    rota: "/funcionario/avaliacoes",
  },
  {
    id: "f-perfil",
    area: "Funcionário",
    titulo: "Meu Perfil",
    dica: "Competências, conquistas e evolução.",
    rota: "/funcionario/perfil",
  },
  {
    id: "f-ajuda",
    area: "Funcionário",
    titulo: "Ajuda e Suporte",
    dica: "Dúvidas frequentes sem precisar sair do app.",
    rota: "/funcionario/ajuda",
  },
  {
    id: "f-configuracoes",
    area: "Funcionário",
    titulo: "Configurações",
    dica: "Acessibilidade, leitura em voz alta e preferências.",
    rota: "/funcionario/configuracoes",
  },
];

type Estado = { ativo: boolean; indice: number };
export type TourAtual = Estado & { passo: PassoTour | null };

let estado: Estado = { ativo: false, indice: 0 };
const ouvintes = new Set<() => void>();

function montar(): TourAtual {
  return {
    ...estado,
    passo: estado.ativo ? (passosTour[estado.indice] ?? null) : null,
  };
}

let cache: TourAtual = montar();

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

export function useTour(): TourAtual {
  return useSyncExternalStore(inscrever, () => cache, () => cache);
}

export function iniciarTour() {
  estado = { ativo: true, indice: 0 };
  emitir();
}

export function irParaPasso(indice: number) {
  if (indice < 0 || indice >= passosTour.length) return;
  estado = { ativo: true, indice };
  emitir();
}

export function encerrarTour() {
  estado = { ativo: false, indice: 0 };
  emitir();
}
