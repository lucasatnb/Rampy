import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Loader2,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { salvarCodigo, salvarResposta } from "@/dados/progresso";
import { rodarTestesPython, type ResultadoTestes } from "@/visual/executar-pytest";
import type { AvaliacaoAula, AvaliacaoCodigo } from "@/dados/trilhas";
import { cn } from "@/lib/utils";

/**
 * Bloco de avaliação da aula. No modo "previa" é só leitura; no modo
 * "funcionario" os rascunhos de resposta e código ficam salvos no navegador.
 */
export function AvaliacaoAulaView({
  avaliacao,
  modo = "previa",
  aulaId,
  respostaInicial = "",
  codigoSalvo = "",
}: {
  avaliacao: AvaliacaoAula;
  modo?: "previa" | "funcionario";
  aulaId?: string;
  respostaInicial?: string;
  codigoSalvo?: string;
}) {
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
          {codigo ? (
            <Code2 size={12} aria-hidden="true" />
          ) : (
            <ClipboardCheck size={12} aria-hidden="true" />
          )}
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
        <ExecucaoCodigo
          avaliacao={codigo}
          modo={modo}
          aulaId={aulaId}
          codigoSalvo={codigoSalvo}
        />
      ) : (
        <RespostaTarefa
          modo={modo}
          aulaId={aulaId}
          respostaInicial={respostaInicial}
        />
      )}
    </div>
  );
}

function RespostaTarefa({
  modo,
  aulaId,
  respostaInicial,
}: {
  modo: "previa" | "funcionario";
  aulaId?: string;
  respostaInicial: string;
}) {
  const [resposta, setResposta] = useState(respostaInicial);
  const id = `resposta-${aulaId ?? "previa"}`;

  useEffect(() => {
    setResposta(respostaInicial);
  }, [aulaId, respostaInicial]);

  return (
    <div className="mt-4 grid gap-2">
      <label htmlFor={id} className="text-xs font-medium text-text">
        {modo === "funcionario" ? "Sua resposta" : "Resposta do funcionário"}
      </label>
      <textarea
        id={id}
        rows={5}
        value={resposta}
        readOnly={modo === "previa"}
        onChange={(evento) => setResposta(evento.target.value)}
        onBlur={() => {
          if (modo === "funcionario" && aulaId) salvarResposta(aulaId, resposta);
        }}
        className="w-full resize-y rounded-md border border-dashed border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-dim read-only:opacity-80"
        placeholder={
          modo === "funcionario"
            ? "Escreva sua resposta aqui. Ela fica salva neste navegador."
            : "O funcionário escreve a resposta aqui."
        }
      />
      <p className="text-xs text-text-dim">
        {modo === "funcionario"
          ? "O rascunho é salvo neste navegador quando você sai do campo. A correção é feita pelo gestor."
          : "O envio e a correção ficam na tela do funcionário (próxima etapa)."}
      </p>
    </div>
  );
}

function ExecucaoCodigo({
  avaliacao,
  modo,
  aulaId,
  codigoSalvo,
}: {
  avaliacao: AvaliacaoCodigo;
  modo: "previa" | "funcionario";
  aulaId?: string;
  codigoSalvo: string;
}) {
  const inicial = codigoSalvo || avaliacao.codigoInicial;
  const [codigo, setCodigo] = useState(inicial);
  const [rodando, setRodando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoTestes | null>(null);
  const [erro, setErro] = useState("");
  const id = `codigo-${aulaId ?? "previa"}`;

  useEffect(() => {
    setCodigo(codigoSalvo || avaliacao.codigoInicial);
    setResultado(null);
    setErro("");
  }, [aulaId, codigoSalvo, avaliacao.codigoInicial]);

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
        <label htmlFor={id} className="text-xs font-medium text-text">
          Código do funcionário (<code className="font-mono">solucao.py</code>)
        </label>
        <textarea
          id={id}
          rows={9}
          spellCheck={false}
          value={codigo}
          onChange={(evento) => setCodigo(evento.target.value)}
          onBlur={() => {
            if (modo === "funcionario" && aulaId) salvarCodigo(aulaId, codigo);
          }}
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
            <Loader2
              size={16}
              className="animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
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
            if (modo === "funcionario" && aulaId) {
              salvarCodigo(aulaId, avaliacao.codigoInicial);
            }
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
