// Simples Sem Janeiro: núcleo puro (sem DOM, sem rede).
// Conferência local da carteira de clientes diante da janela do Simples
// Nacional para 2027: a opção de empresa já aberta foi de 01/09 a
// 15/10/2026, com cancelamento até 20/12/2026 (Resoluções CGSN
// nº 186/2026 e nº 194/2026); em janeiro restam o Simei do MEI até
// 29/01/2027, a empresa nova no ato do CNPJ e a saída de quem já está
// dentro até 29/01/2027, conforme guias de 21 a 23/12/2026 com base no
// roteiro oficial do CGSN (análise de mercado de 24/12/2026).
// Nada sai da máquina, nenhuma credencial do Portal do Simples é pedida
// ou guardada: a conferência final é sempre no portal oficial, pela
// pessoa responsável. Ferramenta educativa, não substitui o contador.

export const LIMITES = {
  escritorio: 120, nome: 120, campo: 600,
  clientes: 2_000, checklist: 40,
  csvLinhas: 5_000, csvBytes: 2_000_000, bp: 10_000,
} as const;

export const JANELA_2027 = {
  opcaoInicio: '2026-09-01',
  opcaoFim: '2026-10-15',
  cancelamentoFim: '2026-12-20',
  simeiFim: '2027-01-29',
  saidaFim: '2027-01-29',
  fonte: 'Resoluções CGSN nº 186/2026 e nº 194/2026 e roteiro oficial do CGSN, guias de 21 a 23/12/2026 (análise de mercado de 24/12/2026)',
} as const;

export type SituacaoCliente =
  | 'ja-no-simples' | 'empresa-aberta-fora' | 'mei'
  | 'empresa-nova' | 'excluida' | 'hibrido-ibs-cbs';

export const ROTULO_SITUACAO: Record<SituacaoCliente, string> = {
  'ja-no-simples': 'Já está no Simples',
  'empresa-aberta-fora': 'Empresa aberta fora do Simples',
  mei: 'MEI (Simei)',
  'empresa-nova': 'Empresa nova, ainda sem CNPJ',
  excluida: 'Excluída do Simples',
  'hibrido-ibs-cbs': 'Avalia regime híbrido de IBS e CBS',
};

export interface Cliente {
  id: string;
  nome: string;
  situacao: SituacaoCliente;
  pedidoNaJanela: boolean;
  pendencia: boolean;
}

export interface Parametros {
  fonte: string;
  atualizadoEm: string;
  validade: string;
}

export interface ItemChecklist {
  id: string; descricao: string; responsavel: string; feito: boolean;
}

export interface Estado {
  versao: 1;
  escritorio: string;
  clientes: Cliente[];
  parametros: Parametros;
  checklist: ItemChecklist[];
}

export type EstadoDecisao = 'dentro' | 'ainda-da' | 'fora-2027' | 'conferir';

export interface Decisao {
  clienteId: string;
  estado: EstadoDecisao;
  titulo: string;
  explicacao: string;
  proximoPasso: string;
  prazoFinal: string | null;
  diasRestantes: number | null;
}

export function parametrosPadrao(): Parametros {
  return { fonte: JANELA_2027.fonte, atualizadoEm: '2026-12-31', validade: '2027-01-30' };
}

export function checklistPadrao(): ItemChecklist[] {
  const itens = [
    'Conferir cada cliente no Portal do Simples Nacional, com a credencial da pessoa responsável, nunca nesta ferramenta',
    'Separar quem pediu na janela de 01/09 a 15/10/2026 de quem esperou janeiro',
    'Regularizar pendência impeditiva de quem ainda tem caminho em janeiro',
    'MEI: confirmar a opção pelo Simei até 29/01/2027',
    'Empresa nova: decidir o regime no ato da abertura do CNPJ, o botão do Simples nasce desligado',
    'Quem quer sair: registrar a saída até 29/01/2027',
    'Quem ficou fora: planejar 2027 no regime atual e marcar a próxima janela do roteiro do CGSN',
    'Arquivar o relatório desta conferência com data e responsável',
  ];
  return itens.map((descricao, i) => ({ id: `item-${i + 1}`, descricao, responsavel: '', feito: false }));
}

