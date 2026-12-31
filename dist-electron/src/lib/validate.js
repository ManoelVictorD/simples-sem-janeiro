"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.estadoSchema = void 0;
exports.migrarEstado = migrarEstado;
exports.importarJSON = importarJSON;
// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
const zod_1 = require("zod");
const core_1 = require("./core");
const dataIso = zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const clienteSchema = zod_1.z.object({
    id: zod_1.z.string().trim().min(1).max(60),
    nome: zod_1.z.string().trim().min(1).max(core_1.LIMITES.nome),
    situacao: zod_1.z.enum(['ja-no-simples', 'empresa-aberta-fora', 'mei', 'empresa-nova', 'excluida', 'hibrido-ibs-cbs']),
    pedidoNaJanela: zod_1.z.boolean(),
    pendencia: zod_1.z.boolean(),
});
const parametrosSchema = zod_1.z.object({
    fonte: zod_1.z.string().trim().max(core_1.LIMITES.campo),
    atualizadoEm: dataIso, validade: dataIso,
});
const itemChecklistSchema = zod_1.z.object({
    id: zod_1.z.string().trim().min(1).max(60),
    descricao: zod_1.z.string().trim().max(300),
    responsavel: zod_1.z.string().trim().max(80),
    feito: zod_1.z.boolean(),
});
exports.estadoSchema = zod_1.z.object({
    versao: zod_1.z.literal(1),
    escritorio: zod_1.z.string().trim().max(core_1.LIMITES.escritorio),
    clientes: zod_1.z.array(clienteSchema).max(core_1.LIMITES.clientes),
    parametros: parametrosSchema,
    checklist: zod_1.z.array(itemChecklistSchema).max(core_1.LIMITES.checklist),
});
function migrarEstado(bruto) {
    if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto))
        return null;
    const registro = bruto;
    const versao = registro.versao;
    if (versao === 1) {
        const parsed = exports.estadoSchema.safeParse(bruto);
        return parsed.success ? parsed.data : null;
    }
    if (versao !== undefined && versao !== 0)
        return null;
    const parametrosLegado = (typeof registro.parametros === 'object' && registro.parametros !== null
        && !Array.isArray(registro.parametros)) ? registro.parametros : {};
    const candidato = {
        versao: 1,
        escritorio: registro.escritorio ?? '',
        clientes: registro.clientes ?? [],
        parametros: { ...(0, core_1.parametrosPadrao)(), ...parametrosLegado },
        checklist: registro.checklist ?? (0, core_1.checklistPadrao)(),
    };
    const parsed = exports.estadoSchema.safeParse(candidato);
    return parsed.success ? parsed.data : null;
}
function importarJSON(texto) {
    if (typeof texto !== 'string' || texto.length > 5_000_000)
        return null;
    try {
        return migrarEstado(JSON.parse(texto));
    }
    catch {
        return null;
    }
}
