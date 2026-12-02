import { useState } from "react";
import { CheckCircle2, Layers, Play, TrendingUp } from "lucide-react";
import { AulaFuncionario } from "@/components/componentes/aula-funcionario";
import { EstadoVazio } from "@/components/componentes/estado-vazio";
import { Filtros } from "@/components/componentes/filtros";
import { LinhaKpis } from "@/components/componentes/cartao-kpi";
import { PaginaInterna } from "@/components/componentes/pagina-interna";
import { BarraProgresso } from "@/components/componentes/progresso";
import { useProgresso } from "@/dados/progresso";
import { formatarDataTrilha, useTrilhas, type Aula, type Trilha } from "@/dados/trilhas";

export function MinhasTrilhas() {
  const trilhas = useTrilhas().filter((trilha) => trilha.status === "Ativa");
  const progresso = useProgresso();
  const [trilhaAberta, setTrilhaAberta] = useState<Trilha | null>(null);
  const [aulaAberta, setAulaAberta] = useState<Aula | null>(null);
  const [painelAberto, setPainelAberto] = useState(false);

  const itens = [...trilhas]
    .sort((a, b) => b.atualizadaEm.localeCompare(a.atualizadaEm))
    .map((trilha) => {
      const total = trilha.aulas.length;
      const concluidas = trilha.aulas.filter((aula) =>
        progresso.concluidas.includes(aula.id),
      ).length;
      const percentual = total ? Math.round((concluidas / total) * 100) : 0;
      const proxima =
        trilha.aulas.find((aula) => !progresso.concluidas.includes(aula.id)) ??
        null;
      return { trilha, total, concluidas, percentual, proxima };
    });

  const concluidas = itens.filter((item) => item.percentual === 100).length;
  const naoIniciadas = itens.filter((item) => item.concluidas === 0).length;
  const emAndamento = itens.length - concluidas - naoIniciadas;
  const progressoMedio = itens.length
    ? Math.round(
        itens.reduce((soma, item) => soma + item.percentual, 0) / itens.length,
      )
    : 0;
  const [aba, setAba] = useState(() =>
    emAndamento > 0
      ? "andamento"
      : naoIniciadas > 0
        ? "nao-iniciadas"
        : "concluidas",
  );

  const abas = [
    { id: "andamento", rotulo: "Em andamento", contagem: emAndamento },
    { id: "concluidas", rotulo: "Concluídas", contagem: concluidas },
    { id: "nao-iniciadas", rotulo: "Não iniciadas", contagem: naoIniciadas },
  ];

  const visiveis = itens.filter((item) => {
    if (aba === "concluidas") return item.percentual === 100;
    if (aba === "nao-iniciadas") return item.concluidas === 0;
    return item.percentual < 100 && item.concluidas > 0;
  });

  function abrirTrilha(trilha: Trilha) {
    const pendente =
      trilha.aulas.find((aula) => !progresso.concluidas.includes(aula.id)) ??
      trilha.aulas[0] ??
      null;
    setTrilhaAberta(trilha);
    setAulaAberta(pendente);
    setPainelAberto(Boolean(pendente));
  }

  return (
    <PaginaInterna
      perfil="funcionario"
      titulo="Minhas Trilhas"
      subtitulo="Acompanhe suas trilhas de aprendizado, avance nas etapas e desenvolva novas competências."
    >
      <LinhaKpis
        itens={[
          { rotulo: "Trilhas disponíveis", valor: String(itens.length), icone: Layers },
          {
            rotulo: "Progresso médio",
            valor: `${progressoMedio}%`,
            icone: TrendingUp,
          },
          {
            rotulo: "Trilhas concluídas",
            valor: String(concluidas),
            icone: CheckCircle2,
          },
        ]}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Filtros opcoes={abas} valor={aba} onChange={setAba} />
        <span className="text-sm text-text-dim">Mais recentes</span>
      </div>

      {itens.length === 0 ? (
        <EstadoVazio
          titulo="Nenhuma trilha publicada ainda"
          descricao="Quando o gestor ativar uma trilha, ela aparece aqui para você começar."
        />
      ) : visiveis.length === 0 ? (
        <EstadoVazio
          titulo={
            aba === "concluidas"
              ? "Nenhuma trilha concluída por enquanto"
              : aba === "nao-iniciadas"
                ? "Você já começou todas as trilhas"
                : "Nenhuma trilha em andamento"
          }
          descricao={
            aba === "concluidas"
              ? "Continue de onde parou para concluir sua primeira trilha."
              : aba === "andamento"
                ? "Abra a aba “Não iniciadas” para começar uma trilha."
                : "Escolha uma trilha na lista para começar ou continuar."
          }
        />
      ) : (
        <div className="grid gap-4">
          {visiveis.map(({ trilha, total, concluidas: feitas, percentual, proxima }) => (
            <article
              key={trilha.id}
              className="sombra-card grid gap-5 rounded-card border border-border bg-surface p-5 lg:grid-cols-[1fr_auto]"
            >
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                <span className="grid h-20 w-full shrink-0 place-items-center rounded-icon bg-track sm:w-28">
                  <Layers size={32} className="text-primary" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-semibold text-text">
                    {trilha.nome}
                  </h2>
                  <p className="text-sm text-text-dim">
                    {trilha.descricao || "Trilha de aprendizagem"}
                  </p>
                  <p className="mt-1 text-xs text-text-dim">
                    {total} {total === 1 ? "aula" : "aulas"} ·{" "}
                    {formatarDataTrilha(trilha.atualizadaEm)}
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <BarraProgresso valor={percentual} />
                    <span className="text-sm font-semibold tabular-nums">
                      {percentual}%
                    </span>
                  </div>
                  <div className="mt-4 border-t border-divider pt-3 text-sm">
                    <span className="block text-xs text-text-dim">
                      {percentual === 100 ? "Trilha concluída" : "Próxima aula"}
                    </span>
                    <span className="font-medium text-text">
                      {percentual === 100
                        ? "Você pode revisar as aulas quando quiser."
                        : proxima?.titulo.trim() || "Conteúdo da trilha"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => abrirTrilha(trilha)}
                disabled={total === 0}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-primary-soft px-6 text-sm font-semibold text-primary-on-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play size={16} fill="currentColor" aria-hidden="true" />
                {percentual === 100
                  ? "Revisar"
                  : feitas === 0
                    ? "Começar"
                    : "Continuar"}
              </button>
            </article>
          ))}
        </div>
      )}

      <AulaFuncionario
        trilha={trilhaAberta}
        aula={aulaAberta}
        aberto={painelAberto}
        onOpenChange={setPainelAberto}
        onSelecionarAula={setAulaAberta}
      />
    </PaginaInterna>
  );
}
