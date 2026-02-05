/**
 * Sistema de Logs de Atividade em Tempo Real
 * Registra todas as ações de IYAORUN para monitoramento
 */

export interface ActivityLog {
  id: string;
  timestamp: Date;
  type: 'instagram' | 'learning' | 'decision' | 'content' | 'system';
  action: string;
  details: string;
  status: 'success' | 'error' | 'in_progress';
  metadata?: any;
}

// Armazena logs em memória (últimos 100)
const activityLogs: ActivityLog[] = [];
const MAX_LOGS = 100;

/**
 * Adiciona novo log de atividade
 */
export function logActivity(
  type: ActivityLog['type'],
  action: string,
  details: string,
  status: ActivityLog['status'] = 'success',
  metadata?: any
): void {
  const log: ActivityLog = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
    type,
    action,
    details,
    status,
    metadata
  };

  // Adiciona no início (mais recente primeiro)
  activityLogs.unshift(log);

  // Mantém apenas os últimos MAX_LOGS
  if (activityLogs.length > MAX_LOGS) {
    activityLogs.pop();
  }

  // Log no console também
  const emoji = {
    instagram: '📸',
    learning: '🧠',
    decision: '🤔',
    content: '✨',
    system: '⚙️'
  }[type];

  const statusEmoji = {
    success: '✅',
    error: '❌',
    in_progress: '⏳'
  }[status];

  console.log(`${emoji} [${type.toUpperCase()}] ${statusEmoji} ${action}: ${details}`);
}

/**
 * Obtém logs recentes
 */
export function getRecentLogs(limit: number = 50): ActivityLog[] {
  return activityLogs.slice(0, limit);
}

/**
 * Obtém logs por tipo
 */
export function getLogsByType(type: ActivityLog['type'], limit: number = 20): ActivityLog[] {
  return activityLogs.filter(log => log.type === type).slice(0, limit);
}

/**
 * Limpa logs antigos
 */
export function clearOldLogs(): void {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const initialLength = activityLogs.length;
  
  // Remove logs com mais de 24 horas
  for (let i = activityLogs.length - 1; i >= 0; i--) {
    if (activityLogs[i].timestamp < oneDayAgo) {
      activityLogs.splice(i, 1);
    }
  }

  const removed = initialLength - activityLogs.length;
  if (removed > 0) {
    logActivity('system', 'Limpeza de logs', `${removed} logs antigos removidos`);
  }
}

/**
 * Obtém estatísticas de atividade
 */
export function getActivityStats() {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const oneDayAgo = now - 24 * 60 * 60 * 1000;

  const logsLastHour = activityLogs.filter(log => log.timestamp.getTime() > oneHourAgo);
  const logsLastDay = activityLogs.filter(log => log.timestamp.getTime() > oneDayAgo);

  return {
    total: activityLogs.length,
    lastHour: logsLastHour.length,
    lastDay: logsLastDay.length,
    byType: {
      instagram: activityLogs.filter(l => l.type === 'instagram').length,
      learning: activityLogs.filter(l => l.type === 'learning').length,
      decision: activityLogs.filter(l => l.type === 'decision').length,
      content: activityLogs.filter(l => l.type === 'content').length,
      system: activityLogs.filter(l => l.type === 'system').length
    },
    byStatus: {
      success: activityLogs.filter(l => l.status === 'success').length,
      error: activityLogs.filter(l => l.status === 'error').length,
      in_progress: activityLogs.filter(l => l.status === 'in_progress').length
    }
  };
}

// Limpar logs antigos a cada hora
setInterval(clearOldLogs, 60 * 60 * 1000);
