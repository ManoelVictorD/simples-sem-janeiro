"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Simples Sem Janeiro: processo main do Electron.
// Estado (escritório, carteira de clientes importado, parâmetros e checklist) num JSON
// na pasta de dados do usuário, escrita atômica 0600, validado com Zod
// no main (D2: nunca se confia no renderer). Nenhuma requisição de rede:
// o carteira de clientes não sai da máquina.
const electron_1 = require("electron");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const electron_updater_1 = require("electron-updater");
const protocolo_1 = require("./protocolo");
const ipcSeguranca_1 = require("../src/lib/ipcSeguranca");
const validate_1 = require("../src/lib/validate");
const estadoArquivo_1 = require("../src/lib/estadoArquivo");
// ESP-08 (A159): nenhuma permissão de plataforma é estritamente
// necessária ao produto. Sem câmera, microfone, geolocalização,
// notificação, área de transferência nem dispositivo: arquivo entra e
// sai pelo IPC validado e pelos diálogos nativos. A lista vazia é a
// decisão nomeada; permissão nova só entra aqui com necessidade provada.
const PERMISSOES_NECESSARIAS = [];
let janelaPrincipal = null;
function urlPropria() {
    return protocolo_1.URL_APP;
}
function senderEsperado() {
    return janelaPrincipal?.webContents ?? null;
}
// Permissão negada por padrão (ESP-08): pedido e checagem síncrona só
// passam para permissão nomeada acima, no quadro principal e na URL
// própria. Todo o resto, inclusive origem estranha e quadro embutido,
// recebe não.
// Particao de sessao propria e em memoria (ESP-08, catalogo
// 2026-12-31): a janela nao usa a sessao padrao nem persiste cookie,
// cache ou armazenamento web entre aberturas. O estado do produto e o
// JSON 0600 gravado pelo IPC, nao armazenamento do navegador. Sem
// conta nem conteudo nao confiavel, particao persistente nomeada seria
// superficie a mais; ao fechar, o armazenamento da particao e limpo.
const PARTICAO_SESSAO = 'simples-sem-janeiro-memoria';
function sessaoDoApp() {
    return electron_1.session.fromPartition(PARTICAO_SESSAO);
}
function registrarPermissoesNegadasPorPadrao() {
    sessaoDoApp().setPermissionRequestHandler((_webContents, permissao, callback, detalhes) => {
        callback((0, ipcSeguranca_1.permissaoConcedida)(permissao, PERMISSOES_NECESSARIAS)
            && detalhes.isMainFrame
            && (0, ipcSeguranca_1.urlSemFragmento)(detalhes.requestingUrl) === urlPropria());
    });
    sessaoDoApp().setPermissionCheckHandler((_webContents, permissao, _origem, detalhes) => ((0, ipcSeguranca_1.permissaoConcedida)(permissao, PERMISSOES_NECESSARIAS)
        && detalhes.isMainFrame
        && (0, ipcSeguranca_1.urlSemFragmento)(detalhes.requestingUrl ?? '') === urlPropria()));
}
// Atualização pelo electron-updater nas Releases do GitHub, só no app
// empacotado. Limite honesto, sem fingir assinatura: não há certificado
// de assinatura de código. No Linux, o AppImage baixa o pacote novo e
// confere o sha512 publicado no latest-linux.yml da Release, servido
// por HTTPS pelo GitHub; o pacote deb não se atualiza sozinho e segue
// pela instalação manual da Release. Sem Release publicada ou sem
// rede, a checagem falha em silêncio para o usuário e o app segue
// funcionando local, sem dado do estado na requisição.
function verificarAtualizacoes() {
    if (!electron_1.app.isPackaged)
        return;
    electron_updater_1.autoUpdater.autoDownload = true;
    electron_updater_1.autoUpdater.autoInstallOnAppQuit = true;
    electron_updater_1.autoUpdater.on('error', () => {
        // Sem atualização disponível ou sem rede: nada a fazer nesta abertura.
    });
    void electron_updater_1.autoUpdater.checkForUpdatesAndNotify().catch(() => {
        // Mesmo tratamento do evento de erro acima.
    });
}
function caminhoEstado() {
    const dir = electron_1.app.getPath('userData');
    (0, node_fs_1.mkdirSync)(dir, { recursive: true });
    return (0, node_path_1.join)(dir, 'simples-sem-janeiro-estado.json');
}
function criarJanela() {
    const janela = new electron_1.BrowserWindow({
        width: 1280, height: 900, minWidth: 900, minHeight: 620,
        title: 'Simples Sem Janeiro',
        webPreferences: {
            preload: (0, node_path_1.join)(__dirname, 'preload.js'),
            contextIsolation: true, nodeIntegration: false, sandbox: true,
            webSecurity: true, allowRunningInsecureContent: false,
            partition: PARTICAO_SESSAO,
        },
    });
    // A janela criada é a principal: só o webContents dela chama IPC.
    janelaPrincipal = janela;
    janela.on('closed', () => { if (janelaPrincipal === janela)
        janelaPrincipal = null; });
    janela.webContents.on('will-navigate', (evento) => evento.preventDefault());
    janela.webContents.setWindowOpenHandler(({ url }) => {
        if (url === 'https://github.com/ManoelVictorD/simples-sem-janeiro' || url.startsWith('https://github.com/ManoelVictorD/simples-sem-janeiro/')) {
            void electron_1.shell.openExternal(url);
        }
        return { action: 'deny' };
    });
    void janela.loadURL(protocolo_1.URL_APP);
}
// Instância única (ESP-08): segunda abertura foca a janela existente,
// nunca dois processos escrevendo no mesmo estado.
if (!electron_1.app.requestSingleInstanceLock()) {
    electron_1.app.quit();
}
else {
    electron_1.app.on('second-instance', () => {
        const janela = electron_1.BrowserWindow.getAllWindows()[0];
        if (janela) {
            if (janela.isMinimized())
                janela.restore();
            janela.focus();
        }
    });
}
// Relatório de falha local (ESP-08/A128): minidump só no disco do
// usuário, upload desligado. Envio futuro só com opt-in explícito.
electron_1.crashReporter.start({ uploadToServer: false });
// Erro de certificado TLS é sempre recusado (ESP-08, 2026-12-26):
// a única rede do app empacotado é a checagem de atualização por
// HTTPS, e certificado inválido ali significa interceptação ou
// servidor errado. Nunca aceitar, nunca ignorar: callback(false)
// mantém a recusa padrão de forma explícita e auditável.
electron_1.app.on('certificate-error', (_evento, _webContents, _url, _erro, _certificado, callback) => {
    callback(false);
});
(0, protocolo_1.registrarEsquemaApp)();
electron_1.app.whenReady().then(() => {
    (0, protocolo_1.instalarProtocoloApp)();
    registrarPermissoesNegadasPorPadrao();
    sessaoDoApp().webRequest.onHeadersReceived((detalhes, callback) => {
        callback({
            responseHeaders: {
                ...detalhes.responseHeaders,
                'Content-Security-Policy': [
                    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
                ],
                'X-Content-Type-Options': ['nosniff'],
                'Referrer-Policy': ['no-referrer'],
            },
        });
    });
    // Todo canal IPC passa pelo canal protegido (A159): remetente no
    // quadro principal da janela principal, na URL própria, e argumento
    // validado por esquema antes de qualquer efeito.
    electron_1.ipcMain.handle('estado:carregar', (0, ipcSeguranca_1.canalProtegido)({ urlPropria, senderEsperado, esquema: ipcSeguranca_1.esquemaSemArgumentos, recusa: null }, () => (0, estadoArquivo_1.carregarEstadoArquivo)(caminhoEstado())));
    electron_1.ipcMain.handle('estado:salvar', (0, ipcSeguranca_1.canalProtegido)({
        urlPropria, senderEsperado,
        esquema: (0, ipcSeguranca_1.esquemaDeUmArgumento)(validate_1.estadoSchema), recusa: false,
    }, (_evento, estado) => (0, estadoArquivo_1.salvarEstadoArquivo)(caminhoEstado(), estado)));
    electron_1.ipcMain.handle('app:info', (0, ipcSeguranca_1.canalProtegido)({
        urlPropria, senderEsperado, esquema: ipcSeguranca_1.esquemaSemArgumentos,
        recusa: { version: '', platform: '' },
    }, () => ({ version: electron_1.app.getVersion(), platform: process.platform })));
    criarJanela();
    verificarAtualizacoes();
    electron_1.app.on('activate', () => { if (electron_1.BrowserWindow.getAllWindows().length === 0)
        criarJanela(); });
});
electron_1.app.on('window-all-closed', () => {
    // Fechando o app: se a limpeza da sessao falhar, o processo encerra do
    // mesmo jeito e a proxima abertura comeca com sessao nova; registrar
    // aqui nao teria leitor, pois a janela ja fechou.
    void sessaoDoApp().clearStorageData().catch(() => undefined);
    void sessaoDoApp().clearCache().catch(() => undefined);
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
