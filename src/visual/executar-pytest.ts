type Pyodide = {
  loadPackage: (nome: string) => Promise<void>;
  pyimport: (nome: string) => {
    install: (pacote: string) => Promise<void>;
  };
  FS: {
    writeFile: (caminho: string, conteudo: string) => void;
  };
  runPython: (codigo: string) => unknown;
  runPythonAsync: (codigo: string) => Promise<unknown>;
  setStdout: (opcoes: { batched: (texto: string) => void }) => void;
  setStderr: (opcoes: { batched: (texto: string) => void }) => void;
};

declare global {
  interface Window {
    loadPyodide?: (opcoes: { indexURL: string }) => Promise<Pyodide>;
  }
}

const BASE = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/";
const DIRETORIO = "/home/pyodide/projeto";
let carregamento: Promise<Pyodide> | null = null;

function carregarScript() {
  if (window.loadPyodide) return Promise.resolve();
  return new Promise<void>((resolver, rejeitar) => {
    const existente = document.querySelector<HTMLScriptElement>(
      "script[data-pyodide]",
    );
    const script = existente ?? document.createElement("script");
    const aoCarregar = () => resolver();
    const aoFalhar = () =>
      rejeitar(new Error("Não foi possível carregar o Python neste navegador."));
    script.addEventListener("load", aoCarregar, { once: true });
    script.addEventListener("error", aoFalhar, { once: true });
    if (!existente) {
      script.src = `${BASE}pyodide.js`;
      script.dataset.pyodide = "true";
      document.head.appendChild(script);
    }
  });
}

async function carregarPyodide() {
  if (!carregamento) {
    carregamento = (async () => {
      await carregarScript();
      const iniciar = window.loadPyodide;
      if (!iniciar) throw new Error("O Python não ficou disponível neste navegador.");
      const py = await iniciar({ indexURL: BASE });
      await py.loadPackage("micropip");
      const micropip = py.pyimport("micropip");
      await micropip.install("pytest");
      return py;
    })().catch((erro: unknown) => {
      carregamento = null;
      throw erro;
    });
  }
  return carregamento;
}

export type ResultadoTestes = {
  sucesso: boolean;
  saida: string;
};

export async function rodarTestesPython(
  codigo: string,
  testes: string,
): Promise<ResultadoTestes> {
  const py = await carregarPyodide();

  py.runPython(`
import os, shutil
shutil.rmtree("${DIRETORIO}", ignore_errors=True)
os.makedirs("${DIRETORIO}", exist_ok=True)
`);
  py.FS.writeFile(`${DIRETORIO}/solucao.py`, codigo);
  py.FS.writeFile(`${DIRETORIO}/test_solucao.py`, testes);

  let saida = "";
  py.setStdout({
    batched: (texto) => {
      saida += `${texto}\n`;
    },
  });
  py.setStderr({
    batched: (texto) => {
      saida += `${texto}\n`;
    },
  });

  const codigoSaida = await py.runPythonAsync(`
import sys
import pytest
sys.path.insert(0, "${DIRETORIO}")
pytest.main(["${DIRETORIO}/test_solucao.py", "-q", "-p", "no:cacheprovider"])
`);

  const numero = Number(codigoSaida);
  return {
    sucesso: numero === 0,
    saida:
      saida.trim() ||
      (numero === 0
        ? "Todos os testes passaram."
        : "Os testes falharam, mas não mostraram detalhes."),
  };
}
