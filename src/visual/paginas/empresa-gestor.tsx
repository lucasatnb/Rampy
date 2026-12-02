import { useState } from "react";
import { Building2, Palette, Pencil } from "lucide-react";
import { empresa } from "@/dados/gestor-internas";
import { temPersonalizacao, useIdentidade } from "@/dados/empresa";
import { Cartao } from "@/components/componentes/cartao";
import { EstadoVazio } from "@/components/componentes/estado-vazio";
import { Filtros } from "@/components/componentes/filtros";
import { IdentidadeEmpresa } from "@/components/componentes/identidade-empresa";
import { PaginaInterna } from "@/components/componentes/pagina-interna";

const abas = [
  { id: "geral", rotulo: "Geral" },
  { id: "equipes", rotulo: "Equipes e Cargos" },
  { id: "permissoes", rotulo: "Permissões" },
  { id: "personalizacao", rotulo: "Personalização" },
  { id: "integracoes", rotulo: "Integrações" },
  { id: "plano", rotulo: "Plano" },
];

export function EmpresaGestor() {
  const [aba, setAba] = useState("geral");
  const identidade = useIdentidade();
  const personalizada = temPersonalizacao(identidade);

  return (
    <PaginaInterna
      perfil="gestor"
      titulo="Configurações da Empresa"
      subtitulo="Gerencie as informações, equipes e regras da sua organização."
    >
      <Filtros opcoes={abas} valor={aba} onChange={setAba} className="mb-4" />

      {aba === "personalizacao" ? (
        <IdentidadeEmpresa />
      ) : aba !== "geral" ? (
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
              <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg">
                <Pencil size={16} aria-hidden="true" /> Editar
              </button>
            }
          >
            <dl className="grid gap-4 text-sm">
              <div>
                <dt className="text-xs text-text-dim">Nome da empresa</dt>
                <dd className="font-medium text-text">{empresa.nome}</dd>
              </div>
              <div>
                <dt className="text-xs text-text-dim">CNPJ</dt>
                <dd className="font-medium text-text">{empresa.cnpj}</dd>
              </div>
              <div>
                <dt className="text-xs text-text-dim">E-mail de contato</dt>
                <dd className="font-medium text-text">{empresa.email}</dd>
              </div>
            </dl>
          </Cartao>

          <Cartao
            titulo="Identidade visual"
            icone={Palette}
            acao={
              <button
                type="button"
                onClick={() => setAba("personalizacao")}
                className="min-h-11 rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised"
              >
                Personalizar
              </button>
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
                    alt={`Logo de ${empresa.nome}`}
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
    </PaginaInterna>
  );
}