export function estadoVazio(): Estado {
  return { versao: 1, escritorio: '', clientes: [], parametros: parametrosPadrao(), checklist: checklistPadrao() };
}

export function estadoExemplo(): Estado {
  const base = estadoVazio();
  return {
    ...base,
    escritorio: 'Escritório exemplo (dados fictícios)',
    clientes: [
      { id: 'ex-1', nome: 'Padaria Exemplo LTDA', situacao: 'ja-no-simples', pedidoNaJanela: false, pendencia: false },
      { id: 'ex-2', nome: 'Oficina Exemplo ME', situacao: 'empresa-aberta-fora', pedidoNaJanela: false, pendencia: false },
      { id: 'ex-3', nome: 'Consultoria Exemplo LTDA', situacao: 'empresa-aberta-fora', pedidoNaJanela: true, pendencia: true },
      { id: 'ex-4', nome: 'Maria Exemplo MEI', situacao: 'mei', pedidoNaJanela: false, pendencia: false },
      { id: 'ex-5', nome: 'Loja Nova Exemplo', situacao: 'empresa-nova', pedidoNaJanela: false, pendencia: false },
      { id: 'ex-6', nome: 'Transportadora Exemplo EPP', situacao: 'excluida', pedidoNaJanela: false, pendencia: true },
      { id: 'ex-7', nome: 'Indústria Exemplo LTDA', situacao: 'hibrido-ibs-cbs', pedidoNaJanela: true, pendencia: false },
    ],
  };
}

