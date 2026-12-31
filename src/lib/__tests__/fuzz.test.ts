import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { decidir, importarCsv, type SituacaoCliente } from '../core';

// Fuzz determinístico (semente fixa): nenhuma entrada quebra o núcleo,
// toda decisão tem estado conhecido e texto não vazio.
function gerador(semente: number) {
  let s = semente;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
const SITUACOES: SituacaoCliente[] = ['ja-no-simples', 'empresa-aberta-fora', 'mei', 'empresa-nova', 'excluida', 'hibrido-ibs-cbs'];

describe('fuzz do núcleo', () => {
  it('10 mil clientes aleatórios decidem sem exceção', () => {
    const rnd = gerador(20261231);
    const estados = new Set(['dentro', 'ainda-da', 'fora-2027', 'conferir']);
    for (let i = 0; i < 10_000; i += 1) {
      const d = decidir({
        id: `f${i}`, nome: `Cliente ${i}`,
        situacao: SITUACOES[Math.floor(rnd() * SITUACOES.length)],
        pedidoNaJanela: rnd() > 0.5, pendencia: rnd() > 0.5,
      }, '2026-12-31');
      expect(estados.has(d.estado)).toBe(true);
      expect(d.titulo.length).toBeGreaterThan(0);
      expect(d.proximoPasso.length).toBeGreaterThan(0);
    }
  });
  it('CSV hostil nunca lança exceção', () => {
    const rnd = gerador(42);
    const alfabeto = 'abc;;\n=+-@mei\u0000\u202e';
    for (let i = 0; i < 2_000; i += 1) {
      let texto = '';
      for (let j = 0; j < 200; j += 1) texto += alfabeto[Math.floor(rnd() * alfabeto.length)];
      const r = importarCsv(texto);
      expect(Array.isArray(r.clientes)).toBe(true);
      expect(Array.isArray(r.erros)).toBe(true);
    }
  });
});

describe('propriedades com fast-check', () => {
  it('toda situação e fato produz decisão com texto', () => {
    fc.assert(fc.property(
      fc.constantFrom(...SITUACOES), fc.boolean(), fc.boolean(),
      (situacao, pedidoNaJanela, pendencia) => {
        const d = decidir({ id: 'p', nome: 'P', situacao, pedidoNaJanela, pendencia }, '2026-12-31');
        return d.titulo.length > 0 && d.proximoPasso.length > 0;
      },
    ), { numRuns: 500, seed: 20261231 });
  });
});
