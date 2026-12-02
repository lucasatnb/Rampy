import { useEffect, useState } from "react";
import { lerQuadro } from "@/dados/midia";
import { formatarTempo } from "@/dados/transcricao";
import type { QuadroAula } from "@/dados/trilhas";

export function QuadrosAula({ quadros }: { quadros?: QuadroAula[] }) {
  const chave = (quadros ?? []).map((item) => item.id).join(",");
  const [fontes, setFontes] = useState<Record<string, string>>({});

  useEffect(() => {
    let ativo = true;
    const criadas: string[] = [];
    const carregar = async () => {
      for (const id of chave.split(",").filter(Boolean)) {
        const imagem = await lerQuadro(id).catch(() => undefined);
        if (!ativo || !imagem) continue;
        const url = URL.createObjectURL(imagem);
        criadas.push(url);
        setFontes((atual) => ({ ...atual, [id]: url }));
      }
    };
    void carregar();
    return () => {
      ativo = false;
      criadas.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [chave]);

  if (!quadros?.length) return null;

  return (
    <section className="space-y-3">
      <h3 className="font-display text-sm font-semibold text-text">
        Quadros da explicação
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {quadros.map((quadro) => {
          const fonte = fontes[quadro.id];
          return (
            <figure
              key={quadro.id}
              className="overflow-hidden rounded-card border border-border bg-surface-raised"
            >
              {fonte ? (
                <img
                  src={fonte}
                  alt={`Tela da explicação em ${formatarTempo(quadro.tempo)}: ${quadro.legenda}`}
                  loading="lazy"
                  className="w-full border-b border-divider"
                />
              ) : (
                <div className="grid h-32 place-items-center border-b border-divider text-xs text-text-faint">
                  Imagem indisponível neste navegador
                </div>
              )}
              <figcaption className="px-3 py-2 text-xs leading-relaxed text-text-dim">
                <span className="font-mono text-text-faint">
                  {formatarTempo(quadro.tempo)}
                </span>{" "}
                {quadro.legenda}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="text-xs text-text-faint">
        Imagens capturadas da tela durante a explicação. O vídeo em si não fica
        guardado.
      </p>
    </section>
  );
}
