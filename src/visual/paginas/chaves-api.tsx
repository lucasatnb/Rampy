import { ChavesIA } from "@/components/componentes/chaves-ia";
import { PaginaInterna } from "@/components/componentes/pagina-interna";

export function ChavesApi() {
  return (
    <PaginaInterna
      perfil="gestor"
      titulo="Chaves de API"
      subtitulo="Conecte as contas de IA usadas pela Rampy para gerar materiais e transcrever gravações."
    >
      <ChavesIA />
    </PaginaInterna>
  );
}
