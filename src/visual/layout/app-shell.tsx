import { useEffect, useState, type ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { temPersonalizacao, useIdentidade, variaveisDeIdentidade } from "@/dados/empresa";
import { Cabecalho } from "./cabecalho";
import type { Perfil } from "./navegacao";
import { Sidebar } from "./sidebar";

export function AppShell({
  perfil,
  children,
}: {
  perfil: Perfil;
  children: ReactNode;
}) {
  const [menuAberto, setMenuAberto] = useState(false);
  const identidade = useIdentidade();
  const personalizada = perfil === "funcionario" && temPersonalizacao(identidade);

  useEffect(() => {
    const raiz = document.documentElement;
    if (perfil !== "funcionario") {
      raiz.removeAttribute("data-empresa");
      Object.keys(variaveisDeIdentidade(identidade)).forEach((nome) =>
        raiz.style.removeProperty(nome),
      );
      return;
    }
    raiz.setAttribute("data-empresa", personalizada ? "personalizada" : "padrao");
    const variaveis = variaveisDeIdentidade(identidade);
    Object.entries(variaveis).forEach(([nome, valor]) =>
      raiz.style.setProperty(nome, valor),
    );
    return () => {
      raiz.removeAttribute("data-empresa");
      Object.keys(variaveis).forEach((nome) => raiz.style.removeProperty(nome));
    };
  }, [perfil, identidade, personalizada]);

  return (
    <div className="min-h-dvh bg-bg">
      <div className="ceu" aria-hidden="true" />
      <div className="relative flex">
        <aside className="sticky top-0 hidden h-dvh w-[220px] shrink-0 border-r border-divider lg:block">
          <Sidebar perfil={perfil} />
        </aside>

        <div className="min-w-0 flex-1">
          {personalizada ? (
            <div
              aria-hidden="true"
              className="h-1"
              style={{
                background: `linear-gradient(90deg, ${identidade.corPrincipal}, ${identidade.corSecundaria})`,
              }}
            />
          ) : null}
          <header className="vidro sticky top-0 z-20 border-b border-divider">
            <Cabecalho
              perfil={perfil}
              aoAbrirMenu={() => setMenuAberto(true)}
            />
          </header>
          <main className="mx-auto w-full max-w-[1220px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>

      <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
        <SheetContent side="left" className="w-[280px] border-border bg-sidebar p-0">
          <SheetTitle className="sr-only">Menu principal</SheetTitle>
          <Sidebar perfil={perfil} aoNavegar={() => setMenuAberto(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
