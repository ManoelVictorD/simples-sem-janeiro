// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { checklistPadrao, LIMITES, parametrosPadrao, type Estado } from './core';

const dataIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const clienteSchema = z.object({
  id: z.string().trim().min(1).max(60),
  nome: z.string().trim().min(1).max(LIMITES.nome),
  situacao: z.enum(['ja-no-simples', 'empresa-aberta-fora', 'mei', 'empresa-nova', 'excluida', 'hibrido-ibs-cbs']),
  pedidoNaJanela: z.boolean(),
  pendencia: z.boolean(),
});

const parametrosSchema = z.object({
  fonte: z.string().trim().max(LIMITES.campo),
  atualizadoEm: dataIso, validade: dataIso,
});

const itemChecklistSchema = z.object({
  id: z.string().trim().min(1).max(60),
  descricao: z.string().trim().max(300),
  responsavel: z.string().trim().max(80),
  feito: z.boolean(),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  escritorio: z.string().trim().max(LIMITES.escritorio),
  clientes: z.array(clienteSchema).max(LIMITES.clientes),
  parametros: parametrosSchema,
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist),
});

export function migrarEstado(bruto: unknown): Estado | null {
  if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) return null;
  const registro = bruto as Record<string, unknown>;
  const versao = registro.versao;
  if (versao === 1) {
    const parsed = estadoSchema.safeParse(bruto);
    return parsed.success ? parsed.data : null;
  }
  if (versao !== undefined && versao !== 0) return null;
  const parametrosLegado = (
    typeof registro.parametros === 'object' && registro.parametros !== null
    && !Array.isArray(registro.parametros)
  ) ? registro.parametros as Record<string, unknown> : {};
  const candidato = {
    versao: 1 as const,
    escritorio: registro.escritorio ?? '',
    clientes: registro.clientes ?? [],
    parametros: { ...parametrosPadrao(), ...parametrosLegado },
    checklist: registro.checklist ?? checklistPadrao(),
  };
  const parsed = estadoSchema.safeParse(candidato);
  return parsed.success ? parsed.data : null;
}

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    return migrarEstado(JSON.parse(texto));
  } catch {
    return null;
  }
}
