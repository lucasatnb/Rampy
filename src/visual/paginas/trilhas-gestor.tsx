import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BarChart3, FileEdit, Layers, Play, Plus, Users } from "lucide-react";
import { CartaoTabela } from "@/components/componentes/cartao-tabela";
import { ChipEstado } from "@/components/componentes/chip-estado";
import { EstadoVazio } from "@/components/componentes/estado-vazio";
import { Filtros } from "@/components/componentes/filtros";
import { LinhaKpis } from "@/components/componentes/cartao-kpi";
import { PaginaInterna } from "@/components/componentes/pagina-interna";
import {
  contarBlocos,
  criarTrilha,
  formatarDataTrilha,
  useTrilhas,
} from "@/dados/trilhas";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function TrilhasGestor() {
  const navigate = useNavigate();
  const trilhas = useTrilhas();
  const [aba, setAba] = useState("todas");

  const ativas = trilhas.filter((t) => t.status === "Ativa");
  const rascunhos = trilhas.filter((t) => t.status === "Rascunho");
  const aulas = trilhas.reduce((total, t) => total + t.aulas.length, 0);
  const blocos = trilhas.reduce((total, t) => total + contarBlocos(t), 0);

  const visiveis = trilhas.filter((t) => {
    if (aba === "ativas") return t.status === "Ativa";
    if (aba === "rascunhos") return t.status === "Rascunho";
    return true;
  });

  const abas = [
    { id: "todas", rotulo: "Todas", contagem: trilhas.length },
    { id: "ativas", rotulo: "Ativas", contagem: ativas.length },
    { id: "rascunhos", rotulo: "Rascunhos", contagem: rascunhos.length },
  ];

  return (
    <PaginaInterna
      perfil="gestor"
      titulo="Trilhas de Treinamento"
      subtitulo="Monte aulas com vídeo, material escrito e avaliação para a sua equipe."
      acao={
        <button
          type="button"
          onClick={() => {
            const nova = criarTrilha();
            navigate(`/gestor/trilhas/${nova.id}`);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg hover:brightness-95 motion-reduce:transition-none"
        >
          <Plus size={18} aria-hidden="true" /> Nova trilha
        </button>
      }
    >
      <LinhaKpis
        itens={[
          { rotulo: "Trilhas ativas", valor: String(ativas.length), icone: Layers },
          { rotulo: "Em rascunho", valor: String(rascunhos.length), icone: FileEdit },
          { rotulo: "Aulas criadas", valor: String(aulas), icone: Play },
          { rotulo: "Blocos de aula", valor: String(blocos), icone: BarChart3 },
        ]}
      />

      <Filtros opcoes={abas} valor={aba} onChange={setAba} className="mb-4" />

      {visiveis.length === 0 ? (
        <EstadoVazio
          titulo="Nenhuma trilha por aqui"
          descricao="Crie a primeira trilha e adicione aulas com vídeo, material ou avaliação."
          acao={
            <button
              type="button"
              onClick={() => {
                const nova = criarTrilha();
                navigate(`/gestor/trilhas/${nova.id}`);
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg"
            >
              <Plus size={16} aria-hidden="true" /> Nova trilha
            </button>
          }
        />
      ) : (
        <CartaoTabela>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trilha</TableHead>
                <TableHead>Aulas</TableHead>
                <TableHead>Blocos</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Atualizada em</TableHead>
                <TableHead className="text-right">Abrir</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visiveis.map((trilha) => (
                <TableRow key={trilha.id}>
                  <TableCell>
                    <Link
                      to={`/gestor/trilhas/${trilha.id}`}
                      className="block font-medium text-text hover:underline"
                    >
                      {trilha.nome.trim() || "Nova trilha"}
                    </Link>
                    <span className="block text-xs text-text-dim">
                      {trilha.descricao.trim() || "Sem descrição"}
                    </span>
                  </TableCell>
                  <TableCell className="text-text-dim">{trilha.aulas.length}</TableCell>
                  <TableCell className="text-text-dim">{contarBlocos(trilha)}</TableCell>
                  <TableCell>
                    <ChipEstado status={trilha.status} />
                  </TableCell>
                  <TableCell className="text-text-dim">
                    {formatarDataTrilha(trilha.atualizadaEm)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      to={`/gestor/trilhas/${trilha.id}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border px-3 text-xs font-semibold text-text hover:bg-surface-raised"
                    >
                      <Users size={13} aria-hidden="true" /> Editar
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CartaoTabela>
      )}
    </PaginaInterna>
  );
}
