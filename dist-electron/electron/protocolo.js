"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.URL_APP = void 0;
exports.registrarEsquemaApp = registrarEsquemaApp;
exports.instalarProtocoloApp = instalarProtocoloApp;
// Protocolo próprio privilegiado `simplessemjaneiroapp://` (ESP-08, item 18 do
// checklist de segurança do Electron): a interface é servida por este
// protocolo, nunca por file://: é o que permite desligar o fuse
// grantFileProtocolExtraPrivileges no binário empacotado. Só serve
// arquivo de dentro do dist, com extensão da allowlist e CSP em toda
// resposta (src/lib/protocoloApp.ts, testado). Sem servidor de rede.
const electron_1 = require("electron");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const protocoloApp_1 = require("../src/lib/protocoloApp");
const ESQUEMA_APP = 'simplessemjaneiroapp';
exports.URL_APP = 'simplessemjaneiroapp://app/index.html';
const CSP_APP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' data: blob:; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
/** Registra o esquema como privilegiado. Chamar ANTES do app pronto. */
function registrarEsquemaApp() {
    electron_1.protocol.registerSchemesAsPrivileged([
        {
            scheme: ESQUEMA_APP,
            privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: false },
        },
    ]);
}
/** Instala o handler do protocolo. Chamar com o app pronto. */
function instalarProtocoloApp() {
    const raizDist = (0, node_path_1.join)(__dirname, '..', '..', 'dist');
    electron_1.protocol.handle(ESQUEMA_APP, (pedido) => {
        const cabecalhos = {
            'Content-Security-Policy': CSP_APP,
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'no-referrer',
        };
        let url;
        try {
            url = new URL(pedido.url);
        }
        catch {
            return new Response('Pedido inválido', { status: 400, headers: cabecalhos });
        }
        if (url.hostname !== 'app') {
            return new Response('Não encontrado', { status: 404, headers: cabecalhos });
        }
        const caminho = url.pathname === '/' || url.pathname === '' ? '/index.html' : url.pathname;
        const arquivo = (0, protocoloApp_1.resolverArquivoEstatico)(raizDist, caminho);
        if (!arquivo) {
            return new Response('Não encontrado', { status: 404, headers: cabecalhos });
        }
        try {
            const corpo = (0, node_fs_1.readFileSync)(arquivo);
            return new Response(corpo, {
                status: 200,
                headers: {
                    ...cabecalhos,
                    'Content-Type': protocoloApp_1.MIME_ESTATICO[(0, node_path_1.extname)(arquivo).toLowerCase()] ?? 'application/octet-stream',
                },
            });
        }
        catch {
            return new Response('Não encontrado', { status: 404, headers: cabecalhos });
        }
    });
}
