# Simples Sem Janeiro

Aplicativo desktop local, gratuito e em pt-BR, com demonstração web do mesmo núcleo, para o contador conferir a carteira de clientes diante da janela do Simples Nacional para 2027: quem está dentro, quem ainda tem caminho em janeiro, quem ficou fora o ano inteiro e quem precisa conferir. Nenhum dado sai da máquina e nenhuma credencial do Portal do Simples é pedida.

Demo: https://manoelvictord.github.io/simples-sem-janeiro/

## A dor

A opção pelo Simples para 2027 de empresa já aberta foi de 01/09 a 15/10/2026, com cancelamento até 20/12/2026 (Resoluções CGSN nº 186/2026 e nº 194/2026). Quem espera janeiro, como no calendário antigo, fica fora o ano inteiro. Em janeiro restam o Simei do MEI até 29/01/2027, a empresa nova no ato do CNPJ, com o botão do Simples desligado por padrão, e a saída de quem já está dentro até 29/01/2027 (guias de 21 a 23/12/2026 com base no roteiro oficial do CGSN; análise de mercado de 24/12/2026). Cada situação tem um caminho diferente e a carteira inteira precisa ser conferida cliente a cliente.

## O que faz

- Faixa de marcos do calendário: abertura e fechamento da janela, cancelamento, Simei e saída, com data em cada marco.
- Carteira em fichas com estado por cliente: dentro, ainda dá, fora em 2027 ou conferir, com prazo final e dias restantes.
- Detalhe com explicação da regra, próximo passo e fonte do prazo.
- Importação CSV defensiva da carteira (nome, situação, pedido na janela, pendência), sem CNPJ, sem CPF e sem credencial, com tetos e erro por linha.
- Filtro por estado, fatos registrados alternáveis (pedido na janela e pendência) e recálculo imediato.
- Lista de conferência para o Portal do Simples, relatório em texto, exportação CSV com neutralização de fórmula e estado JSON importável.
- Exemplo fictício rotulado, estado vazio, erro, carregamento e banner de vencimento da conferência.

## Como usar

Abra a demonstração ou o aplicativo desktop, importe o CSV da carteira ou ajuste os fatos nas fichas do exemplo, filtre por estado, abra o detalhe de cada cliente e siga a lista de conferência no Portal do Simples Nacional com a credencial da pessoa responsável, nunca nesta ferramenta. Exporte o CSV ou o relatório para arquivar a conferência com data.

## Limites honestos

Ferramenta educativa de conferência: não acessa o Portal do Simples, não pede nem guarda credencial, não decide enquadramento e não substitui o contador. A situação de cada cliente é a informada por quem usa; pendência, atividade impeditiva e resultado de pedido só se confirmam no portal oficial. A próxima janela é citada sem data inventada: vale o roteiro oficial do CGSN. Conferência válida até 30/01/2027; depois disso a tela avisa o vencimento.

## Fontes e frescor

Prazos das Resoluções CGSN nº 186/2026 e nº 194/2026 e do roteiro oficial do CGSN, conforme guias de 21 a 23/12/2026 registrados na análise de mercado de 24/12/2026. Dados conferidos em 31/12/2026, validade até 30/01/2027, com banner de vencimento e workflow de frescor que reprova dado vencido. O que a fonte não publica não é inventado: a data da próxima janela aparece como a conferir no roteiro oficial.

## Desenvolvimento

Node 24. `npm ci --ignore-scripts`, `npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run build`. O desktop é Electron com o mesmo núcleo puro da demonstração web; regras em `src/lib/core.ts`, validação Zod nas fronteiras, testes de unidade, componente, fuzz, arquivo de estado, IPC e personalidade visual.

## Segurança e privacidade

CSP sem rede na demonstração, Electron com isolamento de contexto, sandbox, IPC por remetente e esquema, estado local validado com Zod e arquivo 0600 com quarentena do ilegível, cofre local na web, CSV com tetos e neutralização de fórmula, scanners e gates no CI. Detalhe em `THREAT-MODEL.md` e `SECURITY.md`.

Canário de detecção (A49): http://canarytokens.com/tags/articles/about/dz727zi8ug28xalane1scg5yg/submit.aspx

Licença MIT. Feito por Manoel Victor Duarte.
