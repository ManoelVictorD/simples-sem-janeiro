# ADR 0001: decisões de nascimento

- Desktop local com demo web do mesmo núcleo: o carteira de clientes não
  sai do aparelho e a demo prova a interface sem conta.
- Contagens inteiras, centésimos e pontos-base: nenhum float de
  percentual.
- Linha de base pela mediana das contagens diárias de cada cliente,
  porque a média seria inflada pela própria rajada; caminho de janeiro
  separado de cliente fora em 2027, sempre com o método escrito na tela e
  ressalva de que estado fora do caminho é sinal para investigar, não prova de abuso.
- Limiares editáveis com fonte, data e validade e workflow de frescor,
  porque prazo vencido ou mal calibrado esconde estado fora do caminho.
- Identificador mascarado ou com hash por desenho: a ferramenta não
  precisa do dado pessoal para achar o estado fora do caminho.
