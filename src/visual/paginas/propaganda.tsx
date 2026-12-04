import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Code2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from "lucide-react";

type Arte = "marca" | "pessoas" | "trilha" | "pratica" | "gestor" | "final";

type Cena = {
  id: string;
  olho: string;
  titulo: string;
  texto: string;
  duracao: number;
  arte: Arte;
};

const CENAS: Cena[] = [
  {
    id: "abertura",
    olho: "Rampy",
    titulo: "Aprender com um objetivo claro.",
    texto: "Cada pessoa, uma trilha. Cada trilha, um resultado.",
    duracao: 6000,
    arte: "marca",
  },
  {
    id: "problema",
    olho: "O desafio",
    titulo: "Treinar todo mundo do mesmo jeito não funciona.",
    texto:
      "Cada pessoa chega com um objetivo, um ritmo e um ponto de partida.",
    duracao: 6500,
    arte: "pessoas",
  },
  {
    id: "trilha",
    olho: "A solução",
    titulo: "O Rampy monta a trilha certa.",
    texto: "Só as habilidades de que aquela pessoa precisa, na ordem certa.",
    duracao: 6500,
    arte: "trilha",
  },
  {
    id: "pratica",
    olho: "Aprendizado que fica",
    titulo: "Assiste, lê, pratica e comprova.",
    texto: "Vídeo, material fiel, transcrição e testes automáticos.",
    duracao: 6500,
    arte: "pratica",
  },
  {
    id: "gestor",
    olho: "Para quem lidera",
    titulo: "Progresso de verdade, sem planilha.",
    texto: "Veja quem avançou, onde travou e o que precisa de atenção.",
    duracao: 6500,
    arte: "gestor",
  },
  {
    id: "final",
    olho: "Rampy",
    titulo: "Conhecimento que vira resultado.",
    texto: "Comece pela trilha de onboarding da sua equipe.",
    duracao: 7000,
    arte: "final",
  },
];

