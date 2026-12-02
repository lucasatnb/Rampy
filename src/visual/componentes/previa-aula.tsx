import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileText,
  Loader2,
  Play,
  RotateCcw,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAcessibilidade } from "@/dados/acessibilidade";
import { LeitorVoz } from "@/components/componentes/leitor-voz";
import { MaterialRico } from "@/components/componentes/material-rico";
import { QuadrosAula } from "@/components/componentes/quadros-aula";
import { VideoAulaPlayer } from "@/components/componentes/video-aula";
import { formatarTempo } from "@/dados/transcricao";
import { rodarTestesPython, type ResultadoTestes } from "@/visual/executar-pytest";
import type { AvaliacaoCodigo, Aula, Trilha } from "@/dados/trilhas";
import { cn } from "@/lib/utils";

export function PreviaAula({
  trilha,
  aula,
  aberto,
  onOpenChange,
}: {
  trilha: Trilha;
  aula: Aula | null;
  aberto: boolean;
  onOpenChange: (aberto: boolean) => void;
}) {
  const preferencias = useAcessibilidade();

  return (
    <Sheet open={aberto} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-none border-border bg-surface p-0 sm:max-w-3xl"
      >
        {aula ? (
          <div className="flex h-full flex-col">
            <div className="border-b border-divider px-5 py-4 sm:px-8">
              <p className="text-xs font-medium text-text-dim">
                Prévia do funcionário · {trilha.nome}
              </p>
              <SheetTitle className="mt-1 font-display text-xl font-semibold text-text">
                {aula.titulo.trim() || "Aula sem título"}
              </SheetTitle>
            </div>
            <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-8">
              {aula.video?.url.trim() ? (
                <section className="space-y-3">
                  <TituloBloco icone={Play} texto="Vídeo da aula" />
                  <VideoAulaPlayer video={aula.video} />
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
                  <PreviaAvaliacao avaliacao={aula.avaliacao} />
                </section>
              ) : null}

              <p className="border-t border-divider pt-4 text-xs text-text-dim">
                Esta é a prévia. Na tela do funcionário, a aula aparece em “Minhas
                Trilhas” com o progresso salvo.
              </p>
            </div>
          </div>
        ) : null}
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

function PreviaAvaliacao({ avaliacao }: { avaliacao: NonNullable<Aula["avaliacao"]> }) {
  const codigo = avaliacao.tipo === "codigo" ? avaliacao : null;
  const corretor =
    avaliacao.tipo === "codigo"
      ? "Correção automática"
      : avaliacao.correcao === "humano"
        ? "Correção humana"
        : "Correção por IA";

  return (
    <div className="rounded-card border border-border bg-surface-raised p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[11px] font-semibold",
            codigo
              ? "bg-primary-soft text-primary-on-soft"
              : "bg-warning-soft text-warning-fg",
          )}
        >
          {codigo ? <Code2 size={12} aria-hidden="true" /> : <ClipboardCheck size={12} aria-hidden="true" />}
          {codigo ? "Código · pytest" : "Tarefa aberta"}
        </span>
        <span className="rounded-pill border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-dim">
          {corretor}
        </span>
        <span className="ml-auto text-xs font-semibold tabular-nums text-text">
          Vale {avaliacao.notaMaxima} pontos
        </span>
      </div>

      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-text">
        {avaliacao.enunciado}
      </p>

      {avaliacao.criterios.trim() ? (
        <div className="mt-4 rounded-md border border-border bg-surface p-3">
          <p className="text-xs font-semibold text-text">Critérios</p>
          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-text-dim">
            {avaliacao.criterios}
          </p>
        </div>
      ) : null}

      {codigo ? (
        <ExecucaoCodigo avaliacao={codigo} />
      ) : (
        <div className="mt-4 grid gap-2">
          <label
            htmlFor="resposta-previa"
            className="text-xs font-medium text-text"
          >
            Resposta do funcionário
          </label>
          <textarea
            id="resposta-previa"
            rows={5}
            className="w-full resize-y rounded-md border border-dashed border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-dim"
            placeholder="O funcionário escreve a resposta aqui."
          />
          <p className="text-xs text-text-dim">
            O envio e a correção ficam na tela do funcionário (próxima etapa).
          </p>
        </div>
      )}
    </div>
  );
}

function ExecucaoCodigo({ avaliacao }: { avaliacao: AvaliacaoCodigo }) {
  const [codigo, setCodigo] = useState(avaliacao.codigoInicial);
  const [rodando, setRodando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoTestes | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setCodigo(avaliacao.codigoInicial);
    setResultado(null);
    setErro("");
  }, [avaliacao.codigoInicial]);

  async function executar() {
    setRodando(true);
    setErro("");
    setResultado(null);
    try {
      const saida = await rodarTestesPython(codigo, avaliacao.testes);
      setResultado(saida);
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível rodar os testes agora.",
      );
    } finally {
      setRodando(false);
    }
  }

  return (
    <div className="mt-4 grid gap-3">
      <div className="grid gap-2">
        <label htmlFor="codigo-previa" className="text-xs font-medium text-text">
          Código do funcionário (<code className="font-mono">solucao.py</code>)
        </label>
        <textarea
          id="codigo-previa"
          rows={9}
          spellCheck={false}
          value={codigo}
          onChange={(evento) => setCodigo(evento.target.value)}
          className="w-full resize-y rounded-md border border-input bg-surface p-3 font-mono text-[13px] leading-relaxed text-text"
        />
      </div>

      <details className="rounded-md border border-border bg-surface p-3">
        <summary className="cursor-pointer text-xs font-semibold text-text">
          Ver os testes (pytest)
        </summary>
        <pre className="mt-3 overflow-x-auto font-mono text-[12px] leading-relaxed text-text-dim">
          <code>{avaliacao.testes}</code>
        </pre>
      </details>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={executar}
          disabled={rodando || !codigo.trim()}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg disabled:cursor-not-allowed disabled:opacity-60"
        >
          {rodando ? (
            <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <Play size={16} fill="currentColor" aria-hidden="true" />
          )}
          {rodando ? "Rodando testes…" : "Rodar testes"}
        </button>
        <button
          type="button"
          onClick={() => {
            setCodigo(avaliacao.codigoInicial);
            setResultado(null);
            setErro("");
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface"
        >
          <RotateCcw size={16} aria-hidden="true" /> Restaurar código
        </button>
      </div>

      <p className="text-xs text-text-dim">
        A primeira execução baixa o Python e o pytest no navegador e pode levar até
        um minuto. Os testes rodam isolados, sem servidor.
      </p>

      {erro ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md bg-error-soft px-3 py-2 text-xs text-error-fg"
        >
          <XCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          {erro}
        </p>
      ) : null}

      {resultado ? (
        <div className="grid gap-2">
          <p
            role="status"
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold",
              resultado.sucesso
                ? "bg-success-soft text-success-fg"
                : "bg-error-soft text-error-fg",
            )}
          >
            {resultado.sucesso ? (
              <CheckCircle2 size={14} aria-hidden="true" />
            ) : (
              <XCircle size={14} aria-hidden="true" />
            )}
            {resultado.sucesso
              ? "Todos os testes passaram."
              : "Alguns testes falharam."}
          </p>
          <pre className="max-h-64 overflow-auto rounded-md border border-border bg-surface p-3 font-mono text-[12px] leading-relaxed text-text-dim">
            <code>{resultado.saida}</code>
          </pre>
        </div>
      ) : null}
    </div>
  );
}
