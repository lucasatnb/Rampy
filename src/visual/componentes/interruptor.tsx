import { cn } from "@/lib/utils";

/** Interruptor acessível: role="switch", alvo de 44 px e foco visível. */
export function Interruptor({
  rotulo,
  descricao,
  ativo,
  onChange,
}: {
  rotulo: string;
  descricao: string;
  ativo: boolean;
  onChange: (ativo: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ativo}
      onClick={() => onChange(!ativo)}
      className={cn(
        "flex min-h-14 w-full items-start justify-between gap-4 rounded-card border p-4 text-left transition-colors motion-reduce:transition-none",
        ativo
          ? "border-primary bg-primary-soft"
          : "border-border bg-surface-raised hover:bg-surface",
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-text">{rotulo}</span>
        <span className="mt-1 block text-xs leading-relaxed text-text-dim">
          {descricao}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-pill border transition-colors motion-reduce:transition-none",
          ativo ? "border-primary bg-primary" : "border-border bg-track",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-5 rounded-full bg-surface shadow-sm transition-[left] motion-reduce:transition-none",
            ativo ? "left-[22px]" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
}
