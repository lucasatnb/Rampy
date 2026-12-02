import { EarOff, ExternalLink, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { LeitorVoz } from "@/components/componentes/leitor-voz";
import { Interruptor } from "@/components/componentes/interruptor";
import {
  alternarAcessibilidade,
  restaurarAcessibilidade,
  useAcessibilidade,
} from "@/dados/acessibilidade";
import { lerTextoDaPagina } from "@/dados/leitura";
import type { Perfil } from "@/components/layout/navegacao";

export function PainelAcessibilidade({
  perfil,
  mostrarAtalho = true,
  aoFechar,
}: {
  perfil: Perfil;
  mostrarAtalho?: boolean;
  aoFechar?: () => void;
}) {
  const preferencias = useAcessibilidade();

  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-text-dim">
        Ajustes que valem para todo o app, tanto para o gestor quanto para o
        funcionário. Ficam salvos neste navegador.
      </p>

      <div className="grid gap-3">
        <Interruptor
          rotulo="Alto contraste"
          descricao="Textos, bordas e botões com contraste reforçado."
          ativo={preferencias.altoContraste}
          onChange={() => alternarAcessibilidade("altoContraste")}
        />
        <Interruptor
          rotulo="Texto maior"
          descricao="Aumenta a letra e o espaçamento de todas as telas."
          ativo={preferencias.textoGrande}
          onChange={() => alternarAcessibilidade("textoGrande")}
        />
        <Interruptor
          rotulo="Reduzir animações"
          descricao="Desliga transições, movimentos e o brilho de fundo."
          ativo={preferencias.reduzirAnimacoes}
          onChange={() => alternarAcessibilidade("reduzirAnimacoes")}
        />
        <Interruptor
          rotulo="Transcrições sempre abertas"
          descricao="Abre a transcrição das aulas sozinha, sem precisar clicar."
          ativo={preferencias.sempreTranscricao}
          onChange={() => alternarAcessibilidade("sempreTranscricao")}
        />
      </div>

      <section className="space-y-2">
        <h3 className="font-display text-sm font-semibold text-text">
          Leitura em voz alta
        </h3>
        <p className="text-xs leading-relaxed text-text-dim">
          A voz é gerada pelo seu próprio aparelho. Nenhum texto é enviado para
          fora.
        </p>
        <LeitorVoz texto={lerTextoDaPagina} rotulo="Ouvir esta página" />
      </section>

      <section className="rounded-card border border-border bg-surface-raised p-4">
        <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-text">
          <EarOff size={16} className="text-primary" aria-hidden="true" />
          Se você é surdo ou tem dificuldade de audição
        </h3>
        <ul className="mt-3 grid gap-2 text-xs leading-relaxed text-text-dim">
          <li>
            Toda explicação gravada pelo gestor tem transcrição em texto. A opção
            acima deixa essa transcrição já aberta.
          </li>
          <li>
            Nos vídeos do YouTube e do Vimeo, use o botão de legendas (CC) do
            próprio player.
          </li>
          <li>Nenhuma atividade da Rampy exige ouvir áudio para concluir.</li>
          <li>
            Pediu ajuda? O gestor pode gravar de novo mostrando a tela: os quadros
            e a transcrição ficam junto do material.
          </li>
        </ul>
      </section>

      <div className="flex flex-wrap items-center gap-2 border-t border-divider pt-4">
        <button
          type="button"
          onClick={restaurarAcessibilidade}
          className="inline-flex min-h-10 items-center gap-2 rounded-pill border border-border px-3 text-xs font-semibold text-text-dim hover:bg-surface-raised"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Restaurar padrão
        </button>
        {mostrarAtalho ? (
          <Link
            to={`/${perfil}/configuracoes?secao=acessibilidade`}
            onClick={aoFechar}
            className="inline-flex min-h-10 items-center gap-2 rounded-pill px-3 text-xs font-semibold text-text underline underline-offset-2 hover:bg-surface-raised"
          >
            Abrir nas configurações
            <ExternalLink size={13} aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
