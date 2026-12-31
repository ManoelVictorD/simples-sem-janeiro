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

Canário de detecção (A49, acesso dispara alerta ao mantenedor): http://canarytokens.com/tags/articles/about/dz727zi8ug28xalane1scg5yg/submit.aspx
