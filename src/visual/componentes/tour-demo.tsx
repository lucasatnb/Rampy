import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Play, Sparkles, X } from "lucide-react";
import {
  encerrarTour,
  iniciarTour,
  irParaPasso,
  passosTour,
  useTour,
} from "@/dados/tour";
import { useDemo } from "@/dados/demo";
import { BarraProgresso } from "./progresso";

/**
 * Modo demonstração: um botão discreto inicia um tour pelas telas reais.
 * A barra fixa mostra a parada atual, permite avançar/voltar e abre a propaganda.
 */
export function TourDemo() {
  const tour = useTour();
  const demo = useDemo();
  const navigate = useNavigate();

  useEffect(() => {
    if (!tour.ativo) return;
    window.scrollTo(0, 0);
  }, [tour.ativo, tour.passo?.id]);

  if (demo.ativo) return null;

  function abrir(indice: number) {
    irParaPasso(indice);
    navigate(passosTour[indice].rota);
  }

  if (!tour.ativo || !tour.passo) {
    return (
      <button
        type="button"
        onClick={() => {
          iniciarTour();
          navigate(passosTour[0].rota);
        }}
        aria-label="Iniciar demonstração guiada"
        className="fixed right-4 bottom-4 z-30 inline-flex min-h-11 items-center gap-2 rounded-pill border border-border bg-surface px-4 text-xs font-semibold text-text shadow-card hover:bg-surface-raised"
      >
        <Play size={14} fill="currentColor" aria-hidden="true" />
        Demonstração
      </button>
    );
  }

  const total = passosTour.length;
  const progresso = Math.round(((tour.indice + 1) / total) * 100);
  const ultimo = tour.indice === total - 1;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-4 sm:pb-4">
      <section
        aria-label="Tour de demonstração"
        className="mx-auto w-full max-w-xl rounded-card border border-border bg-surface/95 p-4 shadow-[0_16px_48px_rgba(0,0,0,0.28)] backdrop-blur"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-text-dim uppercase">
              {tour.passo.area} · {tour.indice + 1} de {total}
            </p>
            <p
              aria-live="polite"
              className="mt-1 font-display text-base font-semibold text-text"
            >
              {tour.passo.titulo}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-dim">
              {tour.passo.dica}
            </p>
          </div>
          <button
            type="button"
            onClick={encerrarTour}
            aria-label="Sair da demonstração"
            className="grid size-9 shrink-0 place-items-center rounded-pill text-text-dim hover:bg-surface-raised"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <BarraProgresso valor={progresso} className="mt-3" />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href="/propaganda"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill px-2 text-xs font-semibold text-primary hover:bg-primary-soft"
          >
            <Sparkles size={14} aria-hidden="true" />
            Propaganda
          </a>
          <a
            href="/demo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill px-2 text-xs font-semibold text-primary hover:bg-primary-soft"
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Demo 50 s
          </a>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => abrir(tour.indice - 1)}
              disabled={tour.indice === 0}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-border px-3 text-xs font-semibold text-text hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => (ultimo ? encerrarTour() : abrir(tour.indice + 1))}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-pill bg-primary px-4 text-xs font-semibold text-primary-fg"
            >
              {ultimo ? "Encerrar" : "Próxima"}
              {ultimo ? null : <ArrowRight size={14} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
