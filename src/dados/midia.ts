/**
 * Guarda as imagens (quadros) das gravações fora do localStorage.
 * localStorage tem ~5 MB e viraria gargalo; aqui cada quadro é um Blob.
 */
const BANCO = "rampy_midia";
const VERSAO = 1;
const LOJA = "quadros";

let conexao: Promise<IDBDatabase> | null = null;

function abrir(): Promise<IDBDatabase> {
  if (!conexao) {
    conexao = new Promise((resolver, rejeitar) => {
      if (typeof indexedDB === "undefined") {
        rejeitar(new Error("Este navegador não guarda imagens de gravação."));
        return;
      }
      const pedido = indexedDB.open(BANCO, VERSAO);
      pedido.onupgradeneeded = () => {
        const banco = pedido.result;
        if (!banco.objectStoreNames.contains(LOJA)) banco.createObjectStore(LOJA);
      };
      pedido.onsuccess = () => resolver(pedido.result);
      pedido.onerror = () =>
        rejeitar(pedido.error ?? new Error("Não foi possível abrir as imagens."));
    });
  }
  return conexao;
}

function operar<T>(
  modo: IDBTransactionMode,
  acao: (loja: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return abrir().then(
    (banco) =>
      new Promise<T>((resolver, rejeitar) => {
        const transacao = banco.transaction(LOJA, modo);
        const pedido = acao(transacao.objectStore(LOJA));
        pedido.onsuccess = () => resolver(pedido.result);
        pedido.onerror = () =>
          rejeitar(pedido.error ?? new Error("Falha ao guardar a imagem."));
      }),
  );
}

export function salvarQuadro(id: string, imagem: Blob) {
  return operar("readwrite", (loja) => loja.put(imagem, id));
}

export function lerQuadro(id: string) {
  return operar<Blob | undefined>("readonly", (loja) => loja.get(id));
}

export async function apagarQuadros(ids: string[]) {
  for (const id of ids) {
    try {
      await operar("readwrite", (loja) => loja.delete(id));
    } catch {
      // imagem já ausente: nada a fazer
    }
  }
}
