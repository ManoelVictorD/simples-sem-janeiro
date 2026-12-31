# Produto: Simples Sem Janeiro

## Dor e quem paga

A opção pelo Simples para 2027 de empresa já aberta foi de 01/09 a 15/10/2026, com cancelamento até 20/12/2026 (Resoluções CGSN nº 186/2026 e nº 194/2026). Quem espera janeiro, como no calendário antigo, fica fora o ano inteiro. Em janeiro restam o Simei do MEI até 29/01/2027, a empresa nova no ato do CNPJ, com o botão do Simples desligado por padrão, e a saída de quem já está dentro até 29/01/2027 (guias de 21 a 23/12/2026 com base no roteiro oficial do CGSN; análise de mercado de 24/12/2026). Cada situação tem um caminho diferente e a carteira inteira precisa ser conferida cliente a cliente.

## Entrega

- Faixa de marcos do calendário: abertura e fechamento da janela, cancelamento, Simei e saída, com data em cada marco.
- Carteira em fichas com estado por cliente: dentro, ainda dá, fora em 2027 ou conferir, com prazo final e dias restantes.
- Detalhe com explicação da regra, próximo passo e fonte do prazo.
- Importação CSV defensiva da carteira (nome, situação, pedido na janela, pendência), sem CNPJ, sem CPF e sem credencial, com tetos e erro por linha.
- Filtro por estado, fatos registrados alternáveis (pedido na janela e pendência) e recálculo imediato.
- Lista de conferência para o Portal do Simples, relatório em texto, exportação CSV com neutralização de fórmula e estado JSON importável.
- Exemplo fictício rotulado, estado vazio, erro, carregamento e banner de vencimento da conferência.

## Critérios de aceite

- Cada situação da carteira produz estado, explicação, próximo passo e prazo ou ausência de prazo declarada.
- Empresa aberta sem pedido na janela aparece fora em 2027, nunca como caminho de janeiro.
- MEI e saída mostram 29/01/2027 com dias restantes.
- Importação inválida não derruba a tela nem apaga a carteira anterior sem aviso.
- Nenhuma tela pede senha, CPF, CNPJ ou cartão.

## Limites honestos

Ferramenta educativa de conferência: não acessa o Portal do Simples, não pede nem guarda credencial, não decide enquadramento e não substitui o contador. A situação de cada cliente é a informada por quem usa; pendência, atividade impeditiva e resultado de pedido só se confirmam no portal oficial. A próxima janela é citada sem data inventada: vale o roteiro oficial do CGSN. Conferência válida até 30/01/2027; depois disso a tela avisa o vencimento.
