import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App Simples Sem Janeiro', () => {
  it('mostra título, janela fechada e exemplo fictício rotulado', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Simples');
    await waitFor(() => expect(screen.getByLabelText('Escritório')).toBeInTheDocument());
    expect(screen.getByLabelText('Escritório'))
      .toHaveValue('Escritório exemplo (dados fictícios)');
    expect(screen.getAllByText(/15\/10\/2026/).length).toBeGreaterThan(0);
    expect(screen.getByText(/O calendário que decide 2027/)).toBeInTheDocument();
    expect(screen.getByText(/nunca pede senha, CPF ou cartão/)).toBeInTheDocument();
  });

  it('mostra os estados da carteira e o detalhe com próximo passo', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Carteira do escritório')).toBeInTheDocument());
    expect(screen.getAllByText(/Fora em 2027/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ainda dá/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Próximo passo:/)).toBeInTheDocument();
    expect(screen.getByText(/Lista de conferência no Portal do Simples/)).toBeInTheDocument();
  });

  it('filtro por estado reduz as fichas visíveis', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Filtrar por estado')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Filtrar por estado'), { target: { value: 'fora-2027' } });
    expect(screen.getByText('Oficina Exemplo ME')).toBeInTheDocument();
    expect(screen.queryByText('Padaria Exemplo LTDA')).not.toBeInTheDocument();
  });

  it('importa CSV da carteira e mostra sucesso', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('CSV da carteira')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByText(/1 cliente\(s\) importado\(s\)/)).toHaveClass('sucesso');
  });

  it('CSV inválido mostra erro sem quebrar a tela', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('CSV da carteira')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('CSV da carteira'), {
      target: { value: 'lixo;sem;formato' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Carteira do escritório')).toBeInTheDocument();
  });

  it('relatório abre e fecha, checklist alterna', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Ver relatório' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Ver relatório' }));
    expect(screen.getByText(/conferência da carteira para 2027/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Esconder relatório' }));
    expect(screen.queryByText(/conferência da carteira para 2027/)).not.toBeInTheDocument();
    const caixa = screen.getAllByRole('checkbox')[0];
    fireEvent.click(caixa);
    expect(caixa).toBeChecked();
  });

  it('limpar carteira mostra estado vazio e exemplo volta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Limpar carteira' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Limpar carteira' }));
    expect(screen.getByText(/Nenhum cliente na carteira/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao exemplo' }));
    expect(screen.getByText('Padaria Exemplo LTDA')).toBeInTheDocument();
  });

  it('JSON inválido não altera nada e avisa', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('JSON exportado antes')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('JSON exportado antes'), {
      target: { value: '{"versao":99}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByRole('alert')).toHaveTextContent('nada foi alterado');
    expect(screen.getByText('Padaria Exemplo LTDA')).toBeInTheDocument();
  });

  it('botões de fato registrado alternam pedido e pendência', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByText(/Pedido na janela:/).length).toBeGreaterThan(0));
    const antes = screen.getAllByRole('button', { name: /Pedido na janela: não/ }).length;
    fireEvent.click(screen.getAllByRole('button', { name: /Pedido na janela: não/ })[0]);
    expect(screen.getAllByRole('button', { name: /Pedido na janela: não/ }).length)
      .toBe(antes - 1);
  });

  it('exporta CSV e JSON, importa JSON válido e troca o detalhe', async () => {
    const criar = vi.fn(() => 'blob:exemplo');
    const revogar = vi.fn();
    Object.assign(URL, { createObjectURL: criar, revokeObjectURL: revogar });
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Exportar CSV' }));
    fireEvent.click(screen.getByRole('button', { name: 'Exportar estado JSON' }));
    expect(criar).toHaveBeenCalledTimes(2);
    expect(revogar).toHaveBeenCalledTimes(2);
    const botoesDetalhe = screen.getAllByRole('button', { name: 'Ver detalhe' });
    fireEvent.click(botoesDetalhe[3]);
    expect(screen.getByText(/Maria Exemplo MEI: Simei decide/)).toBeInTheDocument();
    const estado = {
      versao: 1, escritorio: 'Escritório Importado',
      clientes: [{ id: 'i1', nome: 'Importada LTDA', situacao: 'mei', pedidoNaJanela: false, pendencia: false }],
      parametros: { fonte: 'fonte', atualizadoEm: '2026-12-31', validade: '2027-01-30' },
      checklist: [],
    };
    fireEvent.change(screen.getByLabelText('JSON exportado antes'), {
      target: { value: JSON.stringify(estado) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByText(/Estado importado e conferido/)).toBeInTheDocument();
    expect(screen.getByLabelText('Escritório')).toHaveValue('Escritório Importado');
    fireEvent.change(screen.getByLabelText('Escritório'), { target: { value: 'Outro Escritório' } });
    expect(screen.getByLabelText('Escritório')).toHaveValue('Outro Escritório');
    const pendencias = screen.getAllByRole('button', { name: /Pendência:/ });
    fireEvent.click(pendencias[0]);
    expect(screen.getByText(/Regularizar a pendência e confirmar/)).toBeInTheDocument();
  });

  it('no desktop, carrega e salva pelo canal do Electron', async () => {
    const estado = {
      versao: 1, escritorio: 'Escritório Desktop',
      clientes: [{ id: 'd1', nome: 'Desktop LTDA', situacao: 'ja-no-simples', pedidoNaJanela: false, pendencia: false }],
      parametros: { fonte: 'fonte', atualizadoEm: '2026-12-31', validade: '2027-01-30' },
      checklist: [],
    };
    const salvar = vi.fn(async () => true);
    window.simplesSemJaneiro = {
      carregarEstado: async () => estado,
      salvarEstado: salvar,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    try {
      render(<App />);
      await waitFor(() => expect(screen.getByLabelText('Escritório')).toHaveValue('Escritório Desktop'));
      await waitFor(() => expect(salvar).toHaveBeenCalled(), { timeout: 3000 });
    } finally {
      delete window.simplesSemJaneiro;
    }
  });

  it('estado carregando com IPC pendente: skeleton, status e aria-busy até a carteira chegar', async () => {
    const estado = {
      versao: 1, escritorio: 'Escritório Carregado',
      clientes: [{ id: 'c1', nome: 'Carregada LTDA', situacao: 'mei', pedidoNaJanela: false, pendencia: false }],
      parametros: { fonte: 'fonte', atualizadoEm: '2026-12-31', validade: '2027-01-30' },
      checklist: [],
    };
    let liberar: (valor: unknown) => void = () => undefined;
    const pendente = new Promise<unknown>((resolve) => { liberar = resolve; });
    window.simplesSemJaneiro = {
      carregarEstado: () => pendente,
      salvarEstado: async () => true,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    try {
      const { container } = render(<App />);
      // Enquanto o IPC não responde, só o estado carregando aparece:
      // aviso com role=status, main aria-busy e skeleton sem salto.
      expect(screen.getByRole('status')).toHaveTextContent('Carregando a carteira salva');
      expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
      expect(container.querySelector('.esqueleto')).not.toBeNull();
      expect(screen.queryByLabelText('Escritório')).not.toBeInTheDocument();
      liberar(estado);
      await waitFor(() => expect(screen.getByLabelText('Escritório')).toHaveValue('Escritório Carregado'));
      expect(screen.queryByText(/Carregando a carteira salva/)).not.toBeInTheDocument();
      expect(container.querySelector('.esqueleto')).toBeNull();
    } finally {
      delete window.simplesSemJaneiro;
    }
  });
});
