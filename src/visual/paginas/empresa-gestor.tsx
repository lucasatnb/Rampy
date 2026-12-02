import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Palette, Pencil } from "lucide-react";
import { temPersonalizacao, useIdentidade } from "@/dados/empresa";
import { useEmpresaInfo } from "@/dados/empresa-info";
import { Cartao } from "@/components/componentes/cartao";
import { EditarEmpresaSheet } from "@/components/componentes/editar-empresa";
import { EstadoVazio } from "@/components/componentes/estado-vazio";
import { Filtros } from "@/components/componentes/filtros";
import { PaginaInterna } from "@/components/componentes/pagina-interna";

const abas = [
  { id: "geral", rotulo: "Geral" },
  { id: "equipes", rotulo: "Equipes e Cargos" },
  { id: "permissoes", rotulo: "Permissões" },
  { id: "integracoes", rotulo: "Integrações" },
  { id: "plano", rotulo: "Plano" },
];

export function EmpresaGestor() {
  const [aba, setAba] = useState("geral");
  const [editando, setEditando] = useState(false);
  const [aviso, setAviso] = useState("");
  const info = useEmpresaInfo();
  const identidade = useIdentidade();
  const personalizada = temPersonalizacao(identidade);

  return (
    <PaginaInterna
      perfil="gestor"
      titulo="Configurações da Empresa"
      subtitulo="Gerencie as informações, equipes e regras da sua organização."
    >
      <Filtros opcoes={abas} valor={aba} onChange={setAba} className="mb-4" />

      {aviso ? (
        <p
          role="status"
          className="mb-4 rounded-md bg-success-soft px-3 py-2 text-sm font-medium text-success-fg"
        >
          {aviso}
        </p>
      ) : null}

      {aba !== "geral" ? (
        <EstadoVazio
          titulo={`${abas.find((a) => a.id === aba)?.rotulo ?? "Área"} em preparação`}
          descricao="Esta seção ainda não está disponível nesta versão."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Cartao
            titulo="Informações da empresa"
            icone={Building2}
            acao={
              <button
                type="button"
                onClick={() => {
                  setAviso("");
                  setEditando(true);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg"
              >
                <Pencil size={16} aria-hidden="true" /> Editar
              </button>
            }
          >
            <dl className="grid gap-4 text-sm">
              <div>
                <dt className="text-xs text-text-dim">Nome da empresa</dt>
                <dd className="font-medium text-text">{info.nome}</dd>
              </div>
              <div>
                <dt className="text-xs text-text-dim">CNPJ</dt>
                <dd className="font-medium text-text">
                  {info.cnpj || "Não informado"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-dim">E-mail de contato</dt>
                <dd className="font-medium text-text">{info.email}</dd>
              </div>
            </dl>
          </Cartao>

          <Cartao
            titulo="Identidade visual"
            icone={Palette}
            acao={
              <Link
                to="/gestor/configuracoes?secao=personalizacao"
                className="inline-flex min-h-11 items-center rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised"
              >
                Personalizar
              </Link>
            }
          >
            <p className="text-sm leading-relaxed text-text-dim">
              Logo e cores da empresa nos detalhes da área do funcionário.
            </p>
            <div className="mt-5 flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-icon border border-border bg-surface-raised">
                {identidade.logo ? (
                  <img
                    src={identidade.logo}
                    alt={`Logo de ${info.nome}`}
                    className="size-full object-contain p-1.5"
                  />
                ) : (
                  <Palette size={20} className="text-text-faint" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 text-sm">
                <p className="font-medium text-text">
                  {personalizada ? "Personalização ativa" : "Visual padrão da Rampy"}
                </p>
                <p className="mt-1 text-xs text-text-dim">
                  {personalizada
                    ? "Aplicada só na área dos funcionários."
                    : "Escolha a logo e as duas cores da empresa."}
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-text-dim">
              <span className="flex items-center gap-2">
                <span
                  className="size-6 rounded-md border border-border"
                  style={{ background: identidade.corPrincipal }}
                  aria-hidden="true"
                />
                {identidade.corPrincipal}
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="size-6 rounded-md border border-border"
                  style={{ background: identidade.corSecundaria }}
                  aria-hidden="true"
                />
                {identidade.corSecundaria}
              </span>
            </div>
          </Cartao>
        </div>
      )}

      <EditarEmpresaSheet
        aberto={editando}
        onOpenChange={setEditando}
        aoSalvar={() => {
          setEditando(false);
          setAviso("Informações da empresa atualizadas.");
        }}
      />
    </PaginaInterna>
  );
}
