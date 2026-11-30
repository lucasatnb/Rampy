import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Plus,
  RotateCcw,
  Send,
} from "lucide-react";
import { area, campo } from "@/components/campo";
import {
  avaliarDemanda,
  colaboradoresDemandas,
  criarDemanda,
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

export function DemandasGestor() {
  const demandas = useDemandas();
  const [novaAberta, setNovaAberta] = useState(false);
  const [detalhe, setDetalhe] = useState<Demanda | null>(null);
  const [revisao, setRevisao] = useState<Demanda | null>(null);
  const [nota, setNota] = useState("");
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    destinatario: colaboradoresDemandas[0],
    prazo: "",
  });

  const contagem = (status: StatusDemanda) =>
    demandas.filter((d) => d.status === status).length;

  function enviar(event: FormEvent) {
    event.preventDefault();
    if (!form.titulo.trim() || !form.prazo) return;
    criarDemanda({
      titulo: form.titulo.trim(),
      descricao: form.descricao.trim(),
      destinatario: form.destinatario,
      prazo: form.prazo,
    });
    setForm({
      titulo: "",
      descricao: "",
      destinatario: colaboradoresDemandas[0],
      prazo: "",
    });
    setNovaAberta(false);
  }

  function mover(demanda: Demanda, destino: StatusDemanda) {
    if (destino === "Aprovada") {
      avaliarDemanda(demanda.id, true);
      return;
    }
    if (destino === "Em revisão") {
      setNota("");
      setRevisao(demanda);
    }
  }

  function confirmarRevisao(event: FormEvent) {
    event.preventDefault();
    if (!revisao) return;
    avaliarDemanda(revisao.id, false, nota.trim() || undefined);
    setRevisao(null);
    setNota("");
  }

  function destinos(demanda: Demanda): StatusDemanda[] {
    return demanda.status === "Entregue" ? ["Aprovada", "Em revisão"] : [];
  }

  return (
    <PaginaInterna
      perfil="gestor"
      titulo="Demandas"
      subtitulo="Arraste os cartões para acompanhar cada demanda até a aprovação."
      acao={
        <button
          type="button"
          onClick={() => setNovaAberta(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg hover:brightness-95 motion-reduce:transition-none"
        >
          <Plus size={18} aria-hidden="true" /> Nova demanda
        </button>
      }
    >
      <LinhaKpis
        itens={[
          { rotulo: "Pendentes", valor: String(contagem("Pendente")), icone: ClipboardList },
          { rotulo: "Entregues", valor: String(contagem("Entregue")), icone: Send },
          { rotulo: "Aprovadas", valor: String(contagem("Aprovada")), icone: CheckCircle2 },
          { rotulo: "Em revisão", valor: String(contagem("Em revisão")), icone: RotateCcw },
        ]}
      />

      <QuadroDemandas
        demandas={demandas}
        mostrarColaborador
        destinos={destinos}
        rotuloDestino={(destino) => (destino === "Aprovada" ? "Aprovar" : "Pedir revisão")}
        onMover={mover}
        onAbrir={setDetalhe}
      />

      <Sheet open={novaAberta} onOpenChange={setNovaAberta}>
        <SheetContent
          side="right"
          className="w-full max-w-[440px] rounded-l-[24px] border-border bg-surface p-0"
        >
          <form onSubmit={enviar} className="flex h-full flex-col">
            <div className="border-b border-divider p-6">
              <SheetTitle className="font-display text-lg font-semibold text-text">
                Nova demanda
              </SheetTitle>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Título</span>
                <input
                  required
                  className={campo}
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Ex.: Revisar o guia de instalação"
                />
              </label>
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Descrição</span>
                <textarea
                  className={area}
                  rows={4}
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  placeholder="O que o colaborador precisa entregar?"
                />
              </label>
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Colaborador</span>
                <select
                  className={campo}
                  value={form.destinatario}
                  onChange={(e) => setForm({ ...form, destinatario: e.target.value })}
                >
                  {colaboradoresDemandas.map((nome) => (
                    <option key={nome} value={nome}>{nome}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Prazo</span>
                <input
                  type="date"
                  required
                  className={campo}
                  value={form.prazo}
                  onChange={(e) => setForm({ ...form, prazo: e.target.value })}
                />
              </label>
            </div>
            <div className="border-t border-divider p-6">
              <button
                type="submit"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 text-sm font-semibold text-primary-fg"
              >
                <Send size={17} aria-hidden="true" /> Enviar demanda
              </button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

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
                <div className="mt-3"><ChipEstado status={detalhe.status} /></div>
              </div>
              <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm">
                <p className="text-text-dim">{detalhe.descricao}</p>
                <dl className="grid grid-cols-2 gap-4 rounded-card bg-surface-raised p-4">
                  <div>
                    <dt className="text-xs text-text-dim">Colaborador</dt>
                    <dd className="font-medium text-text">{detalhe.destinatario}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-text-dim">Prazo</dt>
                    <dd className="font-medium text-text">{formatarPrazo(detalhe.prazo)}</dd>
                  </div>
                </dl>
                {detalhe.entrega ? (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-text">
                      Entrega do colaborador
                    </p>
                    <p className="rounded-card border border-border bg-surface-raised p-4 text-text-dim">
                      {detalhe.entrega}
                    </p>
                  </div>
                ) : (
                  <p className="text-text-dim">
                    Ainda não houve entrega. O colaborador verá esta demanda ao entrar.
                  </p>
                )}
                {detalhe.nota ? (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-text">
                      Nota da revisão
                    </p>
                    <p className="rounded-card border border-error/30 bg-error-soft p-4 text-error-fg">
                      {detalhe.nota}
                    </p>
                  </div>
                ) : null}
              </div>
              {detalhe.status === "Entregue" ? (
                <div className="flex gap-3 border-t border-divider p-6">
                  <button
                    type="button"
                    onClick={() => {
                      setNota("");
                      setRevisao(detalhe);
                      setDetalhe(null);
                    }}
                    className="min-h-11 flex-1 rounded-pill border border-border text-sm font-semibold text-text"
                  >
                    Pedir revisão
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      avaliarDemanda(detalhe.id, true);
                      setDetalhe(null);
                    }}
                    className="min-h-11 flex-1 rounded-pill bg-primary px-4 text-sm font-semibold text-primary-fg"
                  >
                    Aprovar
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet open={revisao !== null} onOpenChange={(aberto) => !aberto && setRevisao(null)}>
        <SheetContent
          side="right"
          className="w-full max-w-[440px] rounded-l-[24px] border-border bg-surface p-0"
        >
          <form onSubmit={confirmarRevisao} className="flex h-full flex-col">
            <div className="border-b border-divider p-6">
              <SheetTitle className="font-display text-lg font-semibold text-text">
                Pedir revisão
              </SheetTitle>
              {revisao ? (
                <p className="mt-2 text-sm text-text-dim">{revisao.titulo}</p>
              ) : null}
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">
                  Nota para o colaborador (opcional)
                </span>
                <textarea
                  className={area}
                  rows={5}
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  placeholder="O que precisa ser ajustado?"
                />
              </label>
            </div>
            <div className="flex gap-3 border-t border-divider p-6">
              <button
                type="button"
                onClick={() => setRevisao(null)}
                className="min-h-11 flex-1 rounded-pill border border-border text-sm font-semibold text-text"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-11 flex-1 rounded-pill bg-primary px-4 text-sm font-semibold text-primary-fg"
              >
                Pedir revisão
              </button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </PaginaInterna>
  );
}
