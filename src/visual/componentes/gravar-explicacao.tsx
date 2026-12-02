import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  AudioLines,
  Check,
  Clock,
  Loader2,
  Mic,
  MonitorPlay,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Wand2,
} from "lucide-react";
import { area } from "@/components/campo";
import { MaterialRico } from "@/components/componentes/material-rico";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useChavesIA } from "@/dados/chaves-ia";
import { useGravador, LIMITE_SEGUNDOS, type ModoGravacao, type ResultadoGravacao } from "@/dados/gravador";
import { gerarMaterialDaGravacao } from "@/dados/ia";
import { apagarQuadros } from "@/dados/midia";
import { escolherQuadros, type QuadroGerado } from "@/dados/quadros";
import {
  formatarTempo,
  montarRascunhoFiel,
  transcreverAudio,
  type Transcricao,
} from "@/dados/transcricao";
import type { Aula, MaterialAula, Trilha } from "@/dados/trilhas";
import { cn } from "@/lib/utils";

type Etapa = "escolha" | "gravando" | "processando" | "revisao";

const opcoes: {
  id: ModoGravacao;
  titulo: string;
  descricao: string;
  icone: typeof Mic;
}[] = [
  {
    id: "tela",
    titulo: "Tela + áudio",
    descricao:
      "Mostre o sistema enquanto explica. A Rampy tira quadros da tela e transcreve a sua fala.",
    icone: MonitorPlay,
  },
  {
    id: "audio",
    titulo: "Só áudio",
    descricao:
      "Fale sem mostrar a tela. Bom para cultura, combinados e explicações curtas.",
    icone: AudioLines,
  },
];

function mensagemDeFalha(falha: unknown) {
  return falha instanceof Error
    ? falha.message
    : "Não foi possível concluir a gravação agora.";
}

