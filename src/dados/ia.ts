import { configuracaoIA, type ModeloIA } from "@/dados/chaves-ia";

export type RespostaIA = { texto: string; modelo: ModeloIA };

async function chamarGoogle(
  modelo: ModeloIA,
  chave: string,
  sistema: string,
  prompt: string,
) {
  let resposta: Response;
  try {
    resposta = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelo.id}:generateContent?key=${encodeURIComponent(chave)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sistema }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 2600 },
        }),
      },
    );
  } catch {
    throw new Error(
      "Não foi possível falar com o Google. Confira a internet e a chave em Configurações.",
    );
  }
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const detalhe = dados?.error?.message;
    throw new Error(
      detalhe ? `O Google recusou a chamada: ${detalhe}` : "O Google recusou a chamada.",
    );
  }
  const partes = dados?.candidates?.[0]?.content?.parts;
  return Array.isArray(partes)
    ? partes.map((parte: { text?: string }) => parte?.text ?? "").join("")
    : "";
}

async function chamarNvidia(
  modelo: ModeloIA,
  chave: string,
  sistema: string,
  prompt: string,
) {
  let resposta: Response;
  try {
    resposta = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${chave}`,
      },
      body: JSON.stringify({
        model: modelo.id,
        messages: [
          { role: "system", content: sistema },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 2600,
      }),
    });
  } catch {
    throw new Error(
      "Não foi possível falar com a NVIDIA. O navegador pode ter bloqueado a chamada direta (CORS); tente o Google ou use um proxy no servidor.",
    );
  }
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const detalhe = dados?.error?.message ?? dados?.detail;
    throw new Error(
      detalhe ? `A NVIDIA recusou a chamada: ${detalhe}` : "A NVIDIA recusou a chamada.",
    );
  }
  return dados?.choices?.[0]?.message?.content ?? "";
}

export async function gerarTexto({
  sistema,
  prompt,
}: {
  sistema: string;
  prompt: string;
}): Promise<RespostaIA> {
  const { modelo, chave } = configuracaoIA();
  const texto =
    modelo.provedor === "google"
      ? await chamarGoogle(modelo, chave, sistema, prompt)
      : await chamarNvidia(modelo, chave, sistema, prompt);
  if (!texto.trim()) throw new Error("O modelo respondeu vazio. Tente de novo.");
  return { texto: texto.trim(), modelo };
}

export function gerarMaterialDaAula({
  trilha,
  aula,
  briefing,
}: {
  trilha: string;
  aula: string;
  briefing: string;
}) {
  const sistema =
    "Você escreve materiais de treinamento corporativo em português do Brasil, com linguagem clara e sem jargão desnecessário. Nunca use emojis.";
  const prompt = [
    `Trilha: ${trilha}`,
    `Aula: ${aula}`,
    briefing.trim()
      ? `O que o material precisa cobrir: ${briefing.trim()}`
      : "Cubra o essencial do tema da aula.",
    "",
    "Escreva um material em Markdown para o funcionário estudar sozinho.",
    "Regras:",
    "- Comece com um parágrafo curto de contexto (sem repetir o título).",
    "- Use 3 a 5 seções com subtítulos (##).",
    "- Use listas quando ajudar a escanear o conteúdo.",
    "- Inclua um exemplo prático ou uma situação do dia a dia.",
    "- Termine com um resumo de 2 ou 3 frases.",
    "- Entre 350 e 600 palavras.",
    "- Não use tabelas, imagens nem links.",
  ].join("\n");
  return gerarTexto({ sistema, prompt });
}

/**
 * Material montado a partir da fala do gestor em uma gravação.
 * Regra central: fidelidade. A transcrição é a única fonte; nada é inventado.
 */
export function gerarMaterialDaGravacao({
  trilha,
  aula,
  transcricao,
  duracao,
}: {
  trilha: string;
  aula: string;
  transcricao: string;
  duracao: string;
}) {
  const sistema = [
    "Você organiza a explicação de um gestor em material de treinamento.",
    "Sua prioridade é fidelidade: o material precisa dizer o que foi dito, com as mesmas palavras e os mesmos termos da empresa.",
    "Você nunca completa lacunas com conhecimento geral, nunca inventa etapas, sistemas, prazos ou números.",
    "Escreve em português do Brasil, sem emojis.",
  ].join(" ");
  const prompt = [
    `Trilha: ${trilha}`,
    `Aula: ${aula}`,
    `Duração da explicação: ${duracao}`,
    "",
    "Transcrição da fala do gestor (fonte única, não contradiga):",
    '"""',
    transcricao.trim(),
    '"""',
    "",
    "Monte um material em Markdown para o funcionário estudar sozinho.",
    "Regras obrigatórias:",
    "- Use apenas o que está na transcrição. Se faltar informação, escreva “Confirmar com o gestor” em vez de inventar.",
    "- Preserve nomes de sistemas, telas, setores, siglas, apelidos internos e números exatamente como foram falados.",
    "- Não corrija nem “melhore” o processo descrito.",
    "- Em cada passo importante, cite entre aspas um trecho curto da fala original.",
    "- Comece com um parágrafo curto dizendo o que a explicação cobre.",
    "- Depois use “## Passo a passo” com passos numerados; quando a fala indicar tempo, marque [mm:ss].",
    "- Inclua “## Pontos de atenção” só com cuidados que foram ditos na gravação.",
    "- Inclua “## Como saber que deu certo” só se a fala trouxer essa informação.",
    "- Entre 250 e 600 palavras, sem tabelas, imagens ou links.",
  ].join("\n");
  return gerarTexto({ sistema, prompt });
}