/** Anúncio animado de ~40 s, pensado para ser gravado durante o pitch. */
export function Propaganda() {
  const navigate = useNavigate();
  const [cena, setCena] = useState(0);
  const [decorrido, setDecorrido] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [fim, setFim] = useState(false);

  const atual = CENAS[cena];
  const ultima = cena === CENAS.length - 1;

  useEffect(() => {
    document.title = "Rampy · Propaganda";
    return () => {
      document.title = "Rampy";
    };
  }, []);

  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") navigate("/gestor");
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [navigate]);

  useEffect(() => {
    if (pausado || fim) return;
    const id = window.setInterval(() => setDecorrido((valor) => valor + 100), 100);
    return () => window.clearInterval(id);
  }, [pausado, fim]);

  useEffect(() => {
    if (fim) return;
    if (decorrido < CENAS[cena].duracao) return;
    if (cena >= CENAS.length - 1) {
      setFim(true);
      return;
    }
    setCena((indice) => indice + 1);
    setDecorrido(0);
  }, [decorrido, cena, fim]);

  function recomecar() {
    setCena(0);
    setDecorrido(0);
    setFim(false);
    setPausado(false);
  }

  function proxima() {
    if (ultima) {
      setFim(true);
      return;
    }
    setCena((indice) => indice + 1);
    setDecorrido(0);
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#04171b] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-[#12B5C9]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 size-[420px] rounded-full bg-[#2FE3DE]/10 blur-[100px]"
      />

      <header className="relative z-10 flex items-center justify-between px-4 py-3 sm:px-8">
        <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">
          <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-[#2FE3DE] to-[#12B5C9] text-[#04171b]">
            <ArrowUpRight size={16} strokeWidth={2.6} aria-hidden="true" />
          </span>
          Rampy · propaganda
        </span>
        <button
          type="button"
          onClick={() => navigate("/gestor")}
          aria-label="Fechar propaganda"
          className="grid size-10 place-items-center rounded-pill border border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </header>

      <main className="relative z-10 flex flex-1 items-center overflow-y-auto px-4 py-4 sm:px-8">
        <section
          key={atual.id}
          className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_1fr] animate-in fade-in duration-700 motion-reduce:animate-none"
        >
          <div>
            <p className="inline-flex items-center gap-2 rounded-pill border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#8ff5ef] uppercase">
              <Sparkles size={12} aria-hidden="true" />
              {atual.olho}
            </p>
            <h1 className="mt-4 max-w-xl font-display text-3xl leading-tight font-bold sm:text-5xl">
              {atual.titulo}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              {atual.texto}
            </p>
            {ultima ? (
              <div className="mt-6 flex flex-col items-start gap-2">
                <Link
                  to="/gestor"
                  className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-[#2FE3DE] px-6 text-sm font-bold text-[#04171b] hover:brightness-95"
                >
                  Abrir o Rampy
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex min-h-11 items-center gap-2 rounded-pill px-2 text-xs font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline"
                >
                  <Play size={13} fill="currentColor" aria-hidden="true" />
                  Ver a demonstração de 50 s
                </Link>
              </div>
            ) : null}
          </div>

          <ArteCena tipo={atual.arte} />
        </section>
      </main>

      <footer className="relative z-10 px-4 pb-4 sm:px-8 sm:pb-6">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex gap-1.5">
            {CENAS.map((item, indice) => {
              const valor =
                indice < cena
                  ? 100
                  : indice === cena
                    ? Math.min(100, (decorrido / item.duracao) * 100)
                    : 0;
              return (
                <span
                  key={item.id}
                  className="h-1 flex-1 overflow-hidden rounded-pill bg-white/15"
                >
                  <span
                    className="block h-full rounded-pill bg-[#2FE3DE]"
                    style={{ width: `${valor}%` }}
                  />
                </span>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-xs text-white/50">
              Cena {cena + 1} de {CENAS.length}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={recomecar}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-white/15 px-3 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Recomeçar
              </button>
              <button
                type="button"
                onClick={() => setPausado((valor) => !valor)}
                disabled={fim}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-white/15 px-3 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pausado ? (
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Pause size={14} aria-hidden="true" />
                )}
                {pausado ? "Retomar" : "Pausar"}
              </button>
              <button
                type="button"
                onClick={proxima}
                disabled={fim}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Próxima
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ArteCena({ tipo }: { tipo: Arte }) {
  return (
    <div className="relative min-h-[240px] overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:min-h-[320px] sm:p-6">
      {tipo === "marca" ? <ArteMarca /> : null}
      {tipo === "pessoas" ? <ArtePessoas /> : null}
      {tipo === "trilha" ? <ArteTrilha /> : null}
      {tipo === "pratica" ? <ArtePratica /> : null}
      {tipo === "gestor" ? <ArteGestor /> : null}
      {tipo === "final" ? <ArteFinal /> : null}
    </div>
  );
}

function ArteMarca() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5">
      <span className="grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-[#2FE3DE] to-[#12B5C9] text-[#04171b] shadow-[0_0_60px_rgba(47,227,222,0.35)]">
        <ArrowUpRight size={44} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <p className="font-display text-4xl font-bold tracking-tight">Rampy</p>
      <div className="flex flex-wrap justify-center gap-2 text-[11px] font-semibold text-white/60">
        <span className="rounded-pill border border-white/15 px-3 py-1">trilhas</span>
        <span className="rounded-pill border border-white/15 px-3 py-1">aulas</span>
        <span className="rounded-pill border border-white/15 px-3 py-1">estrelas</span>
      </div>
    </div>
  );
}

const PESSOAS = [
  { iniciais: "LO", nome: "Lucas", objetivo: "Virar dev júnior", progresso: 64 },
  { iniciais: "AS", nome: "Ana", objetivo: "Liderar dados", progresso: 38 },
  { iniciais: "PL", nome: "Pedro", objetivo: "Entrar em QA", progresso: 82 },
];

function ArtePessoas() {
  return (
    <div className="grid gap-3">
      {PESSOAS.map((pessoa) => (
        <div
          key={pessoa.iniciais}
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#061f25]/80 p-3"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#2FE3DE]/15 text-[11px] font-bold text-[#8ff5ef]">
            {pessoa.iniciais}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-sm font-semibold">{pessoa.nome}</p>
              <span className="text-[11px] text-white/50">{pessoa.progresso}%</span>
            </div>
            <p className="truncate text-[11px] text-white/50">{pessoa.objetivo}</p>
            <div className="mt-2 h-1 overflow-hidden rounded-pill bg-white/10">
              <span
                className="block h-full rounded-pill bg-[#2FE3DE]"
                style={{ width: `${pessoa.progresso}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const HABILIDADES = [
  { nome: "Lógica de programação", valor: 100 },
  { nome: "Python na prática", valor: 72 },
  { nome: "Git e GitHub", valor: 40 },
  { nome: "Testes automáticos", valor: 0 },
];

function ArteTrilha() {
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3 rounded-xl border border-[#2FE3DE]/30 bg-[#2FE3DE]/10 p-3">
        <span className="grid size-9 place-items-center rounded-lg bg-[#2FE3DE] text-[#04171b]">
          <Star size={18} fill="currentColor" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] text-white/50">Objetivo</p>
          <p className="text-sm font-semibold">Dev júnior em 3 meses</p>
        </div>
      </div>
      {HABILIDADES.map((habilidade) => (
        <div
          key={habilidade.nome}
          className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#061f25]/80 px-3 py-2.5"
        >
          <Star
            size={14}
            className={
              habilidade.valor === 100 ? "text-[#2FE3DE]" : "text-white/25"
            }
            fill="currentColor"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 truncate text-xs text-white/80">
            {habilidade.nome}
          </span>
          <span className="w-16 text-right text-[10px] text-white/40">
            {habilidade.valor}%
          </span>
        </div>
      ))}
    </div>
  );
}

function ArtePratica() {
  return (
    <div>
      <div className="rounded-xl border border-white/10 bg-[#021014] p-4 font-mono text-[11px] leading-relaxed">
        <p className="mb-3 flex items-center gap-2 text-[10px] text-white/40">
          <Code2 size={12} aria-hidden="true" /> solucao.py
        </p>
        <p>
          <span className="text-[#c792ea]">def</span>{" "}
          <span className="text-[#82d8ff]">somar</span>(a, b):
        </p>
        <p className="pl-4 text-[#86efac]">return a + b</p>
        <p className="mt-3 text-white/30"># 4 testes automáticos</p>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#0e2f2a] px-3 py-2 text-xs font-semibold text-[#86efac]">
        <CheckCircle2 size={14} aria-hidden="true" />
        Todos os testes passaram
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-white/40">
        <Star size={12} fill="currentColor" aria-hidden="true" />
        Estrela acesa na trilha
      </div>
    </div>
  );
}

const BARRAS = [42, 58, 51, 74, 68, 86, 79];

function ArteGestor() {
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-[#061f25]/80 p-3">
          <p className="text-[10px] text-white/50">Progresso médio</p>
          <p className="font-display text-2xl font-bold text-[#8ff5ef]">74%</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#061f25]/80 p-3">
          <p className="text-[10px] text-white/50">Aulas concluídas</p>
          <p className="font-display text-2xl font-bold text-[#8ff5ef]">241</p>
        </div>
      </div>
      <div className="rounded-xl border border-white/10 bg-[#061f25]/80 p-3">
        <p className="mb-3 flex items-center gap-2 text-[10px] text-white/50">
          <TrendingUp size={12} aria-hidden="true" /> Evolução da equipe
        </p>
        <div className="flex h-24 items-end gap-1.5">
          {BARRAS.map((altura, indice) => (
            <span
              key={indice}
              className="flex-1 rounded-t bg-gradient-to-t from-[#12B5C9] to-[#2FE3DE]"
              style={{ height: `${altura}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ArteFinal() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5">
      <p className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
        Rampy
      </p>
      <p className="text-center text-sm text-white/60">
        Trilhas que fazem sentido para quem aprende.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <span className="rounded-pill border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold">
          <b className="text-[#8ff5ef]">12</b> trilhas
        </span>
        <span className="rounded-pill border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold">
          <b className="text-[#8ff5ef]">240</b> aulas
        </span>
        <span className="rounded-pill border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold">
          <b className="text-[#8ff5ef]">98%</b> satisfação
        </span>
      </div>
    </div>
  );
}
