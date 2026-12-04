import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Pause, Play, RotateCcw, Settings2, X } from "lucide-react";
import {
  alternarPausa,
  encerrarDemo,
  recomecarDemo,
  registrarNavegador,
  useDemo,
} from "@/dados/demo";

/**
 * Camada da demonstração automática. Fica montada acima das rotas para
 * sobreviver à troca de telas e conduz o espectador pelas áreas reais.
 */
export function Demo50s() {
  const demo = useDemo();
  const navigate = useNavigate();

  useEffect(() => {
    registrarNavegador((rota) => navigate(rota));
    return () => registrarNavegador(null);
  }, [navigate]);

  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape" && demo.ativo) {
        encerrarDemo();
        navigate("/demo");
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [demo.ativo, navigate]);

  if (!demo.ativo) return null;

  function parar(destino: string) {
    encerrarDemo();
    navigate(destino);
  }

  if (demo.finalizado) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#04171b]/97 p-4 text-white backdrop-blur">
        <section className="mx-auto w-full max-w-md text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-[#2FE3DE] to-[#12B5C9] text-[#04171b]">
            <ArrowUpRight size={34} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <p className="mt-5 font-display text-3xl font-bold tracking-tight">
            Rampy
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Trilhas que fazem sentido para quem aprende. Demandas que chegam
            prontas para quem entrega.
          </p>
          <div className="mt-6 flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={recomecarDemo}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-white/15 px-5 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Assistir de novo
            </button>
            <button
              type="button"
              onClick={() => parar("/gestor")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-[#2FE3DE] px-6 text-sm font-bold text-[#04171b] hover:brightness-95"
            >
              Abrir o Rampy
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
          <Link
            to="/demo"
            onClick={() => encerrarDemo()}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white/50 underline-offset-4 hover:text-white hover:underline"
          >
            <Settings2 size={13} aria-hidden="true" />
            Editar o roteiro
          </Link>
        </section>
      </div>
    );
  }

  if (!demo.passo) return null;

  const total = demo.total || 1;
  const totalSegundos = Math.round(demo.duracaoTotal / 1000);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:px-4 sm:pb-4">
      <section
        aria-label="Demonstração automática"
        className="pointer-events-auto mx-auto w-full max-w-xl rounded-card border border-white/10 bg-[#04171b]/95 p-4 text-white shadow-[0_16px_48px_rgba(0,0,0,0.4)] backdrop-blur"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8ff5ef] uppercase">
              {demo.area} · {demo.indice + 1} de {total} · {totalSegundos}s
            </p>
            <p
              aria-live="polite"
              className="mt-1 font-display text-base leading-snug font-semibold"
            >
              {demo.passo.legenda}
            </p>
          </div>
          <button
            type="button"
            onClick={() => parar("/demo")}
            aria-label="Encerrar demonstração"
            className="grid size-9 shrink-0 place-items-center rounded-pill text-white/60 hover:bg-white/10 hover:text-white"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-white/15">
          <div
            className="h-full rounded-pill bg-[#2FE3DE] transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${((demo.indice + 1) / total) * 100}%` }}
          />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-white/45">
            <span
              className="size-1.5 animate-pulse rounded-full bg-[#2FE3DE]"
              aria-hidden="true"
            />
            Gravando a demonstração
          </span>
          <button
            type="button"
            onClick={alternarPausa}
            className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-white/15 px-3 text-xs font-semibold text-white/85 hover:bg-white/10 hover:text-white"
          >
            {demo.pausado ? (
              <Play size={14} fill="currentColor" aria-hidden="true" />
            ) : (
              <Pause size={14} aria-hidden="true" />
            )}
            {demo.pausado ? "Retomar" : "Pausar"}
          </button>
        </div>
      </section>
    </div>
  );
}
