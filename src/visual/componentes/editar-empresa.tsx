import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Building2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { campo } from "@/components/campo";
import {
  cnpjValido,
  emailValido,
  formatarCnpj,
  salvarEmpresaInfo,
  useEmpresaInfo,
} from "@/dados/empresa-info";

/** Formulário de nome, CNPJ e e-mail da empresa, aberto pelo botão Editar. */
export function EditarEmpresaSheet({
  aberto,
  onOpenChange,
  aoSalvar,
}: {
  aberto: boolean;
  onOpenChange: (aberto: boolean) => void;
  aoSalvar: () => void;
}) {
  const info = useEmpresaInfo();
  const [nome, setNome] = useState(info.nome);
  const [cnpj, setCnpj] = useState(info.cnpj);
  const [email, setEmail] = useState(info.email);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!aberto) return;
    setNome(info.nome);
    setCnpj(info.cnpj);
    setEmail(info.email);
    setErro("");
  }, [aberto, info]);

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    if (!nome.trim()) {
      setErro("Informe o nome da empresa.");
      return;
    }
    if (!cnpjValido(cnpj)) {
      setErro("O CNPJ precisa ter 14 números. Deixe em branco se não quiser informar.");
      return;
    }
    if (!emailValido(email)) {
      setErro("Informe um e-mail válido, como contato@suaempresa.com.");
      return;
    }
    salvarEmpresaInfo({
      nome: nome.trim(),
      cnpj: cnpj.trim(),
      email: email.trim(),
    });
    aoSalvar();
  }

  return (
    <Sheet open={aberto} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-none border-border bg-surface p-0 sm:max-w-md"
      >
        <form onSubmit={enviar} noValidate className="flex h-full flex-col">
          <div className="border-b border-divider px-5 py-4">
            <p className="flex items-center gap-2 text-xs font-medium text-text-dim">
              <Building2 size={14} aria-hidden="true" />
              Dados cadastrais
            </p>
            <SheetTitle className="mt-1 font-display text-xl font-semibold text-text">
              Editar informações da empresa
            </SheetTitle>
            <SheetDescription className="mt-1 text-sm text-text-dim">
              Esses dados aparecem para o gestor e na identificação da empresa.
            </SheetDescription>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <div className="grid gap-1.5">
              <label htmlFor="empresa-nome" className="text-sm font-medium text-text">
                Nome da empresa
              </label>
              <input
                id="empresa-nome"
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                autoComplete="organization"
                aria-invalid={!nome.trim()}
                className={campo}
                placeholder="Nome da sua empresa"
              />
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="empresa-cnpj" className="text-sm font-medium text-text">
                CNPJ
              </label>
              <input
                id="empresa-cnpj"
                value={cnpj}
                onChange={(evento) => setCnpj(formatarCnpj(evento.target.value))}
                inputMode="numeric"
                autoComplete="off"
                aria-invalid={!cnpjValido(cnpj)}
                aria-describedby="empresa-cnpj-ajuda"
                className={campo}
                placeholder="00.000.000/0000-00"
              />
              <p id="empresa-cnpj-ajuda" className="text-xs text-text-dim">
                Opcional. Se preencher, use os 14 números do CNPJ.
              </p>
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="empresa-email" className="text-sm font-medium text-text">
                E-mail de contato
              </label>
              <input
                id="empresa-email"
                type="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                autoComplete="email"
                aria-invalid={!emailValido(email)}
                className={campo}
                placeholder="contato@suaempresa.com"
              />
            </div>

            {erro ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-md bg-error-soft px-3 py-2 text-xs text-error-fg"
              >
                <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                {erro}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-divider px-5 py-4">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="inline-flex min-h-11 items-center rounded-pill border border-border px-4 text-sm font-semibold text-text hover:bg-surface-raised"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-pill bg-primary px-5 text-sm font-semibold text-primary-fg"
            >
              Salvar
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
