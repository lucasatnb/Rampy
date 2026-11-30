import { ExternalLink, Play } from "lucide-react";
import type { VideoAula } from "@/dados/trilhas";

type FonteVideo = {
  tipo: "youtube" | "vimeo" | "arquivo" | "link";
  src: string;
};

export function identificarVideo(url: string): FonteVideo | null {
  const limpa = url.trim();
  if (!limpa) return null;

  const youtube =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(
      limpa,
    );
  if (youtube) {
    return {
      tipo: "youtube",
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}`,
    };
  }

  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(limpa);
  if (vimeo) {
    return { tipo: "vimeo", src: `https://player.vimeo.com/video/${vimeo[1]}` };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(limpa)) {
    return { tipo: "arquivo", src: limpa };
  }

  return { tipo: "link", src: limpa };
}

export function VideoAulaPlayer({ video }: { video?: VideoAula }) {
  if (!video?.url.trim()) return null;
  const fonte = identificarVideo(video.url);
  if (!fonte) return null;

  return (
    <div className="grid gap-3">
      {fonte.tipo === "youtube" || fonte.tipo === "vimeo" ? (
        <iframe
          src={fonte.src}
          title={video.titulo.trim() || "Vídeo da aula"}
          allow="accelerometer; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="aspect-video w-full rounded-card border border-border bg-black"
        />
      ) : fonte.tipo === "arquivo" ? (
        <video
          controls
          src={fonte.src}
          className="w-full rounded-card border border-border bg-black"
        >
          Seu navegador não consegue reproduzir este vídeo.
        </video>
      ) : (
        <a
          href={fonte.src}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-card border border-border bg-surface-raised p-4 text-sm font-semibold text-text hover:bg-surface"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-on-soft">
            <Play size={18} fill="currentColor" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 truncate">
            {video.titulo.trim() || "Abrir vídeo"}
          </span>
          <ExternalLink size={16} className="shrink-0 text-text-dim" aria-hidden="true" />
        </a>
      )}
      {video.titulo.trim() || video.duracao.trim() ? (
        <p className="text-xs text-text-dim">
          {video.titulo.trim()}
          {video.titulo.trim() && video.duracao.trim() ? " · " : ""}
          {video.duracao.trim()}
        </p>
      ) : null}
    </div>
  );
}
