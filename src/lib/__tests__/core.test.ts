import { describe, expect, it } from 'vitest';
import {
  JANELA_2027, analisar, decidir, diasEntre, estadoExemplo, estadoVazio,
  exportarCsv, formatarDia, formatarNumero, importarCsv,
  parametrosPadrao, parametrosVencidos, relatorioTexto, rotuloEstado,
  type Cliente,
} from '../core';

const HOJE = '2026-12-31';
const cliente = (p: Partial<Cliente>): Cliente => ({
  id: 'c1', nome: 'Cliente Teste', situacao: 'empresa-aberta-fora',
  pedidoNaJanela: false, pendencia: false, ...p,
});

describe('janela de 2027 com fonte e data', () => {
  it('registra os marcos da análise de 24/12/2026', () => {
    expect(JANELA_2027.opcaoInicio).toBe('2026-09-01');
    expect(JANELA_2027.opcaoFim).toBe('2026-10-15');
    expect(JANELA_2027.cancelamentoFim).toBe('2026-12-20');
    expect(JANELA_2027.simeiFim).toBe('2027-01-29');
    expect(JANELA_2027.fonte).toContain('CGSN');
  });
  it('frescor vence depois da validade declarada', () => {
    expect(parametrosVencidos(parametrosPadrao(), '2027-01-30')).toBe(false);
    expect(parametrosVencidos(parametrosPadrao(), '2027-01-31')).toBe(true);
  });
  it('dias entre datas e formatação pt-BR', () => {
    expect(diasEntre('2026-12-31', '2027-01-29')).toBe(29);
    expect(diasEntre('lixo', '2027-01-29')).toBe(0);
    expect(formatarDia('2027-01-29')).toBe('29/01/2027');
    expect(formatarDia(null)).toBe('sem prazo em janeiro');
    expect(formatarNumero(2000)).toBe('2.000');
  });
});

describe('decisão por situação', () => {
  it('quem já está dentro segue, com saída até 29/01/2027', () => {
    const d = decidir(cliente({ situacao: 'ja-no-simples' }), HOJE);
    expect(d.estado).toBe('dentro');
    expect(d.diasRestantes).toBe(29);
    const comPendencia = decidir(cliente({ situacao: 'ja-no-simples', pendencia: true }), HOJE);
    expect(comPendencia.proximoPasso).toContain('exclusão');
  });
  it('empresa aberta que esperou janeiro fica fora em 2027', () => {
    const d = decidir(cliente({}), HOJE);
    expect(d.estado).toBe('fora-2027');
    expect(d.explicacao).toContain('15/10/2026');
    expect(d.prazoFinal).toBeNull();
  });
  it('pedido na janela muda o estado, pendência manda conferir', () => {
    expect(decidir(cliente({ pedidoNaJanela: true }), HOJE).estado).toBe('ainda-da');
    expect(decidir(cliente({ pedidoNaJanela: true, pendencia: true }), HOJE).estado).toBe('conferir');
  });
  it('MEI decide no Simei até 29/01/2027', () => {
    const d = decidir(cliente({ situacao: 'mei' }), HOJE);
    expect(d.estado).toBe('ainda-da');
    expect(d.prazoFinal).toBe('2027-01-29');
    expect(decidir(cliente({ situacao: 'mei', pendencia: true }), HOJE).proximoPasso).toContain('Regularizar');
  });
  it('empresa nova decide no ato do CNPJ, botão nasce desligado', () => {
    const d = decidir(cliente({ situacao: 'empresa-nova' }), HOJE);
    expect(d.estado).toBe('ainda-da');
    expect(d.explicacao).toContain('desligado');
  });
  it('excluída não volta em janeiro e híbrido pede conta própria', () => {
    expect(decidir(cliente({ situacao: 'excluida', pendencia: true }), HOJE).estado).toBe('fora-2027');
    expect(decidir(cliente({ situacao: 'excluida', pedidoNaJanela: true }), HOJE).estado).toBe('conferir');
    expect(decidir(cliente({ situacao: 'excluida' }), HOJE).proximoPasso).toContain('motivo');
    const h = decidir(cliente({ situacao: 'hibrido-ibs-cbs' }), HOJE);
    expect(h.estado).toBe('conferir');
    expect(h.titulo).toContain('IBS e CBS');
  });
  it('rótulos de estado em pt-BR', () => {
    expect(rotuloEstado('dentro')).toBe('Dentro');
    expect(rotuloEstado('ainda-da')).toBe('Ainda dá');
    expect(rotuloEstado('fora-2027')).toBe('Fora em 2027');
    expect(rotuloEstado('conferir')).toBe('Conferir');
  });
});

describe('carteira, CSV e relatório', () => {
  it('exemplo fictício cobre os quatro estados', () => {
    const r = analisar(estadoExemplo(), HOJE);
    expect(r.total).toBe(7);
    expect(r.porEstado.dentro).toBe(1);
    expect(r.porEstado['fora-2027']).toBe(2);
    expect(r.comPrazoEmJaneiro).toBe(2);
  });
  it('carteira vazia não quebra', () => {
    const r = analisar(estadoVazio(), HOJE);
    expect(r.total).toBe(0);
    expect(relatorioTexto(estadoVazio(), HOJE)).toContain('não informado');
  });
  it('importa CSV válido e aponta linha inválida sem derrubar o resto', () => {
    const r = importarCsv([
      'nome;situacao;pedido_na_janela;pendencia',
      'Padaria A;ja-no-simples;nao;nao',
      'Oficina B;empresa-aberta-fora;sim;sim',
      ';mei;nao;nao',
      'Loja C;situacao-errada;nao;nao',
    ].join('\n'));
    expect(r.clientes).toHaveLength(2);
    expect(r.clientes[1].pedidoNaJanela).toBe(true);
    expect(r.clientes[1].pendencia).toBe(true);
    expect(r.erros).toHaveLength(2);
  });
  it('tetos de CSV falham alto', () => {
    expect(importarCsv('x'.repeat(2_000_001)).erros[0]).toContain('2 MB');
    const muitas = Array.from({ length: 5_001 }, (_, i) => `C${i};mei;nao;nao`).join('\n');
    expect(importarCsv(muitas).erros[0]).toContain('teto');
  });
  it('exportação neutraliza fórmula e separador', () => {
    const estado = estadoVazio();
    estado.clientes = [
      cliente({ id: 'a', nome: '=2+5+cmd' }),
      cliente({ id: 'b', nome: '@SUM(1+1)' }),
      cliente({ id: 'c', nome: 'normal\ninjetada;extra' }),
    ];
    const csv = exportarCsv(estado, HOJE);
    expect(csv).toContain("'=2+5+cmd");
    expect(csv).toContain("'@SUM(1+1)");
    expect(csv).not.toContain('injetada;extra');
    expect(csv.split('\n')).toHaveLength(4);
  });
  it('relatório traz fonte, validade e próximo passo', () => {
    const texto = relatorioTexto(estadoExemplo(), HOJE);
    expect(texto).toContain('CGSN');
    expect(texto).toContain('29/01/2027');
    expect(texto).toContain('Portal do Simples');
    expect(texto).not.toContain('\u2014');
  });
});
