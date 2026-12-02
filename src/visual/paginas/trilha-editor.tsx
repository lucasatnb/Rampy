import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ClipboardCheck,
  Code2,
  Eye,
  FileText,
  Loader2,
  Mic,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Video,
} from "lucide-react";
import { area, campo } from "@/components/campo";
import { Cartao } from "@/components/componentes/cartao";
import { EstadoVazio } from "@/components/componentes/estado-vazio";
import { GravarExplicacao } from "@/components/componentes/gravar-explicacao";
import { MaterialRico } from "@/components/componentes/material-rico";
import { PaginaInterna } from "@/components/componentes/pagina-interna";
import { PreviaAula } from "@/components/componentes/previa-aula";
import { QuadrosAula } from "@/components/componentes/quadros-aula";
import { VideoAulaPlayer } from "@/components/componentes/video-aula";
import { formatarAtualizacao, modelosIA, useChavesIA } from "@/dados/chaves-ia";
import { gerarMaterialDaAula, gerarMaterialDaGravacao } from "@/dados/ia";
import { formatarTempo } from "@/dados/transcricao";
import {
  adicionarAula,
  aulaValida,
  blocosDaAula,
  contarBlocos,
  formatarDataTrilha,
  removerAula,
  salvarTrilha,
  useTrilhas,
  type Aula,
  type AvaliacaoAula,
  type AvaliacaoCodigo,
  type AvaliacaoTarefa,
  type MaterialAula,
  type StatusTrilha,
  type Trilha,
  type VideoAula,
} from "@/dados/trilhas";
import { cn } from "@/lib/utils";

const blocos = [
  { id: "video" as const, rotulo: "Vídeo", icone: Video },
  { id: "material" as const, rotulo: "Material", icone: FileText },
  { id: "avaliacao" as const, rotulo: "Avaliação", icone: ClipboardCheck },
];

