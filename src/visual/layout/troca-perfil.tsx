import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Perfil } from "./navegacao";

const perfis: { id: Perfil; rotulo: string }[] = [
  { id: "gestor", rotulo: "Gestor" },
  { id: "funcionario", rotulo: "Funcionário" },
];

/**
 * Cada área abre em uma aba própria do navegador. A área atual fica marcada;
 * a outra abre em nova aba, com seu próprio nome e menu.
 */
export function TrocaPerfil({
  perfil,
  className,
}: {
  perfil: Perfil;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Áreas do app (a outra abre em nova aba)"
      className={cn(
        "flex rounded-pill border border-border bg-surface-raised p-1",
        className,
      )}
    >
      {perfis.map((p) => {
        const ativo = perfil === p.id;
        const classe = cn(
          "inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-pill px-3 text-xs font-semibold transition-colors motion-reduce:transition-none",
          ativo
            ? "bg-primary-soft text-primary-on-soft"
            : "text-text-dim hover:text-text",
        );

        if (ativo) {
          return (
            <span key={p.id} aria-current="page" className={classe}>
              {p.rotulo}
            </span>
          );
        }

        return (
          <a
            key={p.id}
            href={`/${p.id}`}
            target="_blank"
            rel="noopener noreferrer"
            title={`Abrir ${p.rotulo} em nova aba`}
            aria-label={`Abrir área do ${p.rotulo.toLowerCase()} em nova aba`}
            className={classe}
          >
            {p.rotulo}
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}
