import { useEffect, useMemo, useState } from 'react';
import {
  JANELA_2027, ROTULO_SITUACAO, analisar, decidir, estadoExemplo, estadoVazio,
  exportarCsv, formatarDia, formatarNumero, importarCsv, parametrosVencidos,
  relatorioTexto, rotuloEstado, type Estado, type SituacaoCliente,
} from './lib/core';
import { importarJSON, migrarEstado } from './lib/validate';
import { cifrarTexto, decifrarTexto, ehCifrado } from './lib/cofre';

declare global {
  interface Window {
    simplesSemJaneiro?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'simples-sem-janeiro-estado-v1';
const hojeIso = () => new Date().toISOString().slice(0, 10);

function baixar(nome: string, texto: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => estadoExemplo());
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [csv, setCsv] = useState(
    'nome;situacao;pedido_na_janela;pendencia\n'
    + 'Empresa Exemplo LTDA;empresa-aberta-fora;nao;nao',
  );
  const [jsonTexto, setJsonTexto] = useState('');
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);
  // Na web o conteudo real (exemplo rotulado) pinta de imediato e o
  // estado salvo entra por cima sem trocar a pagina inteira: trocar
  // esqueleto por conteudo deslocava tudo (CLS 0,346 em 320px).
  // O esqueleto fica so no desktop (IPC), onde a espera e real.
  const [carregado, setCarregado] = useState(() => !window.simplesSemJaneiro);
  const [estadoLido, setEstadoLido] = useState(false);
  const [selecionado, setSelecionado] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const hoje = hojeIso();

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        if (window.simplesSemJaneiro) {
          const bruto = await window.simplesSemJaneiro.carregarEstado();
          const migrado = migrarEstado(bruto);
          if (vivo && migrado) setEstado(migrado);
        } else {
          const bruto = window.localStorage.getItem(CHAVE_LOCAL);
          const claro = bruto && ehCifrado(bruto)
            ? await decifrarTexto(bruto, 'cofre-simples-sem-janeiro') : bruto;
          if (claro) {
            const migrado = migrarEstado(JSON.parse(claro));
            if (vivo && migrado) setEstado(migrado);
          }
        }
      } catch { /* estado ilegível: mantém o exemplo rotulado */ }
      if (vivo) { setCarregado(true); setEstadoLido(true); }
    })();
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    // So salva depois de ler o estado salvo: na web a tela ja pinta
    // antes da leitura terminar e salvar o exemplo apagaria a carteira.
    if (!estadoLido) return;
    const t = setTimeout(() => {
      if (window.simplesSemJaneiro) void window.simplesSemJaneiro.salvarEstado(estado);
      else {
        void cifrarTexto(JSON.stringify(estado), 'cofre-simples-sem-janeiro')
          .then((cifrado) => window.localStorage.setItem(CHAVE_LOCAL, cifrado))
          .catch(() => undefined);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [estado, estadoLido]);

  const resultado = useMemo(() => analisar(estado, hoje), [estado, hoje]);
  const vencido = parametrosVencidos(estado.parametros, hoje);
  const visiveis = estado.clientes.filter((c) => filtro === 'todos'
    || decidir(c, hoje).estado === filtro);
  const detalhe = estado.clientes.find((c) => c.id === selecionado) ?? visiveis[0];
  const decisaoDetalhe = detalhe ? decidir(detalhe, hoje) : null;

  const importarCsvAgora = () => {
    const r = importarCsv(csv);
    if (r.clientes.length === 0) {
      setErro(r.erros.join(' ') || 'Nenhum cliente válido no CSV.');
      setMensagem('');
      return;
    }
    setEstado((e) => ({ ...e, clientes: r.clientes }));
    setErro(r.erros.join(' '));
    setMensagem(`${r.clientes.length} cliente(s) importado(s) para a carteira.`);
  };

  const importarJsonAgora = () => {
    const migrado = importarJSON(jsonTexto);
    if (!migrado) {
      setErro('JSON de estado inválido: nada foi alterado.');
      setMensagem('');
      return;
    }
    setEstado(migrado);
    setErro('');
    setMensagem('Estado importado e conferido.');
  };

  const alternarChecklist = (id: string) => {
    setEstado((e) => ({
      ...e,
      checklist: e.checklist.map((item) => (
        item.id === id ? { ...item, feito: !item.feito } : item
      )),
    }));
  };

  const atualizarCliente = (id: string, campo: 'pedidoNaJanela' | 'pendencia') => {
    setEstado((e) => ({
      ...e,
      clientes: e.clientes.map((c) => (c.id === id ? { ...c, [campo]: !c[campo] } : c)),
    }));
  };

  if (!carregado) {
    return (
      <main className="pagina" aria-busy="true">
        <p className="carregando" role="status">Carregando a carteira salva…</p>
        <div className="esqueleto" aria-hidden="true" />
      </main>
    );
  }

  return (
    <main className="pagina">
      <header className="topo">
        <div>
          <p className="kicker">Conferência local da carteira, sem credencial e sem rede</p>
          <h1>Simples <span>Sem Janeiro</span></h1>
          <p className="subtitulo">
            A opção pelo Simples para 2027 fechou em 15/10/2026. Quem espera
            janeiro fica fora o ano inteiro, salvo MEI, empresa nova e quem
            já está dentro. Confira cliente a cliente o que ainda dá.
          </p>
        </div>
        <aside className="carimbo-janela" role="note" aria-label="Janela de 2027">
          <span className="rotulo">Janela fechada</span>
          <strong>01/09 a 15/10/2026</strong>
          <small>Cancelamento até 20/12/2026. Simei e saída até 29/01/2027.</small>
        </aside>
      </header>

      <div className={vencido ? 'aviso vencido' : 'aviso'} role="note">
        {vencido
          ? `Conferência vencida em ${formatarDia(estado.parametros.validade)}: confira os prazos no roteiro oficial do CGSN antes de decidir.`
          : `Prazos conferidos em ${formatarDia(estado.parametros.atualizadoEm)}, válidos até ${formatarDia(estado.parametros.validade)}. Fonte: ${estado.parametros.fonte}.`}
        {' '}Ferramenta educativa, 100% local, nunca pede senha, CPF ou cartão e
        sem vínculo com governo. A conferência oficial é no Portal do Simples
        Nacional, pela pessoa responsável.
      </div>

      {mensagem ? <p className="sucesso" role="status">{mensagem}</p> : null}
      {erro ? <p className="erro" role="alert">{erro}</p> : null}

      <section className="calendario" aria-labelledby="titulo-calendario">
        <h2 id="titulo-calendario">O calendário que decide 2027</h2>
        <ol className="marcos">
          <li className="passou"><strong>01/09/2026</strong><span>Abre a opção de empresa já aberta</span></li>
          <li className="passou"><strong>15/10/2026</strong><span>Fecha a opção para 2027</span></li>
          <li className="passou"><strong>20/12/2026</strong><span>Último cancelamento do pedido</span></li>
          <li className="agora"><strong>29/01/2027</strong><span>Simei do MEI e saída de quem está dentro</span></li>
        </ol>
      </section>

      <section className="resumo" aria-label="Resumo da carteira">
        <div className="numero"><span className="rotulo">Clientes</span><strong>{formatarNumero(resultado.total)}</strong></div>
        <div className="numero dentro"><span className="rotulo">Dentro</span><strong>{resultado.porEstado.dentro}</strong></div>
        <div className="numero ainda"><span className="rotulo">Ainda dá</span><strong>{resultado.porEstado['ainda-da']}</strong></div>
        <div className="numero fora"><span className="rotulo">Fora em 2027</span><strong>{resultado.porEstado['fora-2027']}</strong></div>
        <div className="numero conferir"><span className="rotulo">Conferir</span><strong>{resultado.porEstado.conferir}</strong></div>
        <div className="numero"><span className="rotulo">Prazo em janeiro</span><strong>{resultado.comPrazoEmJaneiro}</strong></div>
      </section>

      <div className="grade">
        <section className="cartao" aria-labelledby="titulo-carteira">
          <h2 id="titulo-carteira">Carteira do escritório</h2>
          <div className="campo">
            <label htmlFor="escritorio">Escritório</label>
            <input id="escritorio" value={estado.escritorio} maxLength={120}
              onChange={(e) => setEstado((s) => ({ ...s, escritorio: e.target.value }))} />
          </div>
          <div className="campo">
            <label htmlFor="filtro">Filtrar por estado</label>
            <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="todos">Todos</option>
              <option value="dentro">Dentro</option>
              <option value="ainda-da">Ainda dá</option>
              <option value="fora-2027">Fora em 2027</option>
              <option value="conferir">Conferir</option>
            </select>
          </div>
          {estado.clientes.length === 0 ? (
            <p className="vazio" role="status">
              Nenhum cliente na carteira. Importe o CSV ao lado ou volte ao
              exemplo fictício para ver a conferência funcionando.
            </p>
          ) : null}
          {visiveis.map((cliente) => {
            const d = decidir(cliente, hoje);
            return (
              <article key={cliente.id} className={`ficha ${d.estado}`}>
                <h3>{cliente.nome}</h3>
                <p className="situacao">{ROTULO_SITUACAO[cliente.situacao as SituacaoCliente]}</p>
                <p><span className={`selo ${d.estado}`}>{rotuloEstado(d.estado)}</span> {d.titulo}</p>
                <p className="prazo">
                  Prazo: {formatarDia(d.prazoFinal)}
                  {d.diasRestantes !== null && d.diasRestantes >= 0
                    ? ` (faltam ${d.diasRestantes} dia(s))` : ''}
                </p>
                <div className="acoes">
                  <button type="button" className="secundario"
                    onClick={() => setSelecionado(cliente.id)}>
                    Ver detalhe
                  </button>
                  <button type="button" className="secundario" aria-pressed={cliente.pedidoNaJanela}
                    onClick={() => atualizarCliente(cliente.id, 'pedidoNaJanela')}>
                    Pedido na janela: {cliente.pedidoNaJanela ? 'sim' : 'não'}
                  </button>
                  <button type="button" className="secundario" aria-pressed={cliente.pendencia}
                    onClick={() => atualizarCliente(cliente.id, 'pendencia')}>
                    Pendência: {cliente.pendencia ? 'sim' : 'não'}
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <section className="cartao" aria-labelledby="titulo-detalhe">
          <h2 id="titulo-detalhe">Detalhe e próximo passo</h2>
          {detalhe && decisaoDetalhe ? (
            <>
              <h3>{detalhe.nome}: {decisaoDetalhe.titulo}</h3>
              <p>{decisaoDetalhe.explicacao}</p>
              <p><strong>Próximo passo:</strong> {decisaoDetalhe.proximoPasso}</p>
              <p className="prazo">
                Prazo final: {formatarDia(decisaoDetalhe.prazoFinal)}
                {decisaoDetalhe.diasRestantes !== null
                  ? `, ${decisaoDetalhe.diasRestantes} dia(s) a partir de hoje` : ''}.
              </p>
            </>
          ) : (
            <p className="vazio" role="status">Selecione um cliente para ver o detalhe.</p>
          )}

          <h3>Importar carteira (CSV)</h3>
          <p className="ajuda">
            Colunas: nome;situacao;pedido_na_janela;pendencia. Situações:
            ja-no-simples, empresa-aberta-fora, mei, empresa-nova, excluida,
            hibrido-ibs-cbs. Sem CNPJ, sem CPF, sem credencial.
          </p>
          <div className="campo">
            <label htmlFor="csv">CSV da carteira</label>
            <textarea id="csv" rows={6} value={csv}
              onChange={(e) => setCsv(e.target.value)} />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button" onClick={importarCsvAgora} disabled={!csv.trim()}>
              Importar CSV
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoExemplo()); setMensagem('Exemplo fictício restaurado.'); }}>
              Voltar ao exemplo
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoVazio()); setMensagem('Carteira limpa.'); }}>
              Limpar carteira
            </button>
          </div>

          <h3>Exportar e relatório</h3>
          <div className="acoes nao-imprimir">
            <button type="button" className="secundario"
              onClick={() => baixar('simples-sem-janeiro-carteira.csv', exportarCsv(estado, hoje), 'text/csv;charset=utf-8')}>
              Exportar CSV
            </button>
            <button type="button" className="secundario"
              onClick={() => baixar('simples-sem-janeiro-estado.json', JSON.stringify(estado, null, 2), 'application/json')}>
              Exportar estado JSON
            </button>
            <button type="button" onClick={() => setMostrarRelatorio((v) => !v)}>
              {mostrarRelatorio ? 'Esconder relatório' : 'Ver relatório'}
            </button>
          </div>
          {mostrarRelatorio ? (
            <pre className="relatorio" aria-label="Relatório da conferência">
              {relatorioTexto(estado, hoje)}
            </pre>
          ) : null}

          <h3>Importar estado (JSON)</h3>
          <div className="campo">
            <label htmlFor="json">JSON exportado antes</label>
            <textarea id="json" rows={4} value={jsonTexto}
              onChange={(e) => setJsonTexto(e.target.value)} />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button" className="secundario" onClick={importarJsonAgora}
              disabled={!jsonTexto.trim()}>
              Importar JSON
            </button>
          </div>

          <h3>Lista de conferência no Portal do Simples</h3>
          <ul className="checklist">
            {estado.checklist.map((item) => (
              <li key={item.id}>
                <label>
                  <input type="checkbox" checked={item.feito}
                    onChange={() => alternarChecklist(item.id)} />
                  <span>{item.descricao}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="ajuda">
            Janela registrada: opção de {formatarDia(JANELA_2027.opcaoInicio)} a{' '}
            {formatarDia(JANELA_2027.opcaoFim)}, cancelamento até{' '}
            {formatarDia(JANELA_2027.cancelamentoFim)}, Simei e saída até{' '}
            {formatarDia(JANELA_2027.simeiFim)}.
          </p>
        </section>
      </div>

      <footer className="rodape">
        <p>
          Simples Sem Janeiro, desktop 100% local com demonstração web do
          mesmo núcleo. Nenhum dado sai da máquina, nenhuma credencial é
          pedida. Não substitui o contador nem o Portal do Simples Nacional.
        </p>
      </footer>
    </main>
  );
}
