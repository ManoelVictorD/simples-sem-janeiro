# Teste adversário

Entradas hostis exercitadas: CSV com data fora do calendário
(30/02), hora inválida, retorno desconhecido, formato errado,
cliente ou cliente vazios ou acima do teto, cliente
repetida tentando inflar o volume, excesso de tamanho, de linhas e
de clientes; JSON inválido, fora do schema e acima do teto;
valores acima dos limites de bp e de prazo; texto arbitrário no
fuzz nunca lança nem gera total incoerente. Renderer não confiável:
main revalida com Zod. Fora do caminho apresentado como sinal, nunca como
prova de abuso contra pessoa, é controle de dano reputacional
testado no texto do relatório.
