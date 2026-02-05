/**
 * Sistema de Memória de IYAORUN
 * Registra todas as ações, comandos e aprendizados
 */

import { getDb } from './db';
import { iyaorunMemory, type IyaorunMemory } from '../drizzle/schema';
import { desc, eq, and } from 'drizzle-orm';

export type MemoryType = 'command' | 'action' | 'screenshot' | 'learning' | 'update' | 'conversation';

interface RecordMemoryParams {
  userId: number;
  type: MemoryType;
  content: string;
  context?: Record<string, any>;
  result?: string;
  success?: boolean;
  metadata?: Record<string, any>;
}

/**
 * Registrar evento na memória
 */
export async function recordMemory(params: RecordMemoryParams) {
  try {
    const db = await getDb();
    if (!db) {
      console.error('[Memory] Database not available');
      return;
    }
    
    await db.insert(iyaorunMemory).values({
      userId: params.userId,
      type: params.type,
      content: params.content,
      context: params.context || null,
      result: params.result || null,
      success: params.success ?? true,
      metadata: params.metadata || null,
    });
    
    console.log(`[Memory] Registrado: ${params.type} - ${params.content.substring(0, 50)}...`);
  } catch (error) {
    console.error('[Memory] Erro ao registrar:', error);
  }
}

/**
 * Buscar memórias recentes do usuário
 */
export async function getRecentMemories(userId: number, limit: number = 50) {
  try {
    const db = await getDb();
    if (!db) return [];
    
    const memories = await db
      .select()
      .from(iyaorunMemory)
      .where(eq(iyaorunMemory.userId, userId))
      .orderBy(desc(iyaorunMemory.timestamp))
      .limit(limit);
    
    return memories;
  } catch (error) {
    console.error('[Memory] Erro ao buscar memórias:', error);
    return [];
  }
}

/**
 * Buscar memórias por tipo
 */
export async function getMemoriesByType(userId: number, type: MemoryType, limit: number = 20) {
  try {
    const db = await getDb();
    if (!db) return [];
    
    const memories = await db
      .select()
      .from(iyaorunMemory)
      .where(and(
        eq(iyaorunMemory.userId, userId),
        eq(iyaorunMemory.type, type)
      ))
      .orderBy(desc(iyaorunMemory.timestamp))
      .limit(limit);
    
    return memories;
  } catch (error) {
    console.error('[Memory] Erro ao buscar memórias por tipo:', error);
    return [];
  }
}

/**
 * Obter resumo de atividades recentes
 */
export async function getActivitySummary(userId: number) {
  try {
    const recentMemories = await getRecentMemories(userId, 10);
    
    if (recentMemories.length === 0) {
      return 'Nenhuma atividade registrada ainda.';
    }
    
    const summary = recentMemories.map((m: IyaorunMemory) => {
      const time = new Date(m.timestamp).toLocaleString('pt-BR');
      const status = m.success ? '✅' : '❌';
      return `${status} [${time}] ${m.type}: ${m.content}`;
    }).join('\n');
    
    return summary;
  } catch (error) {
    console.error('[Memory] Erro ao gerar resumo:', error);
    return 'Erro ao buscar atividades.';
  }
}

/**
 * Contar memórias por tipo
 */
export async function countMemoriesByType(userId: number) {
  try {
    const db = await getDb();
    if (!db) return {};
    
    const memories = await db
      .select()
      .from(iyaorunMemory)
      .where(eq(iyaorunMemory.userId, userId));
    
    const counts: Record<string, number> = {};
    
    memories.forEach((m: IyaorunMemory) => {
      counts[m.type] = (counts[m.type] || 0) + 1;
    });
    
    return counts;
  } catch (error) {
    console.error('[Memory] Erro ao contar memórias:', error);
    return {};
  }
}
