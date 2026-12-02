import { useRef, useState, type ChangeEvent } from "react";
import { Check, ImageUp, Palette, RotateCcw, Trash2 } from "lucide-react";
import { campo } from "@/components/campo";
import { Cartao } from "@/components/componentes/cartao";
import {
  corDeTextoSobre,
  corValida,
  identidadePadrao,
  redimensionarLogo,
  restaurarIdentidade,
  salvarIdentidade,
  temPersonalizacao,
  useIdentidade,
} from "@/dados/empresa";
import { useEmpresaInfo } from "@/dados/empresa-info";
import { cn } from "@/lib/utils";

function Aviso({ children }: { children: string }) {
  return (
    <p
      role="status"
      className="rounded-md bg-success-soft px-3 py-2 text-xs font-medium text-success-fg"
    >
      {children}
    </p>
  );
}

export function IdentidadeEmpresa() {
  const salva = useIdentidade();
  const info = useEmpresaInfo();
  const [logo, setLogo] = useState(salva.logo);
  const [principal, setPrincipal] = useState(salva.corPrincipal);
  const [secundaria, setSecundaria] = useState(salva.corSecundaria);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const arquivo = useRef<HTMLInputElement>(null);

  const coresOk = corValida(principal) && corValida(secundaria);

  async function escolherLogo(evento: ChangeEvent<HTMLInputElement>) {
    const selecionado = evento.target.files?.[0];
    evento.target.value = "";
    if (!selecionado) return;
    setErro("");
    setAviso("");
    setCarregando(true);
    try {
      setLogo(await redimensionarLogo(selecionado));
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível usar essa imagem.",
      );
    } finally {
      setCarregando(false);
    }
  }

  function salvar() {
    setErro("");
    setAviso("");
    if (!coresOk) {
      setErro("Use cores no formato #RRGGBB, por exemplo #22D3D8.");
      return;
    }
    salvarIdentidade({ logo, corPrincipal: principal, corSecundaria: secundaria });
    setAviso("Personalização salva. A área dos funcionários já está atualizada.");
  }

  function restaurar() {
    restaurarIdentidade();
    setLogo(undefined);
    setPrincipal(identidadePadrao.corPrincipal);
    setSecundaria(identidadePadrao.corSecundaria);
    setErro("");
    setAviso("Personalização removida. A área dos funcionários voltou ao padrão da Rampy.");
  }

  function tirarLogo() {
    setLogo(undefined);
    setErro("");
    setAviso("");
  }

  const ativa = temPersonalizacao(salva);

  return (
    <div className="grid gap-4">
      <Cartao
        titulo="Identidade visual"
        icone={Palette}
        acao={
          <span
            className={cn(
              "rounded-pill px-3 py-1 text-xs font-semibold",
              ativa
                ? "bg-success-soft text-success-fg"
                : "border border-border text-text-dim",
            )}
          >
            {ativa ? "Em uso na área do funcionário" : "Ainda não personalizada"}
          </span>
        }
      >
        <p className="text-sm leading-relaxed text-text-dim">
          Coloque a logo e as cores da sua empresa nos detalhes da área do
          funcionário. O painel do gestor continua com o visual da Rampy.
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_260px]">
          <div className="grid gap-5">
            <div className="grid gap-2">
              <span className="text-sm font-medium text-text">Logo da empresa</span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-icon border border-border bg-surface-raised">
                  {logo ? (
                    <img
                      src={logo}
                      alt={`Prévia da logo de ${info.nome}`}
                      className="size-full object-contain p-1.5"
                    />
                  ) : (
                    <ImageUp size={20} className="text-text-faint" aria-hidden="true" />
                  )}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => arquivo.current?.click()}
                    disabled={carregando}
                    className="min-h-11 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised disabled:opacity-50"
                  >
                    {carregando ? "Preparando…" : logo ? "Trocar logo" : "Escolher logo"}
                  </button>
                  {logo ? (
                    <button
                      type="button"
                      onClick={tirarLogo}
                      className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text-dim hover:bg-surface-raised"
                    >
                      <Trash2 size={15} aria-hidden="true" /> Remover
                    </button>
                  ) : null}
                </div>
                <input
                  ref={arquivo}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={escolherLogo}
                />
              </div>
              <p className="text-xs text-text-dim">
                PNG, JPG, WEBP ou SVG até 4 MB. A Rampy reduz a imagem e guarda só
                neste navegador.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Cor principal</span>
                <span className="flex items-center gap-2">
                  <input
                    type="color"
                    value={corValida(principal) ? principal : identidadePadrao.corPrincipal}
                    onChange={(evento) => {
                      setPrincipal(evento.target.value.toUpperCase());
                      setAviso("");
                    }}
                    aria-label="Escolher cor principal"
                    className="size-11 shrink-0 cursor-pointer rounded-md border border-input bg-surface-raised p-1"
                  />
                  <input
                    className={campo}
                    value={principal}
                    maxLength={7}
                    spellCheck={false}
                    aria-label="Código da cor principal"
                    onChange={(evento) => {
                      setPrincipal(evento.target.value.toUpperCase());
                      setAviso("");
                    }}
                    aria-invalid={!corValida(principal)}
                  />
                </span>
              </label>

              <label className="grid gap-2 text-sm">
                <span className="font-medium text-text">Cor secundária</span>
                <span className="flex items-center gap-2">
                  <input
                    type="color"
                    value={
                      corValida(secundaria) ? secundaria : identidadePadrao.corSecundaria
                    }
                    onChange={(evento) => {
                      setSecundaria(evento.target.value.toUpperCase());
                      setAviso("");
                    }}
                    aria-label="Escolher cor secundária"
                    className="size-11 shrink-0 cursor-pointer rounded-md border border-input bg-surface-raised p-1"
                  />
                  <input
                    className={campo}
                    value={secundaria}
                    maxLength={7}
                    spellCheck={false}
                    aria-label="Código da cor secundária"
                    onChange={(evento) => {
                      setSecundaria(evento.target.value.toUpperCase());
                      setAviso("");
                    }}
                    aria-invalid={!corValida(secundaria)}
                  />
                </span>
              </label>
            </div>

            <p className="text-xs text-text-dim">
              A cor secundária aparece no detalhe do topo. O texto sobre as cores se
              ajusta sozinho para continuar legível.
            </p>

            {erro ? (
              <p role="alert" className="text-xs font-medium text-error-fg">
                {erro}
              </p>
            ) : null}
            {aviso ? <Aviso>{aviso}</Aviso> : null}

            <div className="flex flex-col gap-2 border-t border-divider pt-4 sm:flex-row-reverse sm:items-center sm:justify-start">
              <button
                type="button"
                onClick={salvar}
                disabled={!coresOk || carregando}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Check size={16} aria-hidden="true" />
                Salvar personalização
              </button>
              <button
                type="button"
                onClick={restaurar}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-text-dim hover:bg-surface-raised"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Restaurar padrão
              </button>
            </div>
          </div>

          <div className="grid content-start gap-2">
            <span className="text-xs font-semibold tracking-wide text-text-dim uppercase">
              Prévia do funcionário
            </span>
            <div className="overflow-hidden rounded-card border border-border bg-bg">
              <div
                className="h-1.5"
                style={{
                  background: coresOk
                    ? `linear-gradient(90deg, ${principal}, ${secundaria})`
                    : undefined,
                }}
              />
              <div className="p-4">
                <div className="flex items-center gap-2.5">
                  {logo ? (
                    <img
                      src={logo}
                      alt=""
                      className="size-9 shrink-0 rounded-icon border border-divider bg-surface object-contain p-1"
                    />
                  ) : (
                    <span className="grid size-9 shrink-0 place-items-center rounded-icon border border-dashed border-border text-[9px] font-semibold text-text-faint">
                      logo
                    </span>
                  )}
                  <span className="min-w-0 truncate font-display text-sm font-bold text-text">
                    {info.nome}
                  </span>
                </div>
                <div
                  className="mt-4 rounded-pill px-3 py-2 text-xs font-semibold text-text"
                  style={{
                    background: coresOk
                      ? `color-mix(in srgb, ${principal} 14%, var(--surface))`
                      : undefined,
                  }}
                >
                  Início
                </div>
                <div className="mt-1 px-3 py-2 text-xs text-text-dim">Minhas trilhas</div>
                <div
                  className="mt-4 inline-flex rounded-pill px-3 py-1 text-[11px] font-semibold"
                  style={{
                    background: coresOk ? principal : undefined,
                    color: coresOk ? corDeTextoSobre(principal) : undefined,
                  }}
                >
                  Funcionário
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-text-dim">
              O topo colorido, a navegação e o selo usam as cores escolhidas. Nada
              muda nas telas do gestor.
            </p>
          </div>
        </div>
      </Cartao>
    </div>
  );
}