export function TrilhaEditor() {
  const { id } = useParams();
  const trilhas = useTrilhas();
  const { modelo } = useChavesIA();
  const modeloAtual = modelosIA.find((item) => item.id === modelo) ?? null;
  const trilha = trilhas.find((item) => item.id === id);
  const [aulaId, setAulaId] = useState<string | null>(null);
  const [previaAberta, setPreviaAberta] = useState(false);
  const [erroStatus, setErroStatus] = useState("");

  if (!trilha) {
    return (
      <PaginaInterna
        perfil="gestor"
        titulo="Trilha não encontrada"
        subtitulo="Ela pode ter sido removida ou o link está errado."
      >
        <EstadoVazio
          titulo="Nada por aqui"
          descricao="Volte para a lista e escolha uma trilha existente."
          acao={
            <Link
              to="/gestor/trilhas"
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg"
            >
              <ArrowLeft size={16} aria-hidden="true" /> Voltar para trilhas
            </Link>
          }
        />
      </PaginaInterna>
    );
  }

  const aula =
    trilha.aulas.find((item) => item.id === aulaId) ?? trilha.aulas[0] ?? null;
  const aulasInvalidas = trilha.aulas.filter((item) => !aulaValida(item));

  function aplicar(alteracao: Partial<Trilha>) {
    if (!trilha) return;
    salvarTrilha({ ...trilha, ...alteracao });
  }

  function atualizarAula(alteracao: Partial<Aula>) {
    if (!trilha || !aula) return;
    aplicar({
      aulas: trilha.aulas.map((item) =>
        item.id === aula.id ? { ...item, ...alteracao } : item,
      ),
    });
  }

  function mudarStatus(novo: StatusTrilha) {
    if (!trilha) return;
    if (novo === "Ativa") {
      const problemas: string[] = [];
      if (!trilha.nome.trim()) problemas.push("dê um nome à trilha");
      if (aulasInvalidas.length > 0) {
        problemas.push(
          aulasInvalidas.length === 1
            ? "preencha pelo menos um bloco na aula pendente"
            : `preencha pelo menos um bloco em ${aulasInvalidas.length} aulas`,
        );
      }
      if (problemas.length > 0) {
        setErroStatus(`Para ativar, ${problemas.join(" e ")}.`);
        return;
      }
    }
    setErroStatus("");
    aplicar({ status: novo });
  }

  return (
    <PaginaInterna
      perfil="gestor"
      titulo={trilha.nome.trim() || "Nova trilha"}
      subtitulo="Monte cada aula com vídeo, material escrito e avaliação."
      acao={
        <div className="flex flex-wrap gap-2">
          <Link
            to="/gestor/trilhas"
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Voltar
          </Link>
          <button
            type="button"
            onClick={() => setPreviaAberta(true)}
            disabled={!aula || blocosDaAula(aula).length === 0}
            title={
              !aula || blocosDaAula(aula).length === 0
                ? "Preencha pelo menos um bloco da aula"
                : undefined
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Eye size={17} aria-hidden="true" /> Prévia do funcionário
          </button>
        </div>
      }
    >
      <Cartao titulo="Dados da trilha">
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="grid gap-4">
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-text">Nome</span>
              <input
                className={campo}
                value={trilha.nome}
                onChange={(evento) => aplicar({ nome: evento.target.value })}
                placeholder="Ex.: Onboarding da Empresa"
              />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-text">Descrição</span>
              <input
                className={campo}
                value={trilha.descricao}
                onChange={(evento) => aplicar({ descricao: evento.target.value })}
                placeholder="Uma frase sobre o objetivo da trilha"
              />
            </label>
          </div>
          <label className="grid content-start gap-2 text-sm">
            <span className="font-medium text-text">Status</span>
            <select
              className={campo}
              value={trilha.status}
              onChange={(evento) => mudarStatus(evento.target.value as StatusTrilha)}
            >
              <option value="Rascunho">Rascunho</option>
              <option value="Ativa">Ativa</option>
            </select>
            <span className="text-xs text-text-dim">
              Para ativar, toda aula precisa de pelo menos um bloco.
            </span>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-divider pt-4 text-xs text-text-dim">
          <span className="inline-flex items-center gap-1.5">
            <ClipboardCheck size={14} aria-hidden="true" />
            {trilha.aulas.length} {trilha.aulas.length === 1 ? "aula" : "aulas"}
          </span>
          <span aria-hidden="true">·</span>
          <span>{contarBlocos(trilha)} blocos</span>
          <span aria-hidden="true">·</span>
          <span>Atualizada em {formatarDataTrilha(trilha.atualizadaEm)}</span>
          <span className="ml-auto inline-flex items-center gap-1 font-medium text-success-fg">
            <Check size={14} aria-hidden="true" /> Salvo neste navegador
          </span>
        </div>

        {erroStatus ? (
          <p
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-xs text-warning-fg"
          >
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            {erroStatus}
          </p>
        ) : null}
      </Cartao>

      <div className="mt-4 grid gap-4 lg:grid-cols-[280px_1fr]">
        <Cartao
          titulo="Aulas"
          acao={
            <button
              type="button"
              onClick={() => {
                const novo = adicionarAula(trilha.id);
                if (novo) setAulaId(novo);
              }}
              className="inline-flex min-h-11 items-center gap-1 rounded-pill bg-primary-soft px-3 text-xs font-semibold text-primary-on-soft"
            >
              <Plus size={15} aria-hidden="true" /> Aula
            </button>
          }
        >
          <ol className="grid gap-2">
            {trilha.aulas.map((item, indice) => {
              const ativa = aula?.id === item.id;
              const preenchidos = blocosDaAula(item);
              const vazia = preenchidos.length === 0;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setAulaId(item.id)}
                    aria-current={ativa ? "true" : undefined}
                    className={cn(
                      "flex w-full items-start gap-2 rounded-card border px-3 py-2.5 text-left transition-colors motion-reduce:transition-none",
                      ativa
                        ? "border-primary bg-primary-soft"
                        : "border-border bg-surface-raised hover:bg-surface",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold",
                        ativa
                          ? "bg-primary text-primary-fg"
                          : "bg-surface text-text-dim",
                      )}
                    >
                      {indice + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-sm font-semibold",
                          ativa ? "text-primary-on-soft" : "text-text",
                        )}
                      >
                        {item.titulo.trim() || "Aula sem título"}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5">
                        {blocos.map((bloco) => (
                          <bloco.icone
                            key={bloco.id}
                            size={13}
                            aria-label={
                              preenchidos.includes(bloco.id)
                                ? `${bloco.rotulo} incluído`
                                : `${bloco.rotulo} não incluído`
                            }
                            className={cn(
                              preenchidos.includes(bloco.id)
                                ? "text-primary-on-soft"
                                : "text-text-faint",
                            )}
                          />
                        ))}
                        {vazia ? (
                          <span className="text-[11px] font-semibold text-warning-fg">
                            sem bloco
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-xs text-text-dim">
            Uma aula precisa de pelo menos um dos três blocos.
          </p>
        </Cartao>

        <div className="min-w-0">
          {aula ? (
            <EditorAula
              key={aula.id}
              trilha={trilha}
              aula={aula}
              indice={trilha.aulas.findIndex((item) => item.id === aula.id)}
              onChange={atualizarAula}
              onRemover={() => {
                const restantes = trilha.aulas.filter((item) => item.id !== aula.id);
                removerAula(trilha.id, aula.id);
                setAulaId(restantes[0]?.id ?? null);
              }}
              podeRemover={trilha.aulas.length > 1}
              modelo={modeloAtual}
            />
          ) : (
            <Cartao titulo="Nenhuma aula">
              <EstadoVazio
                titulo="Adicione a primeira aula"
                descricao="Cada aula pode ter vídeo, material escrito, avaliação ou uma combinação deles."
              />
            </Cartao>
          )}
        </div>
      </div>

      <PreviaAula
        trilha={trilha}
        aula={aula}
        aberto={previaAberta}
        onOpenChange={setPreviaAberta}
      />
    </PaginaInterna>
  );
}

function EditorAula({
  trilha,
  aula,
  indice,
  onChange,
  onRemover,
  podeRemover,
  modelo,
}: {
  trilha: Trilha;
  aula: Aula;
  indice: number;
  onChange: (alteracao: Partial<Aula>) => void;
  onRemover: () => void;
  podeRemover: boolean;
  modelo: { id: string; nome: string } | null;
}) {
  const preenchidos = blocosDaAula(aula);
  const [confirmarRemocao, setConfirmarRemocao] = useState(false);

  return (
    <div className="grid gap-4">
      <Cartao titulo={`Aula ${indice + 1}`}>
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-text">Título da aula</span>
          <input
            className={campo}
            value={aula.titulo}
            onChange={(evento) => onChange({ titulo: evento.target.value })}
            placeholder="Ex.: Boas-vindas à Rampy"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {blocos.map((bloco) => {
            const ativo = preenchidos.includes(bloco.id);
            return (
              <span
                key={bloco.id}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[11px] font-semibold",
                  ativo
                    ? "bg-success-soft text-success-fg"
                    : "border border-border bg-surface text-text-faint",
                )}
              >
                <bloco.icone size={12} aria-hidden="true" />
                {bloco.rotulo}
                {ativo ? <Check size={12} aria-hidden="true" /> : null}
              </span>
            );
          })}
        </div>

        {preenchidos.length === 0 ? (
          <p className="mt-3 flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-xs text-warning-fg">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            Preencha pelo menos um bloco abaixo para esta aula valer.
          </p>
        ) : null}
      </Cartao>

      <BlocoVideo
        video={aula.video}
        onChange={(video) => onChange({ video })}
      />

      <BlocoMaterial
        trilha={trilha}
        aula={aula}
        material={aula.material}
        modelo={modelo}
        onChange={(material) => onChange({ material })}
      />

      <BlocoAvaliacao
        avaliacao={aula.avaliacao}
        onChange={(avaliacao) => onChange({ avaliacao })}
        modelo={modelo}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-divider bg-surface-raised p-4">
        <p className="text-xs text-text-dim">
          Excluir a aula remove o vídeo, o material e a avaliação dela.
        </p>
        {confirmarRemocao ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRemover}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-error/40 bg-error-soft px-4 text-sm font-semibold text-error-fg"
            >
              <Trash2 size={16} aria-hidden="true" /> Excluir mesmo
            </button>
            <button
              type="button"
              onClick={() => setConfirmarRemocao(false)}
              className="min-h-11 rounded-pill px-3 text-sm font-semibold text-text-dim hover:bg-surface"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!podeRemover}
            title={podeRemover ? undefined : "A trilha precisa de pelo menos uma aula"}
            onClick={() => setConfirmarRemocao(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill px-4 text-sm font-semibold text-error-fg hover:bg-error-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={16} aria-hidden="true" /> Excluir aula
          </button>
        )}
      </div>
    </div>
  );
}

function BlocoVideo({
  video,
  onChange,
}: {
  video?: VideoAula;
  onChange: (video: VideoAula) => void;
}) {
  const valor: VideoAula = video ?? { titulo: "", url: "", duracao: "" };

  return (
    <Cartao
      titulo="Vídeo"
      icone={Video}
      acao={<EtiquetaBloco ativo={Boolean(valor.url.trim())} />}
    >
      <p className="mb-4 text-xs text-text-dim">
        Cole um link do YouTube, Vimeo ou um arquivo MP4. Para enviar arquivos
        próprios, o caminho será o Cloudflare R2 numa próxima etapa.
      </p>
      <div className="grid gap-4">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-text">Título do vídeo</span>
          <input
            className={campo}
            value={valor.titulo}
            onChange={(evento) => onChange({ ...valor, titulo: evento.target.value })}
            placeholder="Ex.: Boas-vindas à equipe"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-text">Link do vídeo</span>
            <input
              type="url"
              className={campo}
              value={valor.url}
              onChange={(evento) => onChange({ ...valor, url: evento.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-text">Duração</span>
            <input
              className={campo}
              value={valor.duracao}
              onChange={(evento) => onChange({ ...valor, duracao: evento.target.value })}
              placeholder="12 min"
            />
          </label>
        </div>
        {valor.url.trim() ? (
          <div className="rounded-card border border-border bg-surface-raised p-3">
            <VideoAulaPlayer video={valor} />
          </div>
        ) : null}
      </div>
    </Cartao>
  );
}

function BlocoMaterial({
  trilha,
  aula,
  material,
  modelo,
  onChange,
}: {
  trilha: Trilha;
  aula: Aula;
  material?: MaterialAula;
  modelo: { id: string; nome: string } | null;
  onChange: (material: MaterialAula) => void;
}) {
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");
  const [gravacaoAberta, setGravacaoAberta] = useState(false);
  const atual: MaterialAula = material ?? {
    conteudo: "",
    briefing: "",
  };
  const preenchido = Boolean(atual.conteudo.trim());
  const gerado = formatarAtualizacao(atual.geradoEm);

  async function gerar() {
    if (!modelo) {
      setErro("Escolha um modelo em Configurações antes de gerar.");
      return;
    }
    setGerando(true);
    setErro("");
    try {
      const resposta = atual.transcricao?.trim()
        ? await gerarMaterialDaGravacao({
            trilha: trilha.nome,
            aula: aula.titulo,
            transcricao: atual.transcricao,
            duracao: formatarTempo(atual.duracaoSegundos ?? 0),
          })
        : await gerarMaterialDaAula({
            trilha: trilha.nome,
            aula: aula.titulo,
            briefing: atual.briefing,
          });
      onChange({
        ...atual,
        conteudo: resposta.texto,
        modelo: resposta.modelo.id,
        geradoEm: new Date().toISOString(),
      });
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível gerar o material agora.",
      );
    } finally {
      setGerando(false);
    }
  }

  return (
    <Cartao
      titulo="Material escrito"
      icone={FileText}
      acao={<EtiquetaBloco ativo={preenchido} />}
    >
      <div className="grid gap-4">
        <div className="flex flex-wrap items-end gap-3 rounded-card border border-border bg-surface-raised p-3">
          <label className="grid min-w-[200px] flex-1 gap-2 text-sm">
            <span className="font-medium text-text">
              O que o material deve cobrir?
            </span>
            <input
              className={campo}
              value={atual.briefing}
              onChange={(evento) =>
                onChange({ ...atual, briefing: evento.target.value })
              }
              placeholder="Opcional: temas, exemplos ou tom desejado"
            />
          </label>
          <button
            type="button"
            onClick={gerar}
            disabled={gerando || !modelo}
            title={!modelo ? "Escolha um modelo em Configurações" : undefined}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-4 text-sm font-semibold text-primary-fg disabled:cursor-not-allowed disabled:opacity-50"
          >
            {gerando ? (
              <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Sparkles size={16} aria-hidden="true" />
            )}
            {gerando
              ? "Gerando…"
              : preenchido
                ? "Gerar de novo"
                : `Gerar com ${modelo?.nome ?? "IA"}`}
          </button>
          <button
            type="button"
            onClick={() => setGravacaoAberta(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface"
          >
            <Mic size={16} aria-hidden="true" />
            Gravar explicação
          </button>
        </div>

        <p className="text-xs text-text-dim">
          Gravando a explicação, a Rampy transcreve a sua fala e captura quadros da
          tela para montar o material. O texto continua seu: revise antes de publicar.
        </p>

        {erro ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-md bg-error-soft px-3 py-2 text-xs text-error-fg"
          >
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            {erro}
          </p>
        ) : null}

        <label className="grid gap-2 text-sm">
          <span className="flex flex-wrap items-center justify-between gap-2 font-medium text-text">
            Texto do material
            <span className="text-xs font-normal text-text-faint">
              {atual.conteudo.trim()
                ? `${atual.conteudo.trim().split(/\s+/).length} palavras`
                : "Markdown aceito"}
            </span>
          </span>
          <textarea
            className={`${area} font-mono text-[13px]`}
            rows={14}
            value={atual.conteudo}
            onChange={(evento) =>
              onChange({ ...atual, conteudo: evento.target.value })
            }
            placeholder="Escreva o material ou gere com IA. Use ## para subtítulos, - para listas e **negrito**."
          />
        </label>

        {atual.modelo && gerado ? (
          <p className="text-xs text-text-dim">
            Gerado com{" "}
            {modelosIA.find((item) => item.id === atual.modelo)?.nome ?? atual.modelo}{" "}
            em {gerado}.
          </p>
        ) : null}

        {atual.transcricao?.trim() ? (
          <p className="text-xs text-text-dim">
            Material montado a partir de uma gravação de{" "}
            {formatarTempo(atual.duracaoSegundos ?? 0)}. A transcrição fica guardada
            abaixo do texto.
          </p>
        ) : null}

        {preenchido ? (
          <details className="rounded-card border border-border bg-surface-raised p-3">
            <summary className="cursor-pointer text-sm font-semibold text-text">
              Ver como o funcionário vai ler
            </summary>
            <div className="mt-4 rounded-card bg-surface p-4">
              <MaterialRico conteudo={atual.conteudo} />
            </div>
            <div className="mt-4">
              <QuadrosAula quadros={atual.quadros} />
            </div>
            {atual.transcricao?.trim() ? (
              <details className="mt-4 rounded-card border border-border bg-surface p-3">
                <summary className="cursor-pointer text-sm font-semibold text-text">
                  Transcrição da gravação
                </summary>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-dim">
                  {atual.transcricao}
                </p>
              </details>
            ) : null}
          </details>
        ) : null}
      </div>

      <GravarExplicacao
        aberto={gravacaoAberta}
        onOpenChange={setGravacaoAberta}
        trilha={trilha}
        aula={aula}
        onAplicar={(novo) => onChange(novo)}
      />
    </Cartao>
  );
}

function BlocoAvaliacao({
  avaliacao,
  onChange,
  modelo,
}: {
  avaliacao?: AvaliacaoAula;
  onChange: (avaliacao: AvaliacaoAula) => void;
  modelo: { id: string; nome: string } | null;
}) {
  const tipo = avaliacao?.tipo ?? "tarefa";
  const preenchido = Boolean(avaliacao?.enunciado.trim());
  const base = {
    enunciado: avaliacao?.enunciado ?? "",
    criterios: avaliacao?.criterios ?? "",
    notaMaxima: avaliacao?.notaMaxima ?? 10,
  };

  function trocarTipo(novo: "tarefa" | "codigo") {
    if (novo === tipo) return;
    if (novo === "codigo") {
      onChange({
        ...base,
        tipo: "codigo",
        linguagem: "python",
        codigoInicial: "",
        testes: "",
      });
      return;
    }
    onChange({ ...base, tipo: "tarefa", correcao: "humano" });
  }

  function atualizar(alteracao: Partial<AvaliacaoTarefa> | Partial<AvaliacaoCodigo>) {
    const atual: AvaliacaoAula =
      avaliacao ?? {
        tipo: "tarefa",
        enunciado: "",
        criterios: "",
        correcao: "humano",
        notaMaxima: 10,
      };
    onChange({ ...atual, ...alteracao } as AvaliacaoAula);
  }

  return (
    <Cartao
      titulo="Avaliação"
      icone={ClipboardCheck}
      acao={<EtiquetaBloco ativo={preenchido} />}
    >
      <div className="grid gap-4">
        <div className="grid gap-2">
          <span className="text-sm font-medium text-text">Tipo</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de avaliação">
            <button
              type="button"
              aria-pressed={tipo === "tarefa"}
              onClick={() => trocarTipo("tarefa")}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-pill border px-4 text-sm font-semibold",
                tipo === "tarefa"
                  ? "border-primary bg-primary-soft text-primary-on-soft"
                  : "border-border text-text hover:bg-surface-raised",
              )}
            >
              <ClipboardCheck size={16} aria-hidden="true" /> Tarefa aberta
            </button>
            <button
              type="button"
              aria-pressed={tipo === "codigo"}
              onClick={() => trocarTipo("codigo")}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-pill border px-4 text-sm font-semibold",
                tipo === "codigo"
                  ? "border-primary bg-primary-soft text-primary-on-soft"
                  : "border-border text-text hover:bg-surface-raised",
              )}
            >
              <Code2 size={16} aria-hidden="true" /> Código (pytest)
            </button>
          </div>
          <p className="text-xs text-text-dim">
            Ao trocar o tipo, os campos do tipo anterior são substituídos.
          </p>
        </div>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-text">Enunciado</span>
          <textarea
            className={area}
            rows={3}
            value={base.enunciado}
            onChange={(evento) => atualizar({ enunciado: evento.target.value })}
            placeholder="O que o funcionário precisa entregar?"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-text">Critérios</span>
            <textarea
              className={area}
              rows={2}
              value={base.criterios}
              onChange={(evento) => atualizar({ criterios: evento.target.value })}
              placeholder="Como a entrega será avaliada?"
            />
          </label>
          <label className="grid content-start gap-2 text-sm">
            <span className="font-medium text-text">Nota máxima</span>
            <input
              type="number"
              min={0}
              max={100}
              className={campo}
              value={base.notaMaxima}
              onChange={(evento) =>
                atualizar({ notaMaxima: Number(evento.target.value) || 0 })
              }
            />
          </label>
        </div>

        {tipo === "tarefa" ? (
          <div className="grid gap-3 rounded-card border border-border bg-surface-raised p-4">
            <span className="text-sm font-medium text-text">Quem corrige</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Quem corrige">
              {(["humano", "ia"] as const).map((opcao) => (
                <button
                  key={opcao}
                  type="button"
                  aria-pressed={
                    (avaliacao?.tipo === "tarefa" ? avaliacao.correcao : "humano") ===
                    opcao
                  }
                  onClick={() => atualizar({ correcao: opcao })}
                  className={cn(
                    "min-h-11 rounded-pill border px-4 text-sm font-semibold",
                    (avaliacao?.tipo === "tarefa"
                      ? avaliacao.correcao
                      : "humano") === opcao
                      ? "border-primary bg-primary-soft text-primary-on-soft"
                      : "border-border text-text hover:bg-surface",
                  )}
                >
                  {opcao === "humano" ? "Humano" : "IA"}
                </button>
              ))}
            </div>
            {avaliacao?.tipo === "tarefa" && avaliacao.correcao === "ia" && !modelo ? (
              <p className="flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-xs text-warning-fg">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                Escolha um modelo em Configurações para a IA corrigir.
              </p>
            ) : null}
            <p className="text-xs text-text-dim">
              Nesta etapa, a correção fica registrada na aula; o envio acontece na
              tela do funcionário.
            </p>
          </div>
        ) : (
          <CodigoPytest avaliacao={avaliacao} atualizar={atualizar} />
        )}
      </div>
    </Cartao>
  );
}

