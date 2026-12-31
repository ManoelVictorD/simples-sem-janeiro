"use strict";
// Validação do remetente IPC e das permissões do Electron (ESP-08,
// baseline A159; Electron security checklist, item 17: validar o
// remetente de toda mensagem IPC). Módulo puro, sem importar o
// Electron: o processo main injeta a URL própria e o remetente
// esperado, e registra no ipcMain exatamente o canal protegido criado
// aqui. O teste automatizado chama esse mesmo canal com origem
// estranha, quadro embutido e argumento fora do esquema.
Object.defineProperty(exports, "__esModule", { value: true });
exports.esquemaSemArgumentos = void 0;
exports.urlSemFragmento = urlSemFragmento;
exports.remetenteConfiavel = remetenteConfiavel;
exports.permissaoConcedida = permissaoConcedida;
exports.esquemaDeUmArgumento = esquemaDeUmArgumento;
exports.esquemaDeTextoNaoVazio = esquemaDeTextoNaoVazio;
exports.esquemaDeDoisTextosNaoVazios = esquemaDeDoisTextosNaoVazios;
exports.canalProtegido = canalProtegido;
/** URL sem fragmento nem cliente: rota interna não muda a origem. */
function urlSemFragmento(url) {
    const corte = url.search(/[#?]/);
    return corte === -1 ? url : url.slice(0, corte);
}
/**
 * Remetente confiável: quadro principal (sem quadro pai), URL
 * exatamente a do próprio app e, quando o main informa, o mesmo
 * webContents da janela principal. Quadro embutido, origem estranha,
 * quadro ausente e remetente diferente são recusados.
 */
function remetenteConfiavel(evento, urlPropria, senderEsperado) {
    const quadro = evento.senderFrame;
    if (!quadro || quadro.parent != null)
        return false;
    if (senderEsperado !== undefined && evento.sender !== senderEsperado)
        return false;
    return urlSemFragmento(quadro.url ?? '') === urlPropria;
}
/** Permissão concedida só se nomeada como estritamente necessária. */
function permissaoConcedida(permissao, permissoesNecessarias) {
    return permissoesNecessarias.includes(permissao);
}
/** Canal sem argumento: qualquer argumento é fora do esquema. */
exports.esquemaSemArgumentos = {
    safeParse: (valor) => Array.isArray(valor) && valor.length === 0
        ? { success: true, data: [] }
        : { success: false },
};
/** Canal de um argumento validado pelo esquema do domínio (Zod). */
function esquemaDeUmArgumento(esquema) {
    return {
        safeParse: (valor) => {
            if (!Array.isArray(valor) || valor.length !== 1)
                return { success: false };
            const resultado = esquema.safeParse(valor[0]);
            return resultado.success
                ? { success: true, data: [resultado.data] }
                : { success: false };
        },
    };
}
/** Canal de um texto não vazio com teto de tamanho. */
function esquemaDeTextoNaoVazio(limite) {
    return esquemaDeUmArgumento({
        safeParse: (valor) => typeof valor === 'string' && valor.length > 0 && valor.length <= limite
            ? { success: true, data: valor }
            : { success: false },
    });
}
/** Canal de dois textos não vazios, cada um com teto de tamanho. */
function esquemaDeDoisTextosNaoVazios(limitePrimeiro, limiteSegundo) {
    return {
        safeParse: (valor) => {
            if (!Array.isArray(valor) || valor.length !== 2)
                return { success: false };
            const [primeiro, segundo] = valor;
            if (typeof primeiro !== 'string' || primeiro.length === 0 || primeiro.length > limitePrimeiro) {
                return { success: false };
            }
            if (typeof segundo !== 'string' || segundo.length === 0 || segundo.length > limiteSegundo) {
                return { success: false };
            }
            return { success: true, data: [primeiro, segundo] };
        },
    };
}
/**
 * Envolve o handler do canal: remetente e esquema conferidos antes de
 * executar qualquer efeito. Recusa devolve o valor de recusa do canal
 * ou lança, conforme o contrato que o renderer já conhece.
 */
function canalProtegido(opcoes, handler) {
    return async (evento, ...argumentos) => {
        const urlPropria = typeof opcoes.urlPropria === 'function'
            ? opcoes.urlPropria()
            : opcoes.urlPropria;
        const senderEsperado = opcoes.senderEsperado ? opcoes.senderEsperado() : undefined;
        let argumentosValidados = argumentos;
        let valido = remetenteConfiavel(evento, urlPropria, senderEsperado);
        if (valido && opcoes.esquema) {
            const resultado = opcoes.esquema.safeParse(argumentos);
            if (resultado.success)
                argumentosValidados = resultado.data;
            else
                valido = false;
        }
        if (!valido) {
            if (opcoes.lancarNaRecusa) {
                throw new Error(opcoes.mensagemRecusa ?? 'Origem IPC não autorizada.');
            }
            return opcoes.recusa;
        }
        return handler(evento, ...argumentosValidados);
    };
}
