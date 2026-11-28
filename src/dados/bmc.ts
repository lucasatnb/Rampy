import {
  Boxes,
  MessageCircle,
  Network,
  Receipt,
  Send,
  Settings,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type BlocoBmc = {
  id: string;
  titulo: string;
  icone: LucideIcon;
  cor: string;
  itens: string[];
};

export const blocosBmc: BlocoBmc[] = [
  {
    id: "segmentos",
    titulo: "Segmentos de Clientes",
    icone: Users,
    cor: "bg-primary-soft text-primary-on-soft",
    itens: [
      "Empresas que precisam treinar equipes de forma contínua.",
      "Gestores responsáveis pelo desenvolvimento dos times.",
      "Funcionários em trilhas de tecnologia, dados e onboarding.",
    ],
  },
  {
    id: "proposta",
    titulo: "Proposta de Valor",
    icone: Sparkles,
    cor: "bg-info-soft text-info-fg",
    itens: [
      "Trilhas organizadas por objetivo, com progresso visível.",
      "Competências já dominadas aparecem como estrelas acesas.",
      "Painel do gestor com evolução, pendências e resultados por trilha.",
      "Demandas com entrega do colaborador e aprovação do gestor.",
    ],
  },
  {
    id: "canais",
    titulo: "Canais",
    icone: Send,
    cor: "bg-success-soft text-success-fg",
    itens: [
      "Plataforma web acessível pelo navegador.",
      "Convites enviados pelo gestor aos colaboradores.",
      "Painéis separados para gestor e funcionário.",
    ],
  },
  {
    id: "relacionamento",
    titulo: "Relacionamento com Clientes",
    icone: MessageCircle,
    cor: "bg-warning-soft text-warning-fg",
    itens: [
      "Acompanhamento do progresso e das pendências pelo gestor.",
      "Ajuda e suporte com perguntas frequentes, WhatsApp e e-mail.",
      "Feedback nas avaliações e notas nas entregas de demandas.",
    ],
  },
  {
    id: "receita",
    titulo: "Fluxos de Receita",
    icone: Wallet,
    cor: "bg-error-soft text-error-fg",
    itens: [
      "Assinatura da plataforma pela empresa.",
      "Planos corporativos por equipe e número de colaboradores.",
    ],
  },
  {
    id: "recursos",
    titulo: "Recursos Principais",
    icone: Boxes,
    cor: "bg-primary-soft text-primary-on-soft",
    itens: [
      "Plataforma web e infraestrutura na Cloudflare.",
      "Biblioteca de trilhas, aulas e avaliações.",
      "Dados de competências, progresso e entregas.",
      "Time de conteúdo e suporte.",
    ],
  },
  {
    id: "atividades",
    titulo: "Atividades-Chave",
    icone: Settings,
    cor: "bg-info-soft text-info-fg",
    itens: [
      "Criar e manter trilhas de treinamento.",
      "Produzir aulas, questionários e provas.",
      "Acompanhar progresso, corrigir avaliações e aprovar demandas.",
      "Atualizar os materiais da biblioteca de apoio.",
    ],
  },
  {
    id: "parceiros",
    titulo: "Parceiros Principais",
    icone: Network,
    cor: "bg-success-soft text-success-fg",
    itens: [
      "Cloudflare: hospedagem e distribuição da plataforma.",
      "Provedores de IA para apoio em comentários e correções.",
      "Empresas clientes, com seus conteúdos internos.",
    ],
  },
  {
    id: "custos",
    titulo: "Estrutura de Custos",
    icone: Receipt,
    cor: "bg-warning-soft text-warning-fg",
    itens: [
      "Infraestrutura e hospedagem da plataforma.",
      "Produção e atualização de conteúdo.",
      "Suporte aos clientes.",
      "Desenvolvimento e manutenção do produto.",
    ],
  },
];
