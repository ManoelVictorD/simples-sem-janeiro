import { describe, expect, it } from 'vitest';
import { decidir, type Cliente } from '../core';

// ESP-14 (transição de estado): o mesmo cliente muda de estado quando
// o fato muda, pedido na janela registrado ou pendência regularizada.
const base: Cliente = {
  id: 't1', nome: 'Transição LTDA', situacao: 'empresa-aberta-fora',
  pedidoNaJanela: false, pendencia: false,
};

describe('transição de estado da decisão (ESP-14)', () => {
  it('fora, ainda dá e conferir conforme o fato registrado', () => {
    expect(decidir(base, '2026-12-31').estado).toBe('fora-2027');
    expect(decidir({ ...base, pedidoNaJanela: true }, '2026-12-31').estado).toBe('ainda-da');
    expect(decidir({ ...base, pedidoNaJanela: true, pendencia: true }, '2026-12-31').estado).toBe('conferir');
    expect(decidir({ ...base, pedidoNaJanela: true, pendencia: false }, '2026-12-31').estado).toBe('ainda-da');
  });
  it('prazo de janeiro conta para trás e vence sem quebrar', () => {
    const mei: Cliente = { ...base, situacao: 'mei' };
    expect(decidir(mei, '2027-01-29').diasRestantes).toBe(0);
    expect(decidir(mei, '2027-01-30').diasRestantes).toBe(-1);
  });
});
