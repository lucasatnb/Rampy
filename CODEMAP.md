# CODEMAP — Rampy (treinamento interno)

## Regra de escopo

Este diretório é o produto novo. Não renomear conceitos do Lunox para fingir que são
corporativos: programas, módulos, funcionários, equipes, permissões e certificados serão
modelados nas próximas sessões.

## Base ativa

- `DESIGN.md`: fonte da verdade visual (tema claro e escuro, ciano, pills). Vem de `referencias/`; substitui os tokens escuros do `reuso/`.
- `src/visual/estilos.css`: tokens claros + bloco `.dark`, tipografia e Tailwind, convertidos para o `DESIGN.md`. Classes `empresa-nav-ativo` e `empresa-avatar` usam as cores da empresa quando `html[data-empresa="personalizada"]`. Os atributos `data-contraste`, `data-texto` e `data-movimento` aplicam alto contraste, texto maior e redução de movimento.
- `src/visual/alternador-tema.tsx`: botão de tema; persiste em `localStorage` (`rampy_tema`).
- `wrangler.jsonc`: deploy Workers + Assets estáticos de `dist`, com fallback SPA. Sem Worker/API ainda.
- `.github/workflows/deploy.yml`: `npm ci` + build + `wrangler deploy` na `main`, via secrets `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.
- `src/visual/ui/`: Button, Card, Sheet, Skeleton, Sonner + Badge, Tabs, Input, Avatar, Progress, Table, Dropdown-menu (shadcn CLI).
- `src/visual/marca.tsx`: marca centralizada (placeholder em Sora + seta até chegar o logo claro).
- `src/visual/layout/`: `app-shell.tsx`, `sidebar.tsx`, `cabecalho.tsx`, `troca-perfil.tsx`, `navegacao.ts` — casca, menu, busca visual, sino, avatar e troca de perfil. `troca-perfil.tsx` mostra a área atual marcada e abre a outra em **nova aba do navegador**; o avatar também tem esse atalho, útil no mobile. `app-shell.tsx` define o título da aba (`Rampy · Área do gestor/funcionário`) e aplica logo/cores da empresa só no perfil do funcionário (variáveis `--empresa-*` no `<html>`), com faixa no topo; o gestor fica no visual da Rampy. Também tem o atalho "Pular para o conteúdo" e o sheet de Acessibilidade, aberto pelo botão do cabeçalho.
- `src/visual/componentes/`: `cabecalho-pagina`, `cartao`, `cartao-kpi`, `cartao-tabela`, `progresso`, `grafico-evolucao` (SVG, sem Recharts), `filtros`, `chip-estado`, `donut`, `estado-vazio`, `pagina-interna`, `quadro-demandas` (Kanban com colunas por status, arrastar cards e menu “mover” para toque), `chaves-ia` (painel de chaves NVIDIA/Google/Groq), `identidade-empresa` (editor de logo e cores com prévia), `editar-empresa` (sheet com nome, CNPJ e e-mail da empresa, com validação), `interruptor` (switch acessível), `leitor-voz` (voz do navegador), `painel-acessibilidade` (preferências e orientações para pessoas surdas), `avaliacao-aula` (tarefa/código, com rascunho salvo no modo funcionário) e `aula-funcionario` (sheet da aula aberta pelo aluno).
- `src/visual/paginas/`: inícios do gestor/funcionário e telas internas — gestor: `colaboradores-gestor`, `demandas-gestor`, `trilhas-gestor`, `trilha-editor`, `trilha-gerar` (assistente em `/gestor/trilhas/gerar`: gravação → pontos-chave → conteúdo interno → plano → aulas), `avaliacoes-gestor`, `relatorios-gestor`, `conteudo-gestor`, `empresa-gestor` (dados cadastrais editáveis e resumo da identidade com atalho para Configurações), `chaves-api` (página própria no menu do gestor); funcionário: `demandas-funcionario`, `minhas-trilhas` (lista as trilhas ativas reais e abre a aula), `biblioteca`, `avaliacoes-funcionario`, `meu-perfil`; comuns: `ajuda`, `configuracoes` (Conta, Notificações, Aparência, Idioma, Segurança e **Acessibilidade** para os dois perfis; **Personalização** só no gestor; aceita `?secao=acessibilidade|personalizacao`), `em-breve` (reserva), `propaganda` (anúncio animado de ~40 s em `/propaganda`, 6 cenas com play/pause, barra de cenas e atalho para abrir o app), `demo` (editor do roteiro em `/demo`; cada cena escolhe tela, legenda, duração e ação; aceita `?iniciar=1` para gravar).
- `src/dados/`: `gestor.ts`, `funcionario.ts`, `gestor-internas.ts` e `funcionario-internas.ts` — dados de exemplo estáticos, sem API.
- `src/dados/perfis.ts`: identidades de demonstração — gestor "Super Gerente" (SG) e funcionário "Lucas Oliveira" (LO); usadas no avatar, no menu e na saudação para diferenciar as duas áreas.
- `src/dados/tour.ts`: modo demonstração — lista ordenada das 18 paradas (9 do gestor, 9 do funcionário) com área, título, dica e rota; store simples para iniciar, avançar, voltar e encerrar.
- `src/visual/componentes/tour-demo.tsx`: botão "Demonstração" e barra fixa do tour (parada atual, progresso, Anterior/Próxima, atalhos para a propaganda e para a demo de 50 s); navega pelas telas reais.
- `src/dados/demo.ts`: demonstração automática configurável (roteiro de 12 cenas ≈ 50 s, persistido em `rampy_demo_roteiro`) — catálogo de telas e ações (criar trilha/demanda, concluir aula, pegar/entregar/aprovar, clicar, digitar, rolar); motor navega, executa e limpa o que criou ao sair ou recomeçar.
- `src/visual/componentes/demo-50s.tsx`: camada da demo automática montada acima das rotas — legenda da cena, área, progresso, Pausar/Retomar, Encerrar e cartão final com "Assistir de novo", "Abrir o Rampy" e atalho para editar o roteiro.
- `src/dados/demandas.ts`: store do fluxo de demandas (gestor publica → colaborador escolhe pegar ou recusar → entrega → gestor pede revisão ou aprova e escreve o julgamento). Persiste em `localStorage.rampy_demandas` no mesmo formato (campos novos opcionais: `recusas`, `julgamento`, `julgamentoEm`); sem backend. `useDemandas()` usa `useSyncExternalStore`.
- `src/dados/empresa.ts`: personalização da empresa (logo em data URL + cor principal e secundária), editada em Configurações → Personalização. Persiste em `localStorage.rampy_empresa` (chave nova, não mexe nas existentes); `useIdentidade()` usa `useSyncExternalStore`. `redimensionarLogo()` reduz a imagem para 256 px antes de salvar; `corDeTextoSobre()` garante texto legível nos selos. Só a área do funcionário usa esses valores.
- `src/dados/empresa-info.ts`: dados cadastrais da empresa (nome, CNPJ e e-mail), editáveis em Empresa → Editar. Persiste em `localStorage.rampy_empresa_dados` (chave nova); `useEmpresaInfo()` usa `useSyncExternalStore`. O menu lateral e a prévia da identidade leem o nome daqui; CNPJ é formatado e validado (`formatarCnpj`, `cnpjValido`, `emailValido`).
- `src/dados/acessibilidade.ts`: preferências de acessibilidade de gestor e funcionário — alto contraste, texto maior, reduzir animações e transcrições sempre abertas. Persiste em `localStorage.rampy_acessibilidade` (chave nova), aplica `data-*` no `<html>` e usa `useSyncExternalStore`; `iniciarAcessibilidade()` roda antes do primeiro render.
- `src/dados/leitura.ts`: leitura em voz alta com `speechSynthesis` do navegador (sem enviar texto para fora), divisão em trechos, voz pt-BR, pausa/continuação e limpeza de Markdown.
- `src/dados/progresso.ts`: progresso do funcionário — aulas concluídas, rascunhos de resposta e código, última aula aberta. Persiste em `localStorage.rampy_progresso_aulas` (chave nova); `useProgresso()` usa `useSyncExternalStore`.
- `src/dados/chaves-ia.ts`: chaves de IA do gestor (NVIDIA `nvapi-…`, Google `AIza…` e Groq `gsk_…`), provedor padrão, modelo escolhido e data de atualização. Persiste em `localStorage.rampy_chaves_ia`; `useChavesIA()` usa `useSyncExternalStore`. A Groq tem `uso: "audio"`: só transcreve gravações e não entra no seletor de modelo. `configuracaoIA()` devolve modelo + chave para `src/dados/ia.ts`; `chaveDeAudio()` devolve a chave da Groq.
- `src/dados/ia.ts`: chamada direta aos modelos (Google Gemini e NVIDIA NIM) com a chave salva; `gerarMaterialDaAula()` monta o prompt do material escrito e `gerarMaterialDaGravacao()` monta o material fiel à transcrição (só a fala do gestor entra no prompt). Sem proxy/Worker; a chave fica no navegador.
- `src/dados/trilhas.ts`: store das trilhas — trilha → aulas → blocos opcionais (vídeo, material, avaliação de tarefa ou de código Python/pytest). Persiste em `localStorage.rampy_trilhas`; sementes de exemplo; `useTrilhas()` usa `useSyncExternalStore`. Regra: cada aula precisa de pelo menos um bloco. `MaterialAula` aceita campos opcionais `transcricao`, `origem`, `duracaoSegundos` e `quadros` (ids das imagens). As trilhas com status "Ativa" alimentam Minhas Trilhas e o destaque do início do funcionário.
- `src/dados/gravador.ts`: hook `useGravador()` com MediaRecorder para gravar **tela + áudio** (getDisplayMedia + microfone misturados no AudioContext) ou **só áudio**; captura quadros JPEG a cada 3 s e corta em 10 min. O vídeo não é guardado; só o áudio transcrito e os quadros.
- `src/dados/transcricao.ts`: transcrição pela Groq (`whisper-large-v3-turbo`, `verbose_json`, português, até 24 MB) direto do navegador (CORS liberado). `montarRascunhoFiel()` gera material só com os trechos falados, usado quando nenhum modelo de texto está configurado.
- `src/dados/quadros.ts` e `src/dados/midia.ts`: escolhem um quadro por trecho da fala e guardam os JPEG no IndexedDB (`rampy_midia`), fora do localStorage.
- `src/visual/componentes/gravar-explicacao.tsx`: sheet "Explicar gravando" (escolha tela/áudio, gravação, transcrição editável, quadros e rascunho antes de aplicar na aula).
- `src/visual/componentes/quadros-aula.tsx`: mostra os quadros da gravação (carregados do IndexedDB) na prévia e no editor.
- `src/visual/componentes/material-rico.tsx`: renderiza o Markdown do material (títulos, listas, código, citação) para a leitura do funcionário, com botão "Ouvir material".
- `src/visual/componentes/video-aula.tsx`: player a partir do link (YouTube/Vimeo/MP4/link externo).
- `src/visual/componentes/previa-aula.tsx`: prévia da aula no sheet do gestor, com material renderizado, quadros da gravação, transcrição (aberta sozinha se a preferência estiver ligada) e avaliação compartilhada com a tela do funcionário; os testes pytest rodam no navegador.
- `src/visual/executar-pytest.ts`: carrega Pyodide pelo CDN, roda `solucao.py` + testes e devolve saída/sucesso.
- `src/visual/paginas/trilha-editor.tsx`: editor da trilha em `/gestor/trilhas/:id` — dados, aulas e os três blocos; ativação exige nome e pelo menos um bloco por aula. O bloco de material tem "Gravar explicação" (ela transcreve e preenche o texto, mantendo a transcrição como fonte).
- `src/visual/chip.tsx`: etiquetas de status e categoria.
- `src/visual/campo.ts`: campo visual reutilizável.
- `src/visual/tela.tsx`: estrutura de tela e estatísticas.
- `src/visual/utils.ts`: composição de classes.
- `src/App.tsx`: rotas `/gestor`, `/funcionario` e seções; `/gestor/trilhas/:id` abre o editor de trilha; `/propaganda` abre o anúncio animado; `/demo` abre o editor do roteiro e inicia a demonstração automática (com `?iniciar=1`, começa direto); `/` redireciona para `/gestor`.
- `src/main.tsx`: entrada React.

## Fora da base ativa

`reuso/` é arquivo histórico, não deve ser importado automaticamente. Mascote, imagens do
mascote, editor de código, mapa de estrelas, constelações, exercícios de programação,
gamificação, ofensiva, trilhas do Lunox, linguagens e dados JSON antigos foram removidos da
base ativa por não pertencerem ao novo escopo. O projeto original em Downloads continua
intacto.

## Próximos módulos do produto

`features/dashboard`, `features/catalogo`, `features/programas`, `features/modulos`,
`features/avaliacoes`, `features/certificados`, `features/perfil` e
`features/administracao`. Criar primeiro os tipos de domínio e os fluxos de funcionário,
gestor e administrador; só depois conectar backend e persistência.
