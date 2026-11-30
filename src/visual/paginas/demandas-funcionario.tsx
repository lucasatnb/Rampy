import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Send,
} from "lucide-react";
import { area } from "@/components/campo";
import {
  entregarDemanda,
  formatarPrazo,
  useDemandas,
  type Demanda,
  type StatusDemanda,
} from "@/dados/demandas";
import { ChipEstado } from "@/components/componentes/chip-estado";
import { LinhaKpis } from "@/components/componentes/cartao-kpi";
import { PaginaInterna } from "@/components/componentes/pagina-interna";
import { QuadroDemandas } from "@/components/componentes/quadro-demandas";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const COLABORADOR = "Lucas Oliveira";

export function DemandasFuncionario() {
  const demandas = useDemandas();
  const minhas = demandas.filter((d) => d.destinatario === COLABORADOR);
  const [entrega, setEntrega] = useState<Demanda | null>(null);
  const [detalhe, setDetalhe] = useState<Demanda | null>(null);
  const [texto, setTexto] = useState("");

  const contagem = (status: StatusDemanda) =>
    minhas.filter((d) => d.status === status).length;

  function abrirEntrega(demanda: Demanda) {
    setDetalhe(null);
    setTexto(demanda.entrega ?? "");
    setEntrega(demanda);
  }

  function enviar(event: FormEvent) {
    event.preventDefault();
    if (!entrega || !texto.trim()) return;
    entregarDemanda(entrega.id, texto.trim());
    setEntrega(null);
    setTexto("");
  }

  function destinos(demanda: Demanda): StatusDemanda[] {
    return demanda.status === "Pendente" || demanda.status === "Em revisão"
      ? ["Entregue"]
      : [];
  }

  function mover(demanda: Demanda, destino: StatusDemanda) {
    if (destino === "Entregue") abrirEntrega(demanda);
  }

  return (
    <PaginaInterna
      perfil="funcionario"
      titulo="Minhas Demandas"
      subtitulo="Arraste um cartão para a coluna Entregue quando terminar a tarefa."
    >
      <LinhaKpis
        itens={[
          { rotulo: "Pendentes", valor: String(contagem("Pendente")), icone: ClipboardList },
          { rotulo: "Em revisão", valor: String(contagem("Em revisão")), icone: RotateCcw },
          { rotulo: "Entregues", valor: String(contagem("Entregue")), icone: Send },
          { rotulo: "Aprovadas", valor: String(contagem("Aprovada")), icone: CheckCircle2 },
        ]}
      />

      <QuadroDemandas
        demandas={minhas}
        destinos={destinos}
        rotuloDestino={() => "Enviar entrega"}
        onMover={mover}
        onAbrir={setDetalhe}
      />

      <Sheet open={detalhe !== null} onOpenChange={(aberto) => !aberto && setDetalhe(null)}>
        <SheetContent
          side="right"
          className="w-full max-w-[440px] rounded-l-[24px] border-border bg-surface p-0"
        >
          {detalhe ? (
            <div className="flex h-full flex-col">
              <div className="border-b border-divider p-6">
                <SheetTitle className="font-display text-lg font-semibold text-text">
                  {detalhe.titulo}
                </SheetTitle>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <ChipEstado status={detalhe.status} />
                  <span className="text-xs text-text-dim">
                    Prazo: {formatarPrazo(detalhe.prazo)}
                  </span>
                </div>
              </div>
              <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm">
                <p className="text-text-dim">{detalhe.descricao}</p>

                {detalhe.nota ? (
                  <div className="rounded-card border border-error/30 bg-error-soft p-4 text-error-fg">
                    <strong className="mb-1 block font-semibold">Nota do gestor</strong>
                    {detalhe.nota}
                  </div>
                ) : null}

                {detalhe.entrega ? (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-text">
                      Sua entrega
                    </p>
                    <p className="rounded-card bg-surface-raised p-4 text-text-dim">
                      {detalhe.entrega}
                    </p>
                  </div>
                ) : (
                  <p className="text-text-dim">
                    Você ainda não enviou esta entrega.
                  </p>
                )}
              </div>
              {destinos(detalhe).length > 0 ? (
                <div className="border-t border-divider p-6">
                  <button
                    type="button"
                    onClick={() => abrirEntrega(detalhe)}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 text-sm font-semibold text-primary-fg"
                  >
                    <Send size={17} aria-hidden="true" />
                    {detalhe.status === "Em revisão" ? "Reenviar entrega" : "Enviar entrega"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet open={entrega !== null} onOpenChange={(aberto) => !aberto && setEntrega(null)}>
        <SheetContent
          side="right"
          className="w-full max-w-[440px] rounded-l-[24px] border-border bg-surface p-0"
        >
          <form onSubmit={enviar} className="flex h-full flex-col">
            <div className="border-b border-divider p-6">
              <SheetTitle className="font-display text-lg font-semibold text-text">
                Enviar entrega
              </SheetTitle>
              {entrega ? (
                <p className="mt-2 text-sm text-text-dim">{entrega.titulo}</p>
              ) : null}
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {entrega ? (
                <p className="mb-5 rounded-card bg-surface-raised p-4 text-sm text-text-dim">
                  {entrega.descricao}
                </p>
              ) : null}
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Sua entrega</span>
                <textarea
                  required
                  className={area}
                  rows={7}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="Escreva o que você fez e envie o link do material, se houver."
                />
              </label>
            </div>
            <div className="border-t border-divider p-6">
              <button
                type="submit"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 text-sm font-semibold text-primary-fg"
              >
                <Send size={17} aria-hidden="true" /> Enviar entrega
              </button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </PaginaInterna>
  );
}
