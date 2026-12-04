import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { iniciarDemo } from "@/dados/demo";

/** Ponto de partida da demonstração de 50 s. */
export function DemoPagina() {
  useEffect(() => {
    const id = window.setTimeout(() => iniciarDemo(), 250);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="grid min-h-dvh place-items-center bg-[#04171b] px-6 text-white">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-3xl bg-gradient-to-br from-[#2FE3DE] to-[#12B5C9] text-[#04171b]">
          <ArrowUpRight size={28} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <p className="mt-4 font-display text-2xl font-bold tracking-tight">
          Rampy
        </p>
        <p className="mt-1 text-sm text-white/60">
          Preparando a demonstração de 50 segundos…
        </p>
      </div>
    </div>
  );
}
