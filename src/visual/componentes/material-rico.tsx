import type { ReactNode } from "react";
import { LeitorVoz } from "@/components/componentes/leitor-voz";
import { cn } from "@/lib/utils";

function inline(texto: string): ReactNode[] {
  const partes: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let ultimo = 0;
  let chave = 0;
  let encontrado: RegExpExecArray | null;

  while ((encontrado = regex.exec(texto))) {
    if (encontrado.index > ultimo) partes.push(texto.slice(ultimo, encontrado.index));
    const token = encontrado[0];
    chave += 1;
    if (token.startsWith("**")) {
      partes.push(
        <strong key={chave} className="font-semibold text-text">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("`")) {
      partes.push(
        <code
          key={chave}
          className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-[12px] text-text"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (link) {
        partes.push(
          <a
            key={chave}
            href={link[2]}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary-on-soft underline underline-offset-2"
          >
            {link[1]}
          </a>,
        );
      } else {
        partes.push(token);
      }
    } else {
      partes.push(
        <em key={chave} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    }
    ultimo = encontrado.index + token.length;
  }

  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

export function MaterialRico({
  conteudo,
  className,
}: {
  conteudo: string;
  className?: string;
}) {
  const linhas = conteudo.replace(/\r\n/g, "\n").split("\n");
  const blocos: ReactNode[] = [];
  let paragrafo: string[] = [];
  let lista: { tipo: "ul" | "ol"; itens: string[] } | null = null;
  let citacao: string[] = [];
  let codigo: string[] | null = null;
  let chave = 0;

  const novoBloco = (bloco: ReactNode) => {
    chave += 1;
    blocos.push(<div key={chave}>{bloco}</div>);
  };

  const fecharParagrafo = () => {
    if (!paragrafo.length) return;
    novoBloco(<p>{inline(paragrafo.join(" "))}</p>);
    paragrafo = [];
  };

  const fecharLista = () => {
    if (!lista) return;
    const itens = lista.itens.map((item, indice) => (
      <li key={indice} className="pl-1">
        {inline(item)}
      </li>
    ));
    novoBloco(
      lista.tipo === "ul" ? (
        <ul className="list-disc space-y-1.5 pl-5">{itens}</ul>
      ) : (
        <ol className="list-decimal space-y-1.5 pl-5">{itens}</ol>
      ),
    );
    lista = null;
  };

  const fecharCitacao = () => {
    if (!citacao.length) return;
    novoBloco(
      <blockquote className="border-l-2 border-primary/60 bg-primary-soft/40 px-4 py-3 text-sm italic text-text">
        {inline(citacao.join(" "))}
      </blockquote>,
    );
    citacao = [];
  };

  const fecharTudo = () => {
    fecharParagrafo();
    fecharLista();
    fecharCitacao();
  };

  for (const linha of linhas) {
    const texto = linha.trimEnd();

    if (codigo) {
      if (texto.trim().startsWith("```")) {
        novoBloco(
          <pre className="overflow-x-auto rounded-card border border-border bg-surface-raised p-4 font-mono text-xs leading-relaxed text-text">
            <code>{codigo.join("\n")}</code>
          </pre>,
        );
        codigo = null;
      } else {
        codigo.push(linha);
      }
      continue;
    }

    if (texto.trim().startsWith("```")) {
      fecharTudo();
      codigo = [];
      continue;
    }

    if (!texto.trim()) {
      fecharTudo();
      continue;
    }

    if (texto.startsWith("# ")) {
      fecharTudo();
      novoBloco(
        <h2 className="font-display text-lg font-semibold text-text">
          {inline(texto.slice(2))}
        </h2>,
      );
      continue;
    }

    if (texto.startsWith("## ")) {
      fecharTudo();
      novoBloco(
        <h2 className="font-display text-lg font-semibold text-text">
          {inline(texto.slice(3))}
        </h2>,
      );
      continue;
    }

    if (texto.startsWith("### ")) {
      fecharTudo();
      novoBloco(
        <h3 className="font-display text-base font-semibold text-text">
          {inline(texto.slice(4))}
        </h3>,
      );
      continue;
    }

    if (texto.trim() === "---") {
      fecharTudo();
      novoBloco(<hr className="border-divider" />);
      continue;
    }

    if (texto.startsWith("> ")) {
      fecharParagrafo();
      fecharLista();
      citacao.push(texto.slice(2));
      continue;
    }

    const itemUl = /^[-*]\s+(.*)$/.exec(texto);
    if (itemUl) {
      fecharParagrafo();
      fecharCitacao();
      if (!lista || lista.tipo !== "ul") {
        fecharLista();
        lista = { tipo: "ul", itens: [] };
      }
      lista.itens.push(itemUl[1]);
      continue;
    }

    const itemOl = /^\d+\.\s+(.*)$/.exec(texto);
    if (itemOl) {
      fecharParagrafo();
      fecharCitacao();
      if (!lista || lista.tipo !== "ol") {
        fecharLista();
        lista = { tipo: "ol", itens: [] };
      }
      lista.itens.push(itemOl[1]);
      continue;
    }

    fecharLista();
    fecharCitacao();
    paragrafo.push(texto.trim());
  }

  if (codigo) {
    fecharTudo();
    novoBloco(
      <pre className="overflow-x-auto rounded-card border border-border bg-surface-raised p-4 font-mono text-xs leading-relaxed text-text">
        <code>{codigo.join("\n")}</code>
      </pre>,
    );
  }
  fecharTudo();

  if (!conteudo.trim()) {
    return (
      <p className={cn("text-sm text-text-dim", className)}>
        Nenhum material escrito nesta aula ainda.
      </p>
    );
  }

  return (
    <div
      className={cn(
        "space-y-3.5 text-sm leading-relaxed text-text-dim",
        "[&_ul]:text-text-dim [&_ol]:text-text-dim",
        className,
      )}
    >
      <LeitorVoz texto={conteudo} rotulo="Ouvir material" />
      {blocos}
    </div>
  );
}
