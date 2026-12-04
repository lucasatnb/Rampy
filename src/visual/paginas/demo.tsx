import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Info,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { CabecalhoPagina } from "@/components/componentes/cabecalho-pagina";
import { AppShell } from "@/components/layout/app-shell";
import {
  acoesDemo,
  adicionarPasso,
  atualizarPasso,
  duracaoDoRoteiro,
  iniciarDemo,
  moverPasso,
  removerPasso,
  restaurarRoteiro,
  rotasDemo,
  useRoteiro,
  type AcaoDemo,
  type PassoDemo,
  type TipoAcao,
} from "@/dados/demo";

const campo =
  "min-h-11 w-full rounded-md border border-input bg-surface px-3 text-sm text-text placeholder:text-text-dim";
const rotulo = "grid gap-1.5 text-xs font-medium text-text";

function acaoPadrao(tipo: TipoAcao): AcaoDemo {
  switch (tipo) {
    case "criar-trilha":
      return { tipo, nome: "", descricao: "" };
    case "criar-demanda":
      return { tipo, titulo: "", descricao: "" };
    case "entregar-demanda":
      return { tipo, entrega: "" };
    case "clicar":
      return { tipo, alvo: "", contexto: "" };
    case "digitar":
      return { tipo, alvo: "", texto: "" };
    case "rolar":
      return { tipo, alvo: "" };
    default:
      return { tipo } as AcaoDemo;
  }
}

/**
 * Editor do roteiro da demonstração: cada cena escolhe a tela, a legenda,
 * a duração e a ação (criar trilha/demanda, clicar, digitar, rolar).
 */
export function DemoPagina() {
  const [params, setParams] = useSearchParams();
  const passos = useRoteiro();
  const total = duracaoDoRoteiro(passos);
  const iniciarAutomatico = params.get("iniciar") === "1";

  useEffect(() => {
    if (!iniciarAutomatico) return;
    const id = window.setTimeout(() => {
      iniciarDemo();
      setParams({}, { replace: true });
    }, 150);
    return () => window.clearTimeout(id);
  }, [iniciarAutomatico, setParams]);

  return (
    <AppShell perfil="gestor">
      <CabecalhoPagina
        data="Roteiro da demonstração"
        titulo="Demo configurável"
        subtitulo="Monte a sequência do vídeo: escolha a tela, o que é criado e onde clicar."
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={iniciarDemo}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg hover:brightness-95"
        >
          <Play size={16} fill="currentColor" aria-hidden="true" />
          Iniciar demonstração
        </button>
        <span className="rounded-pill border border-border px-3 py-1 text-xs font-semibold text-text">
          {passos.length} {passos.length === 1 ? "cena" : "cenas"} ·{" "}
          {Math.round(total / 1000)} s
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-text-dim">
        <span className="inline-flex items-center gap-1.5">
          <Info size={13} aria-hidden="true" />
          As alterações são salvas automaticamente neste navegador.
        </span>
      </div>

      <ol className="mt-4 grid gap-3">
        {passos.map((passo, indice) => (
          <PassoCard
            key={passo.id}
            passo={passo}
            indice={indice}
            total={passos.length}
          />
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={adicionarPasso}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised"
        >
          <Plus size={16} aria-hidden="true" />
          Adicionar cena
        </button>
        <button
          type="button"
          onClick={restaurarRoteiro}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text-dim hover:bg-surface-raised hover:text-text"
        >
          <RotateCcw size={15} aria-hidden="true" />
          Restaurar roteiro padrão
        </button>
        <Link
          to="/propaganda"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-pill px-3 text-sm font-semibold text-primary hover:bg-primary-soft"
        >
          Abrir propaganda
        </Link>
      </div>

      <p className="mt-4 rounded-card border border-border bg-surface-raised p-3 text-xs leading-relaxed text-text-dim">
        A demonstração cria a trilha e a demanda de verdade e, ao encerrar ou
        recomeçar, remove o que criou. Para gravar um clique específico, use a
        ação <b className="text-text">Clicar em um elemento</b> com o texto do
        botão; para preencher um campo, use{" "}
        <b className="text-text">Digitar em um campo</b> com o rótulo do campo.
      </p>
    </AppShell>
  );
}

function PassoCard({
  passo,
  indice,
  total,
}: {
  passo: PassoDemo;
  indice: number;
  total: number;
}) {
  const rotaConhecida = rotasDemo.some((item) => item.valor === passo.rota);

  return (
    <li className="rounded-card border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary-on-soft">
          {indice + 1}
        </span>

        <label className="min-w-0 flex-1">
          <span className="sr-only">Tela da cena {indice + 1}</span>
          <select
            value={passo.rota}
            onChange={(evento) =>
              atualizarPasso(passo.id, { rota: evento.target.value })
            }
            className={campo}
          >
            {!rotaConhecida ? (
              <option value={passo.rota}>{passo.rota}</option>
            ) : null}
            {rotasDemo.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.rotulo}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => moverPasso(passo.id, -1)}
            disabled={indice === 0}
            aria-label={`Mover cena ${indice + 1} para cima`}
            className="grid size-9 place-items-center rounded-pill text-text-dim hover:bg-surface-raised hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUp size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => moverPasso(passo.id, 1)}
            disabled={indice === total - 1}
            aria-label={`Mover cena ${indice + 1} para baixo`}
            className="grid size-9 place-items-center rounded-pill text-text-dim hover:bg-surface-raised hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowDown size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => removerPasso(passo.id)}
            aria-label={`Remover cena ${indice + 1}`}
            className="grid size-9 place-items-center rounded-pill text-text-dim hover:bg-error-soft hover:text-error-fg"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_120px]">
        <label className={rotulo}>
          Legenda da cena
          <input
            value={passo.legenda}
            onChange={(evento) =>
              atualizarPasso(passo.id, { legenda: evento.target.value })
            }
            placeholder="O que o espectador deve entender nesta cena"
            className={campo}
          />
        </label>
        <label className={rotulo}>
          Duração (s)
          <input
            type="number"
            min={0.5}
            step={0.5}
            value={passo.duracao / 1000}
            onChange={(evento) =>
              atualizarPasso(passo.id, {
                duracao: Math.max(500, Number(evento.target.value) * 1000),
              })
            }
            className={campo}
          />
        </label>
      </div>

      <div className="mt-3 grid gap-3">
        <label className={rotulo}>
          O que acontece nesta cena
          <select
            value={passo.acao.tipo}
            onChange={(evento) =>
              atualizarPasso(passo.id, {
                acao: acaoPadrao(evento.target.value as TipoAcao),
              })
            }
            className={campo}
          >
            {acoesDemo.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.rotulo}
              </option>
            ))}
          </select>
        </label>

        <CamposAcao
          acao={passo.acao}
          aoMudar={(acao) => atualizarPasso(passo.id, { acao })}
        />
      </div>
    </li>
  );
}