function CodigoPytest({
  avaliacao,
  atualizar,
}: {
  avaliacao?: AvaliacaoAula;
  atualizar: (alteracao: Partial<AvaliacaoCodigo>) => void;
}) {
  const codigo = avaliacao?.tipo === "codigo" ? avaliacao : null;

  return (
    <div className="grid gap-4 rounded-card border border-border bg-surface-raised p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-pill bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary-on-soft">
          Python · pytest
        </span>
        <span className="text-xs text-text-dim">
          Correção automática: todos os testes precisam passar.
        </span>
      </div>

      <label className="grid gap-2 text-sm">
        <span className="font-medium text-text">Código inicial (solucao.py)</span>
        <textarea
          className={`${area} font-mono text-[13px]`}
          rows={8}
          spellCheck={false}
          value={codigo?.codigoInicial ?? ""}
          onChange={(evento) => atualizar({ codigoInicial: evento.target.value })}
          placeholder={"def minha_funcao(valor):\n    # TODO\n    return valor"}
        />
      </label>

      <label className="grid gap-2 text-sm">
        <span className="font-medium text-text">Testes (pytest)</span>
        <textarea
          className={`${area} font-mono text-[13px]`}
          rows={8}
          spellCheck={false}
          value={codigo?.testes ?? ""}
          onChange={(evento) => atualizar({ testes: evento.target.value })}
          placeholder={"from solucao import minha_funcao\n\n\ndef test_caso():\n    assert minha_funcao(2) == 2"}
        />
      </label>

      <p className="text-xs text-text-dim">
        A solução fica em <code className="font-mono">solucao.py</code>; os testes
        devem importar dela. A execução roda na prévia do funcionário, no navegador,
        com Pyodide.
      </p>
    </div>
  );
}

function EtiquetaBloco({ ativo }: { ativo: boolean }) {
  return (
    <span
      className={cn(
        "rounded-pill px-2.5 py-1 text-[11px] font-semibold",
        ativo
          ? "bg-success-soft text-success-fg"
          : "border border-border bg-surface text-text-dim",
      )}
    >
      {ativo ? "Incluído" : "Opcional"}
    </span>
  );
}
