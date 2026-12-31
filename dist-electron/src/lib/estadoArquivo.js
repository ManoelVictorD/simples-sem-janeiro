"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LIMITE_ESTADO_BYTES = void 0;
exports.guardarBackupIlegivel = guardarBackupIlegivel;
exports.lerEstadoBruto = lerEstadoBruto;
exports.carregarEstadoArquivo = carregarEstadoArquivo;
exports.salvarEstadoArquivo = salvarEstadoArquivo;
exports.restaurarBackupArquivo = restaurarBackupArquivo;
// Persistência do estado em arquivo (processo main do Electron).
// Extraído de electron/main.ts em 31/12/2026 para fechar, com teste
// automatizado de verdade, as camadas de integração IPC, migração,
// rollback e soak da matriz de testes: o main registra exatamente
// estas funções atrás do canal protegido, e o teste chama as mesmas
// funções sobre arquivo real em diretório temporário. Nenhuma
// requisição de rede: o carteira de clientes não sai da máquina.
const node_fs_1 = require("node:fs");
const node_crypto_1 = require("node:crypto");
const validate_1 = require("./validate");
exports.LIMITE_ESTADO_BYTES = 64 * 1024 * 1024;
// Backup/quarentena do estado ilegível: cópia datada ao lado do
// original, criada ANTES de qualquer sobrescrita (auditoria 17/12).
// COPYFILE_EXCL: nunca sobrescreve backup existente nem segue destino
// plantado entre a escolha do nome e a cópia (CWE-367).
function guardarBackupIlegivel(caminho) {
    const carimbo = new Date().toISOString().replace(/[:.]/g, '-');
    const destino = `${caminho}.ilegivel-${carimbo}-${(0, node_crypto_1.randomUUID)()}.bak`;
    try {
        (0, node_fs_1.copyFileSync)(caminho, destino, node_fs_1.constants.COPYFILE_EXCL);
        return destino;
    }
    catch {
        return '';
    }
}
// Leitura por descritor único: fstat e leitura sobre o MESMO fd, sem
// checagem por caminho antes de abrir (js/file-system-race) e sem ler
// arquivo acima do teto para a memória.
function lerEstadoBruto(caminho) {
    let fd;
    try {
        fd = (0, node_fs_1.openSync)(caminho, 'r');
    }
    catch (erro) {
        if (erro.code === 'ENOENT')
            return null;
        throw erro;
    }
    try {
        if ((0, node_fs_1.fstatSync)(fd).size > exports.LIMITE_ESTADO_BYTES) {
            throw new Error('estado acima do limite de tamanho');
        }
        return (0, node_fs_1.readFileSync)(fd, 'utf-8');
    }
    finally {
        (0, node_fs_1.closeSync)(fd);
    }
}
// Escrita atômica: temporário imprevisível criado com O_EXCL 0600
// (symlink plantado não é seguido), fsync antes do rename atômico.
function escreverAtomico(caminho, conteudo) {
    const temporario = `${caminho}.tmp-${(0, node_crypto_1.randomUUID)()}`;
    const fd = (0, node_fs_1.openSync)(temporario, 'wx', 0o600);
    try {
        (0, node_fs_1.writeSync)(fd, conteudo, null, 'utf-8');
        (0, node_fs_1.fsyncSync)(fd);
    }
    finally {
        (0, node_fs_1.closeSync)(fd);
    }
    (0, node_fs_1.renameSync)(temporario, caminho);
}
/**
 * Carrega o estado do arquivo migrando formatos legados (versão 0 ou
 * sem versão) para a versão 1. Arquivo ausente devolve null. Arquivo
 * presente mas ilegível, acima do teto ou de versão futura devolve o
 * marcador de ilegível com a quarentena datada já criada, sem apagar
 * nem sobrescrever o original.
 */
function carregarEstadoArquivo(caminho) {
    try {
        const bruto = lerEstadoBruto(caminho);
        if (bruto === null)
            return null;
        const migrado = (0, validate_1.migrarEstado)(JSON.parse(bruto));
        if (migrado)
            return migrado;
        return {
            simplesSemJaneiroEstadoIlegivel: true,
            backup: guardarBackupIlegivel(caminho),
        };
    }
    catch {
        return {
            simplesSemJaneiroEstadoIlegivel: true,
            backup: guardarBackupIlegivel(caminho),
        };
    }
}
/**
 * Salva o estado validado de novo aqui (nunca se confia no renderer,
 * baseline D2): estado fora do schema ou acima do teto devolve false
 * sem tocar no arquivo. Estado atual ilegível ganha quarentena datada
 * antes da sobrescrita; estado atual legível ou legado migrável é
 * substituído pela escrita atômica.
 */
function salvarEstadoArquivo(caminho, estado) {
    const validado = validate_1.estadoSchema.safeParse(estado);
    if (!validado.success)
        return false;
    const conteudo = JSON.stringify(validado.data);
    if (Buffer.byteLength(conteudo, 'utf-8') > exports.LIMITE_ESTADO_BYTES)
        return false;
    try {
        const brutoAtual = lerEstadoBruto(caminho);
        if (brutoAtual !== null && !(0, validate_1.migrarEstado)(JSON.parse(brutoAtual))) {
            guardarBackupIlegivel(caminho);
        }
    }
    catch {
        guardarBackupIlegivel(caminho);
    }
    escreverAtomico(caminho, conteudo);
    return true;
}
/**
 * Drill de rollback (camada 39 da matriz): restaura o estado a partir
 * de uma cópia de quarentena ou exportação anterior. O backup é lido
 * com o mesmo teto, migrado e revalidado antes de qualquer escrita;
 * backup inválido, ausente ou acima do teto devolve false e o estado
 * atual fica intacto. O estado atual ilegível ganha quarentena
 * datada antes de ser substituído pelo restaurado.
 */
function restaurarBackupArquivo(caminho, backup) {
    let bruto;
    try {
        bruto = lerEstadoBruto(backup);
    }
    catch {
        return false;
    }
    if (bruto === null)
        return false;
    let restaurado;
    try {
        restaurado = (0, validate_1.migrarEstado)(JSON.parse(bruto));
    }
    catch {
        return false;
    }
    if (!restaurado)
        return false;
    return salvarEstadoArquivo(caminho, restaurado);
}
