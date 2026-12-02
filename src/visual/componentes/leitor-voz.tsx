import { Headphones, Pause, Play, Square } from "lucide-react";
import { useLeitura } from "@/dados/leitura";

const VELOCIDADES = [0.8, 1, 1.2];

/**
 * Leitura em voz alta usando a voz do navegador. Recebe texto ou uma função
 * que devolve o texto na hora do clique (para “Ouvir esta página”).
 */
export function LeitorVoz({
  texto,
  rotulo = "Ouvir material",
}: {
  texto: string | (() => string);
  rotulo?: string;
}) {
  const leitura = useLeitura();

  if (!leitura.suportado) {
    return (
      <p className="text-xs text-text-dim">
        A leitura em voz alta não está disponível neste navegador. O conteúdo
        continua disponível em texto.
      </p>
    );
  }

  const obterTexto = () =>
    (typeof texto === "function" ? texto() : texto).trim();

  const lendo = leitura.estado === "lendo";
  const pausado = leitura.estado === "pausado";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {leitura.estado === "parado" ? (
        <button
          type="button"
          onClick={() => leitura.falar(obterTexto())}
          className="inline-flex min-h-10 items-center gap-2 rounded-pill border border-border bg-surface px-3 text-xs font-semibold text-text hover:bg-surface-raised"
        >
          <Headphones size={15} aria-hidden="true" />
          {rotulo}
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={lendo ? leitura.pausar : leitura.continuar}
            className="inline-flex min-h-10 items-center gap-2 rounded-pill bg-primary-soft px-3 text-xs font-semibold text-primary-on-soft"
          >
            {lendo ? (
              <Pause size={14} aria-hidden="true" />
            ) : (
              <Play size={14} aria-hidden="true" />
            )}
            {lendo ? "Pausar" : "Continuar"}
          </button>
          <button
            type="button"
            onClick={leitura.parar}
            className="inline-flex min-h-10 items-center gap-2 rounded-pill border border-border px-3 text-xs font-semibold text-text-dim hover:bg-surface-raised"
          >
            <Square size={13} aria-hidden="true" />
            Parar
          </button>
        </>
      )}

      <label className="inline-flex items-center gap-1.5 text-xs text-text-dim">
        <span className="sr-only">Velocidade da leitura</span>
        <select
          value={leitura.velocidade}
          onChange={(evento) =>
            leitura.definirVelocidade(Number(evento.target.value))
          }
          aria-label="Velocidade da leitura"
          className="min-h-10 rounded-md border border-input bg-surface px-2 text-xs font-semibold text-text"
        >
          {VELOCIDADES.map((valor) => (
            <option key={valor} value={valor}>
              {valor === 1 ? "1x" : `${valor}x`}
            </option>
          ))}
        </select>
      </label>

      <span aria-live="polite" className="text-xs text-text-dim">
        {lendo
          ? "Lendo em voz alta…"
          : pausado
            ? "Leitura pausada."
            : !leitura.temVozPt
              ? "Dica: instale uma voz em português no sistema para melhor pronúncia."
              : ""}
      </span>
    </div>
  );
}
