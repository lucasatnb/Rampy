import { useState, type ReactNode } from "react";
import { ArrowRightLeft, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatarPrazo, type Demanda, type StatusDemanda } from "@/dados/demandas";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const cores: Record<StatusDemanda, string> = {
  Disponível: "bg-primary",
  Pendente: "bg-warning",
  Entregue: "bg-primary",
  "Em revisão": "bg-error",
  Aprovada: "bg-success",
};

const todas: StatusDemanda[] = [
  "Disponível",
  "Pendente",
  "Entregue",
  "Em revisão",
  "Aprovada",
];

export function QuadroDemandas({
  demandas,
  mostrarColaborador = false,
  mostrarRecusas = false,
  statuses = todas,
  acoes,
  destinos,
  rotuloDestino,
  onMover,
  onAbrir,
}: {
  demandas: Demanda[];
  mostrarColaborador?: boolean;
  mostrarRecusas?: boolean;
  statuses?: StatusDemanda[];
  acoes?: (demanda: Demanda) => ReactNode;
  destinos: (demanda: Demanda) => StatusDemanda[];
  rotuloDestino?: (destino: StatusDemanda, demanda: Demanda) => string;
  onMover: (demanda: Demanda, destino: StatusDemanda) => void;
  onAbrir: (demanda: Demanda) => void;
}) {
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [alvo, setAlvo] = useState<StatusDemanda | null>(null);

  function soltar(status: StatusDemanda) {
    const demanda = demandas.find((d) => d.id === arrastando);
    setAlvo(null);
    setArrastando(null);
    if (!demanda || demanda.status === status) return;
    if (!destinos(demanda).includes(status)) return;
    onMover(demanda, status);
  }

  return (
    <div
      className={cn(
        "flex snap-x gap-4 overflow-x-auto pb-2 lg:grid lg:overflow-visible lg:pb-0",
        statuses.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
      )}
    >
      {statuses.map((status) => {
        const cards = demandas.filter((demanda) => demanda.status === status);

        return (
          <section
            key={status}
            aria-label={`Coluna ${status}`}
            onDragOver={(event) => {
              if (!arrastando) return;
              const demanda = demandas.find((d) => d.id === arrastando);
              if (demanda && destinos(demanda).includes(status)) {
                event.preventDefault();
                setAlvo(status);
              }
            }}
            onDragLeave={() => setAlvo((atual) => (atual === status ? null : atual))}
            onDrop={(event) => {
              event.preventDefault();
              soltar(status);
            }}
            className={cn(
              "flex min-w-[280px] snap-start flex-col rounded-card border border-border bg-surface-raised p-3 transition-colors motion-reduce:transition-none lg:min-w-0",
              alvo === status && "border-primary bg-primary-soft",
            )}
          >
            <header className="mb-3 flex items-center justify-between gap-2 px-1">
              <span className="flex items-center gap-2 text-sm font-semibold text-text">
                <span className={cn("size-2.5 rounded-full", cores[status])} aria-hidden="true" />
                {status}
              </span>
              <span className="rounded-pill bg-surface px-2 py-0.5 text-xs font-semibold tabular-nums text-text-dim">
                {cards.length}
              </span>
            </header>

            <div className="flex flex-1 flex-col gap-3">
              {cards.length === 0 ? (
                <p className="rounded-card border border-dashed border-border px-3 py-6 text-center text-xs text-text-dim">
                  Nenhuma demanda
                </p>
              ) : (
                cards.map((demanda) => {
                  const opcoes = destinos(demanda);
                  const podeMover = opcoes.length > 0;

                  return (
                    <article
                      key={demanda.id}
                      draggable={podeMover}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", demanda.id);
                        event.dataTransfer.effectAllowed = "move";
                        setArrastando(demanda.id);
                      }}
                      onDragEnd={() => {
                        setArrastando(null);
                        setAlvo(null);
                      }}
                      className={cn(
                        "rounded-card border border-border bg-surface p-3",
                        podeMover && "cursor-grab active:cursor-grabbing",
                        arrastando === demanda.id && "opacity-50",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-text">
                          {demanda.titulo}
                        </h3>
                        {podeMover ? (
                          <GripVertical
                            size={16}
                            className="mt-0.5 shrink-0 text-text-faint"
                            aria-hidden="true"
                          />
                        ) : null}
                      </div>

                      <p className="mt-1 line-clamp-2 text-xs text-text-dim">
                        {demanda.descricao}
                      </p>

                      {mostrarColaborador ? (
                        <p className="mt-2 text-xs font-medium text-text">
                          {demanda.destinatario}
                        </p>
                      ) : null}

                      {mostrarRecusas && demanda.recusas?.length ? (
                        <p className="mt-2 rounded-md bg-warning-soft px-2 py-1 text-xs text-warning-fg">
                          Não quiseram: {demanda.recusas.join(", ")}
                        </p>
                      ) : null}

                      {demanda.nota ? (
                        <p className="mt-2 rounded-md bg-error-soft px-2 py-1 text-xs text-error-fg">
                          <strong className="font-semibold">Ajustes:</strong> {demanda.nota}
                        </p>
                      ) : null}

                      {demanda.julgamento ? (
                        <p className="mt-2 line-clamp-2 rounded-md bg-success-soft px-2 py-1 text-xs text-success-fg">
                          <strong className="font-semibold">Julgamento:</strong>{" "}
                          {demanda.julgamento}
                        </p>
                      ) : null}

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-xs text-text-dim">
                          {formatarPrazo(demanda.prazo)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onAbrir(demanda)}
                            className="min-h-11 rounded-pill px-3 text-xs font-semibold text-primary-on-soft hover:bg-primary-soft"
                          >
                            Ver
                          </button>
                          {podeMover ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`Mover ${demanda.titulo}`}
                                  className="grid min-h-11 min-w-11 place-items-center rounded-pill text-text-dim hover:bg-surface-raised"
                                >
                                  <ArrowRightLeft size={16} aria-hidden="true" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Mover para</DropdownMenuLabel>
                                {opcoes.map((destino) => (
                                  <DropdownMenuItem
                                    key={destino}
                                    onSelect={() => onMover(demanda, destino)}
                                  >
                                    {rotuloDestino?.(destino, demanda) ?? destino}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : null}
                        </div>
                      </div>

                      {acoes ? (
                        <div className="mt-2 flex flex-wrap gap-2 border-t border-divider pt-2">
                          {acoes(demanda)}
                        </div>
                      ) : null}
                    </article>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
