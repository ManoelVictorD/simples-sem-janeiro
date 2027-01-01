import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Nenhum marco do calendário escondido atrás de rolagem interna:
// a faixa quebra em linhas e o alvo de toque de 44px fica.
const css = readFileSync('src/index.css', 'utf8');

describe('marcos do calendário sem rolagem interna escondida', () => {
  it('em telas estreitas os marcos quebram em linhas', () => {
    const bloco = css.slice(css.indexOf('@media (max-width: 900px)'));
    expect(bloco).toContain('.marcos { grid-template-columns: repeat(2, minmax(0, 1fr)); }');
    expect(css).not.toContain('overflow-x: auto');
  });
  it('botões mantêm o alvo de 44px', () => {
    expect(css).toContain('min-height: 44px');
  });
});
