import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Personalidade: quadro de prazos do escritório contábil, papel kraft,
// verde-garrafa de arquivo, vermelho de carimbo, faixa de marcos e
// fichas da carteira. Nunca Armadaine, nunca o modelo.
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: quadro de prazos contábil', () => {
  it('tokens e peças próprias presentes', () => {
    expect(css).toContain('--papel: #f7f0dd');
    expect(css).toContain('--arquivo: #173f35');
    expect(css).toContain('--carimbo: #b3372c');
    expect(css).toContain('.marcos');
    expect(css).toContain('.ficha');
    expect(css).toContain('.carimbo-janela');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    for (const cor of ['#0a1628', '#00d4b8', '#ffb020', '#4b2e83', '#f4efe6', '#c73e3a']) {
      expect(baixo).not.toContain(cor);
    }
  });
});