function CamposAcao({
  acao,
  aoMudar,
}: {
  acao: AcaoDemo;
  aoMudar: (acao: AcaoDemo) => void;
}) {
  switch (acao.tipo) {
    case "criar-trilha":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={rotulo}>
            Nome da trilha
            <input
              value={acao.nome}
              onChange={(evento) =>
                aoMudar({ ...acao, nome: evento.target.value })
              }
              placeholder="Análise de dados na prática"
              className={campo}
            />
          </label>
          <label className={rotulo}>
            Descrição
            <input
              value={acao.descricao}
              onChange={(evento) =>
                aoMudar({ ...acao, descricao: evento.target.value })
              }
              placeholder="Uma frase sobre o objetivo"
              className={campo}
            />
          </label>
        </div>
      );

    case "criar-demanda":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={rotulo}>
            Título da demanda
            <input
              value={acao.titulo}
              onChange={(evento) =>
                aoMudar({ ...acao, titulo: evento.target.value })
              }
              placeholder="Organizar o relatório mensal"
              className={campo}
            />
          </label>
          <label className={rotulo}>
            Descrição
            <input
              value={acao.descricao}
              onChange={(evento) =>
                aoMudar({ ...acao, descricao: evento.target.value })
              }
              placeholder="O que precisa ser entregue"
              className={campo}
            />
          </label>
        </div>
      );

    case "entregar-demanda":
      return (
        <label className={rotulo}>
          Texto da entrega
          <input
            value={acao.entrega}
            onChange={(evento) =>
              aoMudar({ ...acao, entrega: evento.target.value })
            }
            placeholder="O que o funcionário entrega"
            className={campo}
          />
        </label>
      );

    case "clicar":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={rotulo}>
            Texto do botão/link
            <input
              value={acao.alvo}
              onChange={(evento) => aoMudar({ ...acao, alvo: evento.target.value })}
              placeholder="Começar, Concluir e avançar, Nova trilha…"
              className={campo}
            />
          </label>
          <label className={rotulo}>
            Dentro de (opcional)
            <input
              value={acao.contexto ?? ""}
              onChange={(evento) =>
                aoMudar({ ...acao, contexto: evento.target.value })
              }
              placeholder="Nome da trilha ou do cartão"
              className={campo}
            />
          </label>
        </div>
      );

    case "digitar":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={rotulo}>
            Rótulo do campo
            <input
              value={acao.alvo}
              onChange={(evento) => aoMudar({ ...acao, alvo: evento.target.value })}
              placeholder="Nome, Descrição…"
              className={campo}
            />
          </label>
          <label className={rotulo}>
            Texto digitado
            <input
              value={acao.texto}
              onChange={(evento) =>
                aoMudar({ ...acao, texto: evento.target.value })
              }
              placeholder="Texto que aparece no campo"
              className={campo}
            />
          </label>
        </div>
      );

    case "rolar":
      return (
        <label className={rotulo}>
          Rolar até o texto
          <input
            value={acao.alvo}
            onChange={(evento) => aoMudar({ ...acao, alvo: evento.target.value })}
            placeholder="Avaliação, Entrega…"
            className={campo}
          />
        </label>
      );

    case "concluir-aula":
    case "pegar-demanda":
    case "aprovar-demanda":
      return (
        <p className="text-xs text-text-dim">
          Usa a trilha/demanda criada nas cenas anteriores desta demonstração.
        </p>
      );

    default:
      return null;
  }
}
