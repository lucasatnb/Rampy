import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  AudioLines,
  Check,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Sparkles,
  Trash2,
} from "lucide-react";
import { campo } from "@/components/campo";
import { Cartao } from "@/components/componentes/cartao";
import { cn } from "@/lib/utils";
import {
  definirModelo,
  definirPadrao,
  formatarAtualizacao,
  mascararChave,
  modelosDisponiveis,
  provedoresIA,
  removerChave,
  salvarChave,
  useChavesIA,
  verificarFormato,
  type PadraoIA,
} from "@/dados/chaves-ia";

const opcoesPadrao: { id: PadraoIA; nome: string }[] = [
  { id: "automatico", nome: "Automático" },
  { id: "nvidia", nome: "NVIDIA" },
  { id: "google", nome: "Google" },
];

export function ChavesIA() {
  const { chaves, padrao, modelo, atualizadoEm } = useChavesIA();
  const atualizado = formatarAtualizacao(atualizadoEm);
  const disponiveis = modelosDisponiveis(padrao, chaves);

  return (
    <Cartao titulo="Chaves de IA" icone={KeyRound}>
      <p className="text-sm text-text-dim">
        Conecte as contas de IA que a Rampy pode usar nos recursos de IA. As chaves ficam
        guardadas apenas neste navegador. A chave da Groq serve só para transcrever as
        gravações de aula; os modelos de texto continuam sendo NVIDIA ou Google.
      </p>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {provedoresIA.map((provedor) => (
          <CartaoProvedor
            key={provedor.id}
            provedor={provedor}
            chave={chaves[provedor.id]}
          />
        ))}
      </div>

      <fieldset className="mt-5 rounded-card border border-border bg-surface-raised p-4">
        <legend className="px-1 font-display text-sm font-semibold text-text">
          Provedor padrão
        </legend>
        <p className="text-xs text-text-dim">
          Qual conta a Rampy deve tentar primeiro. O automático usa a que estiver disponível.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {opcoesPadrao.map((opcao) => {
            const semChave = opcao.id !== "automatico" && !chaves[opcao.id];
            return (
              <button
                key={opcao.id}
                type="button"
                aria-pressed={padrao === opcao.id}
                disabled={semChave}
                title={semChave ? "Salve uma chave para escolher este provedor" : undefined}
                onClick={() => definirPadrao(opcao.id)}
                className={cn(
                  "min-h-11 rounded-pill border px-4 text-sm font-semibold transition-colors motion-reduce:transition-none",
                  padrao === opcao.id
                    ? "border-primary bg-primary-soft text-primary-on-soft"
                    : "border-border text-text hover:bg-surface",
                  semChave && "cursor-not-allowed opacity-50",
                )}
              >
                {opcao.nome}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-2 border-t border-divider pt-4">
          <label htmlFor="modelo-ia" className="text-sm font-medium text-text">
            Modelo de IA
          </label>
          <select
            id="modelo-ia"
            className={campo}
            value={modelo}
            disabled={disponiveis.length === 0}
            onChange={(event) => definirModelo(event.target.value)}
          >
            {disponiveis.length === 0 ? (
              <option value="">Salve uma chave primeiro</option>
            ) : null}
            {disponiveis.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nome}
                {padrao === "automatico"
                  ? ` · ${provedoresIA.find((p) => p.id === item.provedor)?.nome ?? ""}`
                  : ""}
              </option>
            ))}
          </select>
          <p className="text-xs text-text-dim">
            Usado para gerar materiais das aulas e corrigir tarefas com IA.
          </p>
        </div>
      </fieldset>

      <p className="mt-4 flex items-start gap-2 text-xs text-text-dim">
        <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          Não use em computador compartilhado: qualquer pessoa com acesso ao navegador pode
          ler a chave. Em produção, guarde as chaves no servidor em vez do navegador.
        </span>
      </p>
      {atualizado ? (
        <p className="mt-2 text-xs text-text-faint">Última atualização: {atualizado}</p>
      ) : null}
    </Cartao>
  );
}

function CartaoProvedor({
  provedor,
  chave,
}: {
  provedor: (typeof provedoresIA)[number];
  chave?: string;
}) {
  const [editando, setEditando] = useState(false);
  const [valor, setValor] = useState("");
  const [visivel, setVisivel] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [aviso, setAviso] = useState<"ok" | "formato" | null>(null);
  const Icone =
    provedor.uso === "audio" ? AudioLines : provedor.id === "nvidia" ? Cpu : Sparkles;
  const idCampo = `chave-${provedor.id}`;
  const configurada = Boolean(chave);

  function salvar(event: FormEvent) {
    event.preventDefault();
    const limpa = valor.trim();
    if (!limpa) return;
    salvarChave(provedor.id, limpa);
    setAviso(verificarFormato(provedor.id, limpa) ? "ok" : "formato");
    setValor("");
    setVisivel(false);
    setEditando(false);
    setConfirmando(false);
  }

  function remover() {
    removerChave(provedor.id);
    setAviso(null);
    setEditando(false);
    setConfirmando(false);
  }

  return (
    <div className="rounded-card border border-border bg-surface-raised p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-primary">
            <Icone size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-text">
              {provedor.nome}
            </p>
            <p className="truncate text-xs text-text-dim">{provedor.servico}</p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-pill px-2.5 py-1 text-[11px] font-semibold",
            configurada
              ? "bg-success-soft text-success-fg"
              : "border border-border bg-surface text-text-dim",
          )}
        >
          {configurada ? "Salva" : "Sem chave"}
        </span>
      </div>

      <p className="mt-3 text-xs text-text-dim">{provedor.descricao}</p>

      {configurada && !editando ? (
        <div className="mt-4 grid gap-2">
          <div className="flex min-h-11 items-center gap-2 rounded-md border border-input bg-surface px-3">
            <code className="flex-1 truncate font-mono text-sm text-text">
              {mascararChave(chave ?? "")}
            </code>
            <span className="text-[11px] font-semibold text-success-fg">
              protegida
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditando(true);
                setAviso(null);
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface"
            >
              <KeyRound size={16} aria-hidden="true" /> Substituir
            </button>
            {confirmando ? (
              <>
                <button
                  type="button"
                  onClick={remover}
                  className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-error/40 bg-error-soft px-4 text-sm font-semibold text-error-fg"
                >
                  <Trash2 size={16} aria-hidden="true" /> Confirmar remoção
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmando(false)}
                  className="min-h-11 rounded-pill px-3 text-sm font-semibold text-text-dim hover:bg-surface"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmando(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-pill px-4 text-sm font-semibold text-error-fg hover:bg-error-soft"
              >
                <Trash2 size={16} aria-hidden="true" /> Remover
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={salvar} className="mt-4 grid gap-2">
          <div className="grid gap-2">
            <label htmlFor={idCampo} className="text-xs font-medium text-text">
              Chave da API
            </label>
            <div className="relative">
              <input
                id={idCampo}
                type={visivel ? "text" : "password"}
                className={cn(campo, "pr-12 font-mono text-sm")}
                placeholder={provedor.exemplo}
                value={valor}
                onChange={(event) => {
                  setValor(event.target.value);
                  setAviso(null);
                }}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={() => setVisivel((atual) => !atual)}
                aria-label={visivel ? "Ocultar chave" : "Mostrar chave"}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-text-dim hover:text-text"
              >
                {visivel ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <p className="text-xs text-text-dim">
            Começa com{" "}
            <code className="rounded bg-surface px-1 py-0.5 font-mono text-[11px]">
              {provedor.prefixo}
            </code>
            .{" "}
            <a
              href={provedor.ajuda}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary-on-soft underline underline-offset-2"
            >
              Onde encontrar
            </a>
          </p>

          <div className="mt-1 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={!valor.trim()}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-4 text-sm font-semibold text-primary-fg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check size={16} aria-hidden="true" /> Salvar chave
            </button>
            {configurada ? (
              <button
                type="button"
                onClick={() => {
                  setEditando(false);
                  setValor("");
                  setVisivel(false);
                  setAviso(null);
                }}
                className="min-h-11 rounded-pill px-3 text-sm font-semibold text-text-dim hover:bg-surface"
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      )}

      {aviso ? (
        <p
          role="status"
          className={cn(
            "mt-3 flex items-start gap-2 rounded-md px-3 py-2 text-xs",
            aviso === "ok"
              ? "bg-success-soft text-success-fg"
              : "bg-warning-soft text-warning-fg",
          )}
        >
          {aviso === "ok" ? (
            <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {aviso === "ok"
              ? "Chave salva neste navegador."
              : "Chave salva, mas o formato não parece o esperado. Confira se copiou completa."}
          </span>
        </p>
      ) : null}
    </div>
  );
}
