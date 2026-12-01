import { useState, type FormEvent, type ReactNode } from "react";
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
  pegarDemanda,
  recusarDemanda,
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
  const recusadas = demandas.filter(
    (d) => d.status === "Disponível" && (d.recusas ?? []).includes(COLABORADOR),
  );
  const disponiveis = demandas.filter(
    (d) =>
      d.status === "Disponível" && !(d.recusas ?? []).includes(COLABORADOR),
  );
  const minhas = demandas.filter((d) => d.destinatario === COLABORADOR);
  const visiveis = [...disponiveis, ...minhas].filter(
    (d, indice, lista) => lista.findIndex((item) => item.id === d.id) === indice,
  );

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
    if (demanda.status === "Disponível") return ["Pendente"];
    if (demanda.status === "Pendente" || demanda.status === "Em revisão") {
      return ["Entregue"];
    }
    return [];
  }

  function mover(demanda: Demanda, destino: StatusDemanda) {
    if (destino === "Pendente") {
      pegarDemanda(demanda.id, COLABORADOR);
      setDetalhe(null);
      return;
    }
    if (destino === "Entregue") abrirEntrega(demanda);
  }

  function acoes(demanda: Demanda): ReactNode {
    if (demanda.status !== "Disponível") return null;
    return (
      <>
        <button
          type="button"
          onClick={() => mover(demanda, "Pendente")}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-pill bg-primary-soft px-3 text-xs font-semibold text-primary-on-soft"
        >
          <CheckCircle2 size={14} aria-hidden="true" /> Pegar
        </button>
        <button
          type="button"
          onClick={() => recusarDemanda(demanda.id, COLABORADOR)}
          className="inline-flex min-h-11 items-center rounded-pill px-3 text-xs font-semibold text-text-dim hover:bg-surface"
        >
          Não quero
        </button>
      </>
    );
  }

  return (
    <PaginaInterna
      perfil="funcionario"
      titulo="Minhas Demandas"
      subtitulo="Escolha uma demanda disponível, aceite o desafio e envie sua entrega."
    >
      <LinhaKpis
        itens={[
          {
            rotulo: "Disponíveis para você",
            valor: String(disponiveis.length),
            icone: ClipboardList,
          },
          {
            rotulo: "Em andamento",
            valor: String(contagem("Pendente") + contagem("Entregue")),
            icone: Send,
          },
          { rotulo: "Em revisão", valor: String(contagem("Em revisão")), icone: RotateCcw },
          { rotulo: "Aprovadas", valor: String(contagem("Aprovada")), icone: CheckCircle2 },
        ]}
      />

      <QuadroDemandas
        demandas={visiveis}
        destinos={destinos}
        rotuloDestino={(destino) =>
          destino === "Pendente" ? "Pegar demanda" : "Enviar entrega"
        }
        acoes={acoes}
        onMover={mover}
        onAbrir={setDetalhe}
      />

      {recusadas.length ? (
        <details className="mt-4 rounded-card border border-border bg-surface-raised p-4">
          <summary className="cursor-pointer text-sm font-semibold text-text">
            Demandas que você não quis pegar ({recusadas.length})
          </summary>
          <ul className="mt-4 grid gap-3">
            {recusadas.map((demanda) => (
              <li
                key={demanda.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text">{demanda.titulo}</p>
                  <p className="text-xs text-text-dim">
                    Prazo: {formatarPrazo(demanda.prazo)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => mover(demanda, "Pendente")}
                  className="inline-flex min-h-11 items-center rounded-pill bg-primary-soft px-4 text-xs font-semibold text-primary-on-soft"
                >
                  Pegar mesmo assim
                </button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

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
                    <strong className="mb-1 block font-semibold">Ajustes do gestor</strong>
                    {detalhe.nota}
                  </div>
                ) : null}

                {detalhe.julgamento ? (
                  <div className="rounded-card border border-success/30 bg-success-soft p-4 text-success-fg">
                    <strong className="mb-1 block font-semibold">
                      Julgamento do gestor
                    </strong>
                    {detalhe.julgamento}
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
                ) : detalhe.status !== "Disponível" ? (
                  <p className="text-text-dim">Você ainda não enviou esta entrega.</p>
                ) : null}
              </div>
              {destinos(detalhe).length ? (
                <div className="border-t border-divider p-6">
                  <button
                    type="button"
                    onClick={() => mover(detalhe, destinos(detalhe)[0])}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 text-sm font-semibold text-primary-fg"
                  >
                    {detalhe.status === "Disponível" ? (
                      <>
                        <CheckCircle2 size={17} aria-hidden="true" /> Pegar demanda
                      </>
                    ) : (
                      <>
                        <Send size={17} aria-hidden="true" />
                        {detalhe.status === "Em revisão" ? "Reenviar entrega" : "Enviar entrega"}
                      </>
                    )}
                  </button>
                  {detalhe.status === "Disponível" ? (
                    <button
                      type="button"
                      onClick={() => {
                        recusarDemanda(detalhe.id, COLABORADOR);
                        setDetalhe(null);
                      }}
                      className="mt-3 min-h-11 w-full rounded-pill border border-border text-sm font-semibold text-text-dim"
                    >
                      Não quero pegar
                    </button>
                  ) : null}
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