export function diasEntre(deIso: string, ateIso: string): number {
  const a = Date.parse(`${deIso}T00:00:00Z`);
  const b = Date.parse(`${ateIso}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / 86_400_000);
}

export function decidir(cliente: Cliente, hojeIso: string): Decisao {
  const base = { clienteId: cliente.id };
  switch (cliente.situacao) {
    case 'ja-no-simples':
      return {
        ...base, estado: 'dentro', prazoFinal: JANELA_2027.saidaFim,
        diasRestantes: diasEntre(hojeIso, JANELA_2027.saidaFim),
        titulo: 'Segue no Simples em 2027',
        explicacao: 'Quem já está dentro não pede opção de novo em janeiro. A decisão de janeiro é sair, se for o caso.',
        proximoPasso: cliente.pendencia
          ? 'Pendência conhecida pode gerar exclusão: regularizar e conferir no Portal do Simples. Saída voluntária só até 29/01/2027.'
          : 'Conferir pendências no Portal do Simples. Saída voluntária, se decidida, só até 29/01/2027.',
      };
    case 'empresa-aberta-fora':
      if (cliente.pedidoNaJanela) {
        return {
          ...base, estado: cliente.pendencia ? 'conferir' : 'ainda-da',
          prazoFinal: null, diasRestantes: null,
          titulo: cliente.pendencia ? 'Pedido feito, pendência trava' : 'Pedido feito na janela',
          explicacao: 'A opção para 2027 foi pedida entre 01/09 e 15/10/2026, como manda a janela das Resoluções CGSN nº 186/2026 e nº 194/2026.',
          proximoPasso: cliente.pendencia
            ? 'Regularizar a pendência impeditiva e acompanhar o resultado do pedido no Portal do Simples.'
            : 'Acompanhar o resultado do pedido no Portal do Simples e guardar o comprovante.',
        };
      }
      return {
        ...base, estado: 'fora-2027', prazoFinal: null, diasRestantes: null,
        titulo: 'Fora do Simples em 2027',
        explicacao: 'Empresa já aberta que não pediu entre 01/09 e 15/10/2026 não entra em janeiro: a janela de 2027 fechou e o cancelamento foi até 20/12/2026.',
        proximoPasso: 'Planejar 2027 no regime atual, comparar carga e obrigação, e marcar a próxima janela do roteiro oficial do CGSN.',
      };
    case 'mei':
      return {
        ...base, estado: 'ainda-da', prazoFinal: JANELA_2027.simeiFim,
        diasRestantes: diasEntre(hojeIso, JANELA_2027.simeiFim),
        titulo: 'Simei decide até 29/01/2027',
        explicacao: 'O MEI é a exceção de janeiro: a opção pelo Simei vai até 29/01/2027.',
        proximoPasso: cliente.pendencia
          ? 'Regularizar a pendência e confirmar a opção pelo Simei no Portal do Simples até 29/01/2027.'
          : 'Confirmar a opção pelo Simei no Portal do Simples até 29/01/2027 e guardar o comprovante.',
      };
    case 'empresa-nova':
      return {
        ...base, estado: 'ainda-da', prazoFinal: null, diasRestantes: null,
        titulo: 'Decide no ato do CNPJ',
        explicacao: 'Empresa nova escolhe o regime na abertura. O botão do Simples nasce desligado por padrão: quem não marca, fica fora.',
        proximoPasso: 'Decidir antes de abrir, marcar a opção no ato do CNPJ se for o caso e conferir o enquadramento logo depois.',
      };
    case 'excluida':
      return {
        ...base, estado: cliente.pedidoNaJanela && !cliente.pendencia ? 'conferir' : 'fora-2027',
        prazoFinal: null, diasRestantes: null,
        titulo: 'Exclusão não se desfaz em janeiro',
        explicacao: 'Cliente excluído não volta por pedido de janeiro. O retorno depende de nova janela e de pendência regularizada.',
        proximoPasso: cliente.pendencia
          ? 'Regularizar a pendência que causou a exclusão, planejar o regime de 2027 e preparar a próxima janela.'
          : 'Conferir o motivo e a data da exclusão no Portal do Simples e preparar a próxima janela.',
      };
    case 'hibrido-ibs-cbs':
      return {
        ...base, estado: 'conferir', prazoFinal: null, diasRestantes: null,
        titulo: 'Híbrido de IBS e CBS pede conta própria',
        explicacao: 'Avaliar o regime híbrido de IBS e CBS muda a conta do Simples: crédito para o cliente, carga e obrigação precisam ser comparados caso a caso.',
        proximoPasso: 'Simular os dois caminhos com a carteira de clientes do cliente, registrar a decisão e conferir o prazo no roteiro oficial do CGSN.',
      };
  }
}

export interface ResultadoCarteira {
  decisoes: Decisao[];
  total: number;
  porEstado: Record<EstadoDecisao, number>;
  comPrazoEmJaneiro: number;
}

export function analisar(estado: Estado, hojeIso: string): ResultadoCarteira {
  const decisoes = estado.clientes.map((c) => decidir(c, hojeIso));
  const porEstado: Record<EstadoDecisao, number> = { dentro: 0, 'ainda-da': 0, 'fora-2027': 0, conferir: 0 };
  for (const d of decisoes) porEstado[d.estado] += 1;
  return {
    decisoes, total: estado.clientes.length, porEstado,
    comPrazoEmJaneiro: decisoes.filter((d) => d.prazoFinal !== null && d.diasRestantes !== null && d.diasRestantes >= 0).length,
  };
}

export function rotuloEstado(estado: EstadoDecisao): string {
  return { dentro: 'Dentro', 'ainda-da': 'Ainda dá', 'fora-2027': 'Fora em 2027', conferir: 'Conferir' }[estado];
}

export function parametrosVencidos(p: Parametros, hojeIso: string): boolean {
  return hojeIso > p.validade;
}

export function formatarNumero(n: number): string {
  return n.toLocaleString('pt-BR');
}

export function formatarDia(iso: string | null): string {
  if (!iso) return 'sem prazo em janeiro';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

function celulaCsv(valor: string): string {
  const limpo = valor.replace(/[\r\n;]+/g, ' ').trim();
  return /^[=+\-@]/.test(limpo) ? `'${limpo}` : limpo;
}

export function exportarCsv(estado: Estado, hojeIso: string): string {
  const linhas = ['nome;situacao;estado;titulo;prazo_final;proximo_passo'];
  for (const cliente of estado.clientes) {
    const d = decidir(cliente, hojeIso);
    linhas.push([
      celulaCsv(cliente.nome), celulaCsv(ROTULO_SITUACAO[cliente.situacao]),
      celulaCsv(rotuloEstado(d.estado)), celulaCsv(d.titulo),
      celulaCsv(formatarDia(d.prazoFinal)), celulaCsv(d.proximoPasso),
    ].join(';'));
  }
  return linhas.join('\n');
}

export interface ResultadoImportacao { clientes: Cliente[]; erros: string[]; }

const SITUACOES = Object.keys(ROTULO_SITUACAO) as SituacaoCliente[];

export function importarCsv(texto: string): ResultadoImportacao {
  const erros: string[] = [];
  const clientes: Cliente[] = [];
  if (typeof texto !== 'string' || texto.length > LIMITES.csvBytes) {
    return { clientes, erros: ['Arquivo acima do teto de 2 MB.'] };
  }
  const linhas = texto.split(/\r?\n/).filter((l) => l.trim() !== '');
  if (linhas.length > LIMITES.csvLinhas) {
    return { clientes, erros: [`Acima do teto de ${LIMITES.csvLinhas} linhas.`] };
  }
  const inicio = linhas[0]?.toLowerCase().startsWith('nome') ? 1 : 0;
  for (let i = inicio; i < linhas.length; i += 1) {
    const [nome, situacao, pedido, pendencia] = linhas[i].split(';').map((p) => p.trim());
    if (!nome || nome.length > LIMITES.nome) {
      erros.push(`Linha ${i + 1}: nome ausente ou longo demais.`);
      continue;
    }
    if (!SITUACOES.includes(situacao as SituacaoCliente)) {
      erros.push(`Linha ${i + 1}: situação desconhecida. Use uma de: ${SITUACOES.join(', ')}.`);
      continue;
    }
    if (clientes.length >= LIMITES.clientes) {
      erros.push(`Teto de ${LIMITES.clientes} clientes atingido.`);
      break;
    }
    clientes.push({
      id: `imp-${clientes.length + 1}`, nome,
      situacao: situacao as SituacaoCliente,
      pedidoNaJanela: /^(sim|s|true|1)$/i.test(pedido ?? ''),
      pendencia: /^(sim|s|true|1)$/i.test(pendencia ?? ''),
    });
  }
  return { clientes, erros };
}

export function relatorioTexto(estado: Estado, hojeIso: string): string {
  const r = analisar(estado, hojeIso);
  const linhas = [
    'SIMPLES SEM JANEIRO: conferência da carteira para 2027',
    `Escritório: ${estado.escritorio || 'não informado'}`,
    `Data da conferência: ${formatarDia(hojeIso)}`,
    `Fonte dos prazos: ${estado.parametros.fonte}`,
    `Validade desta conferência: até ${formatarDia(estado.parametros.validade)}`,
    '',
    `Clientes: ${r.total}. Dentro: ${r.porEstado.dentro}. Ainda dá: ${r.porEstado['ainda-da']}. Fora em 2027: ${r.porEstado['fora-2027']}. Conferir: ${r.porEstado.conferir}.`,
    '',
  ];
  for (const cliente of estado.clientes) {
    const d = decidir(cliente, hojeIso);
    linhas.push(`- ${cliente.nome} (${ROTULO_SITUACAO[cliente.situacao]}): ${d.titulo}. Prazo: ${formatarDia(d.prazoFinal)}. Próximo passo: ${d.proximoPasso}`);
  }
  linhas.push('', 'Ferramenta educativa e local. A conferência oficial é no Portal do Simples Nacional, pela pessoa responsável, sem guardar credencial aqui.');
  return linhas.join('\n');
}
