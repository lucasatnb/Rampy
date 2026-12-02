import {
  ClipboardCheck,
  FileText,
  Play,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAcessibilidade } from "@/dados/acessibilidade";
import { AvaliacaoAulaView } from "@/components/componentes/avaliacao-aula";
import { LeitorVoz } from "@/components/componentes/leitor-voz";
import { MaterialRico } from "@/components/componentes/material-rico";
import { QuadrosAula } from "@/components/componentes/quadros-aula";
import { VideoAulaPlayer } from "@/components/componentes/video-aula";
import { formatarTempo } from "@/dados/transcricao";
import type { Aula, Trilha } from "@/dados/trilhas";

export function PreviaAula({
  trilha,
  aula,
  aberto,
  onOpenChange,
}: {
  trilha: Trilha;
  aula: Aula | null;
  aberto: boolean;
  onOpenChange: (aberto: boolean) => void;
}) {
  const preferencias = useAcessibilidade();

  return (
    <Sheet open={aberto} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-none border-border bg-surface p-0 sm:max-w-3xl"
      >
        {aula ? (
          <div className="flex h-full flex-col">
            <div className="border-b border-divider px-5 py-4 sm:px-8">
              <p className="text-xs font-medium text-text-dim">
                Prévia do funcionário · {trilha.nome}
              </p>
              <SheetTitle className="mt-1 font-display text-xl font-semibold text-text">
                {aula.titulo.trim() || "Aula sem título"}
              </SheetTitle>
            </div>
            <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-8">
              {aula.video?.url.trim() ? (
                <section className="space-y-3">
                  <TituloBloco icone={Play} texto="Vídeo da aula" />
                  <VideoAulaPlayer video={aula.video} />
                </section>
              ) : null}

              {aula.material?.conteudo.trim() ? (
                <section className="space-y-3">
                  <TituloBloco icone={FileText} texto="Material de leitura" />
                  <MaterialRico conteudo={aula.material.conteudo} />
                  <QuadrosAula quadros={aula.material.quadros} />
                  {aula.material.transcricao?.trim() ? (
                    <details
                      open={preferencias.sempreTranscricao}
                      className="rounded-card border border-border bg-surface-raised p-3"
                    >
                      <summary className="cursor-pointer text-sm font-semibold text-text">
                        Transcrição da explicação
                        {aula.material.duracaoSegundos
                          ? ` · ${formatarTempo(aula.material.duracaoSegundos)}`
                          : ""}
                      </summary>
                      <div className="mt-3 space-y-3">
                        <LeitorVoz
                          texto={aula.material.transcricao}
                          rotulo="Ouvir transcrição"
                        />
                        <p className="whitespace-pre-line text-sm leading-relaxed text-text-dim">
                          {aula.material.transcricao}
                        </p>
                      </div>
                    </details>
                  ) : null}
                </section>
              ) : null}

              {aula.avaliacao?.enunciado.trim() ? (
                <section className="space-y-3">
                  <TituloBloco icone={ClipboardCheck} texto="Avaliação" />
                  <AvaliacaoAulaView avaliacao={aula.avaliacao} />
                </section>
              ) : null}

              <p className="border-t border-divider pt-4 text-xs text-text-dim">
                Esta é a prévia. Na tela do funcionário, a aula aparece em “Minhas
                Trilhas” com o progresso salvo.
              </p>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function TituloBloco({
  icone: Icone,
  texto,
}: {
  icone: LucideIcon;
  texto: string;
}) {
  return (
    <h2 className="flex items-center gap-2 font-display text-base font-semibold text-text">
      <Icone size={18} className="text-primary" aria-hidden="true" />
      {texto}
    </h2>
  );
}
