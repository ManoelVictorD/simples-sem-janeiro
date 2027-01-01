# Modelo de ameaças: Simples Sem Janeiro

Superfície: aplicativo desktop local e demonstração web estática, sem servidor, sem conta e sem rede com dado do usuário. O dado sensível é a carteira de clientes do escritório, que fica só na máquina.

## Ativos e fronteiras

- Carteira de clientes e estado da conferência, só no aparelho.
- Integridade da decisão por cliente e dos prazos com fonte e validade.
- Credencial do Portal do Simples: nunca entra nesta ferramenta, por desenho.

## Ameaças tratadas

- CSV e JSON hostis: tetos de tamanho e linhas, validação Zod, erro por linha, neutralização de fórmula na exportação e fuzz determinístico.
- Estado adulterado ou de versão futura: revalidação completa, quarentena datada e original intacto no desktop.
- Renderer comprometido: IPC confere remetente e esquema, main revalida o estado, permissões negadas por padrão.
- Vazamento por rede: CSP sem conexão na demonstração e zero requisição com dado do usuário.
- Prazo vencido tratado como vigente: validade declarada, banner de vencimento e workflow de frescor.

## Fora do alcance declarado

- Decisão oficial de enquadramento, que é do Portal do Simples e do contador.
- Assinatura paga de instalador, nomeada em `docs/DESKTOP.md` como limite do gratuito.
- Aparelho já comprometido por malware com acesso ao arquivo do usuário.

## Catálogo de ameaças A57 a A64 nesta conferência de carteira

Cobertura por catálogo e por superfície, sem declarar cobertura
absoluta. Probabilidade baixa nunca exclui ameaça: cada item tem
prevenção, detecção e evidência executável, ou N/A por superfície
inexistente. As superfícies reais são o aplicativo desktop Electron, a
demonstração web estática do mesmo código, o arquivo de estado da
carteira na máquina do escritório e as importações CSV e JSON.

- **A57, matriz viva por catálogo:** OWASP Top 10 e CWE cobrem CSV e
  JSON hostis, injeção de fórmula na exportação e estado adulterado;
  STRIDE cobre o canal IPC entre renderer e main; LINDDUN e LGPD
  cobrem a carteira de clientes, que fica só no aparelho, cifrada na
  demonstração web e nunca enviada a servidor algum.
- **A58, ASVS por risco:** sem login nem servidor, mas com dado de
  clientes de terceiros na máquina, o cuidado aplicado é o de nível
  reforçado local: validação Zod completa na carga, na importação e no
  IPC, tetos de tamanho e linhas, quarentena datada de estado inválido
  e credencial do Portal do Simples fora da ferramenta por desenho.
- **A59, LLM, agente e MCP:** N/A por superfície inexistente. Não há
  modelo, agente nem ferramenta MCP; CSV e JSON importados são dados
  validados por esquema, nunca instrução executável.
- **A60, KEV cruzado com inventário:** `package-lock.json` travado,
  Dependabot com cooldown, auditoria de dependências, Socket e SBOM no
  CI cruzam o inventário com vulnerabilidades conhecidas; exploração
  conhecida corrige na mesma passada, acima de qualquer fila.
- **A61, SLSA e proveniência:** release por tag com SBOM SPDX por
  sistema operacional e atestação de proveniência no workflow
  `.github/workflows/release.yml`. Instalador sem assinatura paga é
  limite nomeado do gratuito em `docs/DESKTOP.md`, declarado para quem
  baixa, nunca escondido.
- **A62, superfícies:** desktop é a superfície principal e tem trilha
  própria: IPC confere remetente, quadro, URL e esquema, permissões
  negadas por padrão, fuses do Electron conferidos no binário e pacote
  real de Windows, macOS e Linux no CI. Cloud, K8s e IoT são N/A, sem
  servidor, contêiner ou aparelho; mobile entra só pela demonstração
  web responsiva, sem aplicativo móvel.
- **A63, fator humano:** o risco é o escritório importar a carteira
  errada, compartilhar o arquivo de estado ou confiar em prazo vencido.
  Controles: exemplo fictício rotulado, banner de vencimento dos
  parâmetros, relatório com fonte e validade, e nenhuma credencial do
  Portal pedida em tela alguma, para não treinar a pessoa a digitá-la
  fora do lugar oficial.
- **A64, detecção e resposta exercitadas:** monitoramento da
  demonstração publicada, plano em `docs/INCIDENT-RESPONSE.md`, drill
  de restauração de backup executado em teste sobre arquivo real e
  runbook em `docs/RUNBOOK.md`. Sem telemetria: nenhum log com dado de
  cliente sai da máquina.

## Matriz de testes A65, resumo com evidência

A matriz completa por camada, com comando ou N/A por superfície
inexistente e nenhuma lacuna aberta, vive em `docs/MATRIZ-TESTES.md`
(40 camadas). Resumo do que roda e reprova: unidade e componente em
Vitest (`src/lib/__tests__/core.test.ts` e
`src/components/__tests__/App.test.tsx`, incluindo estado carregando
com IPC pendente, vazio e erro com recuperação); integração e
adversário sobre arquivo real e canal IPC
(`src/lib/__tests__/estadoArquivo.test.ts`); fuzz com fast-check;
cobertura com threshold ratchet; mutação Stryker em workflow semanal;
acessibilidade axe e regressão visual nos viewports do gate; console
silencioso e zero rede externa; SAST com CodeQL, Semgrep e Trivy; DAST
com ZAP contra a demonstração; SCA, secret scan e SBOM no CI; frescor
dos prazos com workflow que falha ao vencer. Camadas sem superfície,
como carga em servidor próprio, IAST e firmware, estão declaradas N/A
na matriz com o motivo, nunca por improbabilidade.


Canário de detecção (A49, acesso dispara alerta ao mantenedor): https://dz727zi8ug28xalane1scg5yg.canarytokens.com/
