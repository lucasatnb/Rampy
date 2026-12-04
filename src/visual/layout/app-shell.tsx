import { useEffect, useState, type ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { PainelAcessibilidade } from "@/components/componentes/painel-acessibilidade";
import {
  aplicarAcessibilidade,
  useAcessibilidade,
} from "@/dados/acessibilidade";
import { temPersonalizacao, useIdentidade, variaveisDeIdentidade } from "@/dados/empresa";
import { TourDemo } from "@/components/componentes/tour-demo";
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
  const [acessibilidadeAberta, setAcessibilidadeAberta] = useState(false);
  const identidade = useIdentidade();
  const personalizada = perfil === "funcionario" && temPersonalizacao(identidade);
  const preferencias = useAcessibilidade();

  useEffect(() => {
    aplicarAcessibilidade(preferencias);
  }, [preferencias]);

  useEffect(() => {
    document.title =
      perfil === "gestor"
        ? "Rampy · Área do gestor"
        : "Rampy · Área do funcionário";
  }, [perfil]);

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
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-pill focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-fg"
      >
        Pular para o conteúdo
      </a>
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
              aoAbrirAcessibilidade={() => setAcessibilidadeAberta(true)}
            />
          </header>
          <main
            id="conteudo"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1220px] px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-8"
          >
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

      <Sheet open={acessibilidadeAberta} onOpenChange={setAcessibilidadeAberta}>
        <SheetContent
          side="right"
          className="w-full max-w-md border-border bg-surface p-0"
        >
          <div className="flex h-full flex-col">
            <div className="border-b border-divider px-5 py-4">
              <SheetTitle className="font-display text-lg font-semibold text-text">
                Acessibilidade
              </SheetTitle>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <PainelAcessibilidade
                perfil={perfil}
                aoFechar={() => setAcessibilidadeAberta(false)}
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <TourDemo />
    </div>
  );
}
