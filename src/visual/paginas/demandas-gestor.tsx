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
  criarDemanda,
  formatarPrazo,
  julgarDemanda,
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
  const [julgamento, setJulgamento] = useState<{
    demanda: Demanda;
    aprovar: boolean;
  } | null>(null);
  const [nota, setNota] = useState("");
  const [textoJulgamento, setTextoJulgamento] = useState("");
  const [form, setForm] = useState({ titulo: "", descricao: "", prazo: "" });

  const contagem = (status: StatusDemanda) =>
    demandas.filter((d) => d.status === status).length;

  function enviar(event: FormEvent) {
    event.preventDefault();
    if (!form.titulo.trim() || !form.prazo) return;
    criarDemanda({
      titulo: form.titulo.trim(),
      descricao: form.descricao.trim(),
      prazo: form.prazo,
    });
    setForm({ titulo: "", descricao: "", prazo: "" });
    setNovaAberta(false);
  }

  function abrirJulgamento(demanda: Demanda, aprovar: boolean) {
    setDetalhe(null);
    setTextoJulgamento(demanda.julgamento ?? "");
    setJulgamento({ demanda, aprovar });
  }

  function salvarJulgamento(event: FormEvent) {
    event.preventDefault();
    if (!julgamento || !textoJulgamento.trim()) return;
    julgarDemanda(julgamento.demanda.id, textoJulgamento, julgamento.aprovar);
    setJulgamento(null);
    setTextoJulgamento("");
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

  const recusas = (demanda: Demanda) => demanda.recusas ?? [];

  return (
    <PaginaInterna
      perfil="gestor"
      titulo="Demandas"
      subtitulo="Publique demandas, acompanhe quem pegou e julgue o desempenho de cada entrega."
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
          { rotulo: "Disponíveis", valor: String(contagem("Disponível")), icone: ClipboardList },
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
        demandas={demandas}
        mostrarColaborador
        mostrarRecusas
        destinos={destinos}
        rotuloDestino={(destino) => (destino === "Aprovada" ? "Aprovar" : "Pedir revisão")}
        onMover={(demanda, destino) => {
          if (destino === "Aprovada") abrirJulgamento(demanda, true);
          if (destino === "Em revisão") {
            setNota("");
            setRevisao(demanda);
          }
        }}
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
              <p className="mt-2 text-sm text-text-dim">
                A demanda fica disponível para quem estiver em treinamento escolher.
              </p>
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
                  placeholder="O que precisa ser entregue?"
                />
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
                <Send size={17} aria-hidden="true" /> Publicar demanda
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
                    <dd className="font-medium text-text">
                      {detalhe.destinatario || "Ainda sem voluntário"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-text-dim">Prazo</dt>
                    <dd className="font-medium text-text">{formatarPrazo(detalhe.prazo)}</dd>
                  </div>
                </dl>

                {recusas(detalhe).length ? (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-text">
                      Não quiseram pegar
                    </p>
                    <p className="rounded-card bg-warning-soft p-4 text-warning-fg">
                      {recusas(detalhe).join(", ")}
                    </p>
                  </div>
                ) : null}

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
                    Ainda não houve entrega. Quem estiver em treinamento pode pegar esta
                    demanda na vitrine.
                  </p>
                )}

                {detalhe.nota ? (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-text">
                      Ajustes pedidos
                    </p>
                    <p className="rounded-card border border-error/30 bg-error-soft p-4 text-error-fg">
                      {detalhe.nota}
                    </p>
                  </div>
                ) : null}

                {detalhe.julgamento ? (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-text">
                      Julgamento do gestor
                    </p>
                    <p className="rounded-card border border-success/30 bg-success-soft p-4 text-success-fg">
                      {detalhe.julgamento}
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
                    onClick={() => abrirJulgamento(detalhe, true)}
                    className="min-h-11 flex-1 rounded-pill bg-primary px-4 text-sm font-semibold text-primary-fg"
                  >
                    Aprovar e julgar
                  </button>
                </div>
              ) : detalhe.status === "Aprovada" ? (
                <div className="border-t border-divider p-6">
                  <button
                    type="button"
                    onClick={() => abrirJulgamento(detalhe, false)}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-pill bg-primary-soft px-4 text-sm font-semibold text-primary-on-soft"
                  >
                    {detalhe.julgamento ? "Editar julgamento" : "Registrar julgamento"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet
        open={revisao !== null}
        onOpenChange={(aberto) => !aberto && setRevisao(null)}
      >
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
                  Ajustes para o colaborador (opcional)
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

      <Sheet
        open={julgamento !== null}
        onOpenChange={(aberto) => !aberto && setJulgamento(null)}
      >
        <SheetContent
          side="right"
          className="w-full max-w-[440px] rounded-l-[24px] border-border bg-surface p-0"
        >
          <form onSubmit={salvarJulgamento} className="flex h-full flex-col">
            <div className="border-b border-divider p-6">
              <SheetTitle className="font-display text-lg font-semibold text-text">
                {julgamento?.aprovar ? "Aprovar e julgar" : "Julgamento do gestor"}
              </SheetTitle>
              {julgamento ? (
                <p className="mt-2 text-sm text-text-dim">{julgamento.demanda.titulo}</p>
              ) : null}
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Como foi o desempenho?</span>
                <textarea
                  required
                  className={area}
                  rows={7}
                  value={textoJulgamento}
                  onChange={(e) => setTextoJulgamento(e.target.value)}
                  placeholder="Escreva o que você observou: pontos fortes, o que melhorar e o que esperar da próxima entrega."
                />
              </label>
              <p className="mt-2 text-xs text-text-dim">
                Este texto é escrito só pelo gestor. Não há nota ou cálculo automático.
              </p>
            </div>
            <div className="flex gap-3 border-t border-divider p-6">
              <button
                type="button"
                onClick={() => setJulgamento(null)}
                className="min-h-11 flex-1 rounded-pill border border-border text-sm font-semibold text-text"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-11 flex-1 rounded-pill bg-primary px-4 text-sm font-semibold text-primary-fg"
              >
                {julgamento?.aprovar ? "Aprovar" : "Salvar"}
              </button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </PaginaInterna>
  );
}
