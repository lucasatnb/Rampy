import { blocosBmc } from "@/dados/bmc";
import { Cartao } from "@/components/componentes/cartao";
import { PaginaInterna } from "@/components/componentes/pagina-interna";

export function BmcGestor() {
  return (
    <PaginaInterna
      perfil="gestor"
      titulo="BMC"
      subtitulo="O modelo de negócio da Rampy resumido em nove blocos."
    >
      <p className="mb-5 rounded-card border border-border bg-surface-raised px-4 py-3 text-sm text-text-dim">
        Este canvas é um retrato atual do produto e pode evoluir conforme a plataforma cresce.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {blocosBmc.map((bloco, indice) => (
          <Cartao
            key={bloco.id}
            titulo={bloco.titulo}
            icone={bloco.icone}
            className="flex flex-col"
          >
            <span
              className={`mb-4 inline-flex w-fit rounded-pill px-3 py-1 text-xs font-semibold ${bloco.cor}`}
            >
              Bloco {indice + 1}
            </span>
            <ul className="flex-1 space-y-3 text-sm text-text-dim">
              {bloco.itens.map((item) => (
                <li key={item} className="flex gap-2">
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Cartao>
        ))}
      </div>
    </PaginaInterna>
  );
}
