import { useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Play,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAcessibilidade } from "@/dados/acessibilidade";
import {
  definirAulaConcluida,
  registrarAulaAberta,
  useProgresso,
} from "@/dados/progresso";
import { formatarTempo } from "@/dados/transcricao";
import type { Aula, Trilha } from "@/dados/trilhas";
import { AvaliacaoAulaView } from "./avaliacao-aula";
import { LeitorVoz } from "./leitor-voz";
import { MaterialRico } from "./material-rico";
import { QuadrosAula } from "./quadros-aula";
import { VideoAulaPlayer } from "./video-aula";

/** Aula aberta pelo funcionário, com material, gravação e avaliação. */
export function AulaFuncionario({
  trilha,
  aula,
  aberto,
  onOpenChange,
  onSelecionarAula,
}: {
  trilha: Trilha | null;
  aula: Aula | null;
  aberto: boolean;
  onOpenChange: (aberto: boolean) => void;
  onSelecionarAula: (aula: Aula) => void;
}) {
  const progresso = useProgresso();
  const preferencias = useAcessibilidade();

  useEffect(() => {
    if (aberto && trilha && aula) registrarAulaAberta(trilha.id, aula.id);
  }, [aberto, trilha, aula]);

  if (!trilha || !aula) {
    return (
      <Sheet open={aberto} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full border-border bg-surface" />
      </Sheet>
    );
  }

  const indice = trilha.aulas.findIndex((item) => item.id === aula.id);
  const anterior = indice > 0 ? trilha.aulas[indice - 1] : null;
  const proxima =
    indice >= 0 && indice < trilha.aulas.length - 1
      ? trilha.aulas[indice + 1]
      : null;
  const concluida = progresso.concluidas.includes(aula.id);
  const totalConcluidas = trilha.aulas.filter((item) =>
    progresso.concluidas.includes(item.id),
  ).length;
  const todasConcluidas =
    trilha.aulas.length > 0 && totalConcluidas === trilha.aulas.length;

  function concluirEAvancar() {
    if (!aula) return;
    definirAulaConcluida(aula.id, true);
    if (proxima) onSelecionarAula(proxima);
  }

  return (
    <Sheet open={aberto} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-none border-border bg-surface p-0 sm:max-w-3xl"
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-divider px-5 py-4 sm:px-8">
            <p className="text-xs font-medium text-text-dim">
              {trilha.nome} · aula {indice + 1} de {trilha.aulas.length}
            </p>
            <SheetTitle className="mt-1 font-display text-xl font-semibold text-text">
              {aula.titulo.trim() || `Aula ${indice + 1}`}
            </SheetTitle>
            {concluida ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-pill bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-fg">
                <CheckCircle2 size={13} aria-hidden="true" />
                Aula concluída
              </p>
            ) : null}
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-8">
            <label className="grid gap-1.5 text-xs font-medium text-text">
              Ir para outra aula
              <select
                value={aula.id}
                onChange={(evento) => {
                  const escolhida = trilha.aulas.find(
                    (item) => item.id === evento.target.value,
                  );
                  if (escolhida) onSelecionarAula(escolhida);
                }}
                className="min-h-11 w-full rounded-md border border-input bg-surface px-3 text-sm text-text"
              >
                {trilha.aulas.map((item, posicao) => (
                  <option key={item.id} value={item.id}>
                    {posicao + 1}. {item.titulo.trim() || `Aula ${posicao + 1}`}
                    {progresso.concluidas.includes(item.id) ? " · concluída" : ""}
                  </option>
                ))}
              </select>
            </label>

            {aula.video?.url.trim() ? (
              <section className="space-y-3">
                <TituloBloco icone={Play} texto="Vídeo da aula" />
                <VideoAulaPlayer video={aula.video} />
                <p className="text-xs text-text-dim">
                  Se o vídeo tiver legendas, ative o CC no player. A transcrição e
                  o material abaixo também atendem quem não ouve.
                </p>
              </section>
            ) : null}

            {aula.material?.conteudo.trim() ? (
              <section className="space-y-3">
                <TituloBloco icone={FileText} texto="Material de leitura" />
                <MaterialRico conteudo={aula.material.conteudo} />
                <QuadrosAula quadros={aula.material.quadros} />
                {aula.material.transcricao?.trim() ? (
                  <details
                    open={preferencias.sempreTranscricao}
                    className="rounded-card border border-border bg-surface-raised p-3"
                  >
                    <summary className="cursor-pointer text-sm font-semibold text-text">
                      Transcrição da explicação
                      {aula.material.duracaoSegundos
                        ? ` · ${formatarTempo(aula.material.duracaoSegundos)}`
                        : ""}
                    </summary>
                    <div className="mt-3 space-y-3">
                      <LeitorVoz
                        texto={aula.material.transcricao}
                        rotulo="Ouvir transcrição"
                      />
                      <p className="whitespace-pre-line text-sm leading-relaxed text-text-dim">
                        {aula.material.transcricao}
                      </p>
                    </div>
                  </details>
                ) : null}
              </section>
            ) : null}

            {aula.avaliacao?.enunciado.trim() ? (
              <section className="space-y-3">
                <TituloBloco icone={ClipboardCheck} texto="Avaliação" />
                <AvaliacaoAulaView
                  avaliacao={aula.avaliacao}
                  modo="funcionario"
                  aulaId={aula.id}
                  respostaInicial={progresso.respostas[aula.id] ?? ""}
                  codigoSalvo={progresso.codigos[aula.id] ?? ""}
                />
              </section>
            ) : null}

            <p className="rounded-card border border-border bg-surface-raised p-3 text-xs leading-relaxed text-text-dim">
              {totalConcluidas} de {trilha.aulas.length} aulas concluídas nesta
              trilha. Seu progresso fica salvo neste navegador.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-divider px-5 py-4 sm:px-8">
            <button
              type="button"
              onClick={() => anterior && onSelecionarAula(anterior)}
              disabled={!anterior}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Anterior
            </button>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              {!concluida ? (
                <button
                  type="button"
                  onClick={concluirEAvancar}
                  className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg"
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {proxima ? "Concluir e avançar" : "Concluir aula"}
                </button>
              ) : todasConcluidas ? (
                <span className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-success-soft px-4 text-sm font-semibold text-success-fg">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Trilha concluída
                </span>
              ) : null}

              {proxima ? (
                <button
                  type="button"
                  onClick={() => onSelecionarAula(proxima)}
                  className={
                    concluida
                      ? "inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg"
                      : "inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised"
                  }
                >
                  Próxima
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TituloBloco({
  icone: Icone,
  texto,
}: {
  icone: LucideIcon;
  texto: string;
}) {
  return (
    <h2 className="flex items-center gap-2 font-display text-base font-semibold text-text">
      <Icone size={18} className="text-primary" aria-hidden="true" />
      {texto}
    </h2>
  );
}