export function GravarExplicacao({
  aberto,
  onOpenChange,
  trilha,
  aula,
  onAplicar,
}: {
  aberto: boolean;
  onOpenChange: (aberto: boolean) => void;
  trilha: Trilha;
  aula: Aula;
  onAplicar: (material: MaterialAula) => void;
}) {
  const { chaves, modelo } = useChavesIA();
  const temChaveAudio = Boolean(chaves.groq);
  const gravador = useGravador();
  const [etapa, setEtapa] = useState<Etapa>("escolha");
  const [modo, setModo] = useState<ModoGravacao>("tela");
  const [status, setStatus] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [transcricao, setTranscricao] = useState<Transcricao | null>(null);
  const [texto, setTexto] = useState("");
  const [duracao, setDuracao] = useState(0);
  const [quadros, setQuadros] = useState<QuadroGerado[]>([]);
  const [material, setMaterial] = useState("");
  const [modeloUsado, setModeloUsado] = useState<string | undefined>(undefined);
  const [gerando, setGerando] = useState(false);

  const processado = useRef<ResultadoGravacao | null>(null);
  const aplicado = useRef(false);
  const quadrosAtuais = useRef<QuadroGerado[]>([]);

  useEffect(() => {
    quadrosAtuais.current = quadros;
  }, [quadros]);

  useEffect(() => {
    if (gravador.estado === "gravando") setEtapa("gravando");
    else if (gravador.erro && etapa === "gravando") setEtapa("escolha");
  }, [gravador.estado, gravador.erro, etapa]);

  useEffect(() => {
    if (!gravador.resultado || processado.current === gravador.resultado) return;
    processado.current = gravador.resultado;
    void processar(gravador.resultado);
    // processar é recriada a cada render, mas só depende do resultado da gravação
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gravador.resultado]);

  useEffect(
    () => () => {
      quadrosAtuais.current.forEach((quadro) => URL.revokeObjectURL(quadro.url));
      if (aplicado.current) return;
      void apagarQuadros(quadrosAtuais.current.map((quadro) => quadro.id));
    },
    [],
  );

  async function processar(resultado: ResultadoGravacao) {
    setEtapa("processando");
    setErro("");
    setAviso("");
    setStatus("Transcrevendo o áudio…");

    let transcrito: Transcricao;
    try {
      transcrito = await transcreverAudio(resultado.audio);
    } catch (falha) {
      setErro(mensagemDeFalha(falha));
      setEtapa("escolha");
      return;
    }

    setTranscricao(transcrito);
    setTexto(transcrito.texto);
    setDuracao(resultado.duracao);
    setStatus("Escolhendo quadros da tela…");

    let escolhidos: QuadroGerado[] = [];
    if (modo === "tela" && resultado.capturas.length) {
      try {
        escolhidos = await escolherQuadros(resultado.capturas, transcrito.segmentos);
      } catch {
        escolhidos = [];
      }
      if (!escolhidos.length) {
        setAviso(
          "Os quadros da tela não puderam ser guardados neste navegador. A aula segue com a transcrição.",
        );
      }
    }
    if (modo === "tela" && !resultado.capturas.length) {
      setAviso(
        "A tela não foi capturada (talvez a janela tenha ficado parada). A aula segue com a transcrição.",
      );
    }
    setQuadros(escolhidos);

    setStatus("Montando o rascunho da aula…");
    try {
      const resposta = await gerarMaterialDaGravacao({
        trilha: trilha.nome,
        aula: aula.titulo,
        transcricao: transcrito.texto,
        duracao: formatarTempo(transcrito.duracao || resultado.duracao),
      });
      setMaterial(resposta.texto);
      setModeloUsado(resposta.modelo.id);
    } catch (falha) {
      setMaterial(montarRascunhoFiel(transcrito));
      setModeloUsado(undefined);
      setAviso(
        `${mensagemDeFalha(falha)} Mostramos o rascunho fiel, montado só com a transcrição.`,
      );
    }
    setStatus("");
    setEtapa("revisao");
  }

  async function gerarDeNovo() {
    if (!texto.trim()) return;
    setGerando(true);
    setErro("");
    try {
      const resposta = await gerarMaterialDaGravacao({
        trilha: trilha.nome,
        aula: aula.titulo,
        transcricao: texto,
        duracao: formatarTempo(duracao),
      });
      setMaterial(resposta.texto);
      setModeloUsado(resposta.modelo.id);
      setAviso("");
    } catch (falha) {
      setErro(mensagemDeFalha(falha));
    } finally {
      setGerando(false);
    }
  }

  function limpar() {
    quadrosAtuais.current.forEach((quadro) => URL.revokeObjectURL(quadro.url));
    void apagarQuadros(quadrosAtuais.current.map((quadro) => quadro.id));
    setQuadros([]);
    setTranscricao(null);
    setTexto("");
    setMaterial("");
    setStatus("");
    setErro("");
    setAviso("");
    setDuracao(0);
    setModeloUsado(undefined);
    setEtapa("escolha");
    processado.current = null;
    gravador.descartar();
  }

  function aoMudarAberto(valor: boolean) {
    if (
      !valor &&
      (gravador.estado === "gravando" || etapa === "processando")
    ) {
      return;
    }
    if (!valor) limpar();
    onOpenChange(valor);
  }

  function aplicar() {
    const conteudo =
      material.trim() ||
      (transcricao
        ? montarRascunhoFiel({ ...transcricao, texto, segmentos: transcricao.segmentos })
        : "");
    if (!conteudo.trim()) return;
    aplicado.current = true;
    onAplicar({
      conteudo,
      briefing: "Fiel à explicação gravada",
      modelo: modeloUsado,
      geradoEm: new Date().toISOString(),
      transcricao: texto.trim(),
      origem: modo,
      duracaoSegundos: Math.round(duracao),
      quadros: quadros.map(({ id, tempo, legenda }) => ({ id, tempo, legenda })),
    });
    quadrosAtuais.current.forEach((quadro) => URL.revokeObjectURL(quadro.url));
    setQuadros([]);
    setTranscricao(null);
    setTexto("");
    setMaterial("");
    setDuracao(0);
    setModeloUsado(undefined);
    setStatus("");
    setErro("");
    setAviso("");
    setEtapa("escolha");
    processado.current = null;
    gravador.descartar();
    onOpenChange(false);
  }

  async function iniciar() {
    aplicado.current = false;
    await gravador.iniciar(modo);
  }

  async function parar() {
    await gravador.parar();
  }

  const segundos = gravador.segundos;
  const restante = Math.max(0, LIMITE_SEGUNDOS - Math.floor(segundos));
  const falaErro = erro || gravador.erro;

  return (
    <Sheet open={aberto} onOpenChange={aoMudarAberto}>
      <SheetContent
        side="right"
        className="w-full max-w-none border-border bg-surface p-0 sm:max-w-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-divider px-5 py-4 sm:px-6">
            <p className="text-xs font-medium text-text-dim">
              {trilha.nome} · {aula.titulo.trim() || "Aula sem título"}
            </p>
            <SheetTitle className="mt-1 font-display text-xl font-semibold text-text">
              Explicar gravando
            </SheetTitle>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-6">
            {etapa === "escolha" ? (
              <>
                <p className="text-sm leading-relaxed text-text-dim">
                  Grave a explicação do processo do jeito que você faria para uma
                  pessoa ao lado. A Rampy transcreve a sua fala, captura quadros da
                  tela e monta um rascunho de aula. Você revisa antes de usar.
                </p>

                <div className="grid gap-3">
                  {opcoes.map((opcao) => {
                    const Icone = opcao.icone;
                    const ativo = modo === opcao.id;
                    return (
                      <button
                        key={opcao.id}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => setModo(opcao.id)}
                        className={cn(
                          "flex items-start gap-3 rounded-card border p-4 text-left transition-colors motion-reduce:transition-none",
                          ativo
                            ? "border-primary bg-primary-soft"
                            : "border-border bg-surface-raised hover:bg-surface",
                        )}
                      >
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-primary">
                          <Icone size={18} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 font-display text-sm font-semibold text-text">
                            {opcao.titulo}
                            {ativo ? (
                              <Check size={14} className="text-primary" aria-hidden="true" />
                            ) : null}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-text-dim">
                            {opcao.descricao}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {!temChaveAudio ? (
                  <p className="flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-xs text-warning-fg">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      Para transcrever, salve a chave gratuita da Groq em{" "}
                      <Link
                        to="/gestor/configuracoes"
                        className="font-semibold underline underline-offset-2"
                      >
                        Configurações
                      </Link>
                      .
                    </span>
                  </p>
                ) : null}

                {falaErro ? (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-md bg-error-soft px-3 py-2 text-xs text-error-fg"
                  >
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    {falaErro}
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={iniciar}
                  disabled={!temChaveAudio || gravador.estado === "preparando"}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {gravador.estado === "preparando" ? (
                    <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  ) : (
                    <Mic size={16} aria-hidden="true" />
                  )}
                  {gravador.estado === "preparando" ? "Preparando…" : "Começar gravação"}
                </button>

                <ul className="grid gap-2 text-xs leading-relaxed text-text-dim">
                  <li className="flex items-start gap-2">
                    <Clock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      Até {formatarTempo(LIMITE_SEGUNDOS)} por gravação. Dá para gravar
                      várias vezes e dividir em aulas.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      O vídeo não é guardado. Só o áudio vai para a transcrição, e as
                      imagens da tela ficam neste navegador.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      Não mostre senhas, dados de clientes ou telas com informação
                      sensível.
                    </span>
                  </li>
                </ul>
              </>
            ) : null}

            {etapa === "gravando" ? (
              <div className="grid gap-5">
                <div className="rounded-card border border-border bg-surface-raised p-5 text-center">
                  <span className="inline-flex items-center gap-2 rounded-pill bg-error-soft px-3 py-1 text-xs font-semibold text-error-fg">
                    <span className="size-2 animate-pulse rounded-full bg-error motion-reduce:animate-none" />
                    Gravando {modo === "tela" ? "tela e áudio" : "áudio"}
                  </span>
                  <p className="mt-4 font-mono text-4xl font-semibold tabular-nums text-text">
                    {formatarTempo(segundos)}
                  </p>
                  <p className="mt-2 text-xs text-text-dim">
                    {restante <= 60
                      ? `Faltam ${formatarTempo(restante)} para o limite.`
                      : "Fale como se estivesse explicando para alguém do time."}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-text-dim">
                  {modo === "tela"
                    ? "Escolha a tela ou a janela do sistema e marque “compartilhar áudio” se quiser capturar o som do computador. O microfone é captado junto."
                    : "O microfone está sendo gravado. Fale perto do aparelho."}
                </p>

                <button
                  type="button"
                  onClick={parar}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg"
                >
                  <Square size={16} aria-hidden="true" />
                  Parar e transcrever
                </button>
                <button
                  type="button"
                  onClick={limpar}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text-dim hover:bg-surface"
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Descartar gravação
                </button>
              </div>
            ) : null}

            {etapa === "processando" ? (
              <div className="grid place-items-center gap-4 py-10 text-center">
                <Loader2 size={28} className="animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />
                <p className="text-sm font-medium text-text">{status}</p>
                <p className="max-w-xs text-xs text-text-dim" role="status">
                  Isso leva alguns segundos. Não feche esta janela.
                </p>
              </div>
            ) : null}

            {etapa === "revisao" ? (
              <>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-success-soft px-2.5 py-1 font-semibold text-success-fg">
                    <Check size={12} aria-hidden="true" /> Transcrição pronta
                  </span>
                  <span className="rounded-pill border border-border bg-surface px-2.5 py-1 font-semibold text-text-dim">
                    {formatarTempo(duracao)}
                  </span>
                  <span className="rounded-pill border border-border bg-surface px-2.5 py-1 font-semibold text-text-dim">
                    {modo === "tela" ? "Tela + áudio" : "Só áudio"}
                  </span>
                </div>

                {aviso ? (
                  <p className="flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-xs text-warning-fg">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    {aviso}
                  </p>
                ) : null}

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
                    O que você falou
                    <span className="text-xs font-normal text-text-faint">
                      {texto.trim() ? `${texto.trim().split(/\s+/).length} palavras` : "vazio"}
                    </span>
                  </span>
                  <textarea
                    className={`${area} text-[14px]`}
                    rows={8}
                    value={texto}
                    onChange={(evento) => setTexto(evento.target.value)}
                    placeholder="A transcrição aparece aqui. Corrija nomes ou termos técnicos antes de gerar o material."
                  />
                  <span className="text-xs text-text-dim">
                    Corrija só o que foi transcrito errado (nomes de sistemas, siglas).
                    Não reescreva a explicação.
                  </span>
                </label>

                {quadros.length ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {quadros.map((quadro) => (
                      <figure
                        key={quadro.id}
                        className="overflow-hidden rounded-card border border-border bg-surface-raised"
                      >
                        <img
                          src={quadro.url}
                          alt={`Quadro da tela em ${formatarTempo(quadro.tempo)}`}
                          className="w-full border-b border-divider"
                        />
                        <figcaption className="px-3 py-2 text-[11px] leading-relaxed text-text-dim">
                          <span className="font-mono text-text-faint">
                            {formatarTempo(quadro.tempo)}
                          </span>{" "}
                          {quadro.legenda}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                ) : null}

                <div className="grid gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-text">
                      Rascunho da aula
                    </span>
                    <button
                      type="button"
                      onClick={gerarDeNovo}
                      disabled={gerando || !texto.trim() || !modelo}
                      title={!modelo ? "Escolha um modelo em Configurações" : undefined}
                      className="inline-flex min-h-9 items-center gap-2 rounded-pill border border-border px-3 text-xs font-semibold text-text hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {gerando ? (
                        <Loader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                      ) : (
                        <Wand2 size={13} aria-hidden="true" />
                      )}
                      {gerando ? "Gerando…" : "Gerar de novo"}
                    </button>
                  </div>
                  <textarea
                    className={`${area} font-mono text-[13px]`}
                    rows={12}
                    value={material}
                    onChange={(evento) => setMaterial(evento.target.value)}
                    placeholder="O rascunho aparece aqui. Você pode editar antes de usar na aula."
                  />
                  <span className="text-xs text-text-dim">
                    A IA só organiza o que você falou. Nomes, sistemas e prazos vêm da
                    sua transcrição; nada é pesquisado fora dela.
                  </span>
                </div>

                {material.trim() ? (
                  <details className="rounded-card border border-border bg-surface-raised p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-text">
                      Ver como o funcionário vai ler
                    </summary>
                    <div className="mt-4 rounded-card bg-surface p-4">
                      <MaterialRico conteudo={material} />
                    </div>
                  </details>
                ) : null}

                <div className="grid gap-2 border-t border-divider pt-4">
                  <button
                    type="button"
                    onClick={aplicar}
                    disabled={!material.trim() && !texto.trim()}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles size={16} aria-hidden="true" />
                    Usar na aula
                  </button>
                  <button
                    type="button"
                    onClick={limpar}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text-dim hover:bg-surface"
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    Gravar de novo
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
