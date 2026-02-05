import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Monitor() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Query para buscar logs
  const logsQuery = trpc.monitoring.getLogs.useQuery(
    { limit: 100 },
    { 
      enabled: isAuthenticated,
      refetchInterval: 2000 // Atualiza a cada 2 segundos
    }
  );

  // Query para estatísticas
  const statsQuery = trpc.monitoring.getStats.useQuery(
    undefined,
    {
      enabled: isAuthenticated,
      refetchInterval: 5000 // Atualiza a cada 5 segundos
    }
  );

  useEffect(() => {
    if (logsQuery.data) {
      setLogs(logsQuery.data);
    }
  }, [logsQuery.data]);

  useEffect(() => {
    if (statsQuery.data) {
      setStats(statsQuery.data);
    }
  }, [statsQuery.data]);

  // Auto-scroll para o final
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-green-400 font-mono">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-green-400 font-mono text-center">
          <p className="mb-4">Access Denied. Authentication Required.</p>
          <Link href="/">
            <Button className="bg-green-600 hover:bg-green-700">Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  const getLogColor = (type: string) => {
    const colors: Record<string, string> = {
      instagram: "text-blue-400",
      learning: "text-purple-400",
      decision: "text-yellow-400",
      content: "text-pink-400",
      system: "text-green-400"
    };
    return colors[type] || "text-gray-400";
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      success: "text-green-400",
      error: "text-red-400",
      in_progress: "text-yellow-400"
    };
    return colors[status] || "text-gray-400";
  };

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono p-4">
      {/* Header */}
      <div className="border-2 border-green-600 p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">
            ╔═══════════════════════════════════════════════════════╗
          </h1>
        </div>
        <div className="text-center text-xl mb-2">
          ║  IYAORUN - SISTEMA DE MONITORAMENTO EM TEMPO REAL  ║
        </div>
        <div className="text-center">
          ╚═══════════════════════════════════════════════════════╝
        </div>
      </div>

      {/* Estatísticas */}
      {stats && (
        <div className="border border-green-600 p-4 mb-4 bg-gray-900 bg-opacity-50">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div>
              <div className="text-gray-500">TOTAL LOGS</div>
              <div className="text-xl text-green-400">{stats.total || 0}</div>
            </div>
            <div>
              <div className="text-gray-500">ÚLTIMA HORA</div>
              <div className="text-xl text-blue-400">{stats.lastHour || 0}</div>
            </div>
            <div>
              <div className="text-gray-500">INSTAGRAM</div>
              <div className="text-xl text-blue-400">{stats.byType?.instagram || 0}</div>
            </div>
            <div>
              <div className="text-gray-500">APRENDIZADO</div>
              <div className="text-xl text-purple-400">{stats.byType?.learning || 0}</div>
            </div>
            <div>
              <div className="text-gray-500">SUCESSO</div>
              <div className="text-xl text-green-400">{stats.byStatus?.success || 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* Logs */}
      <div className="border border-green-600 bg-black p-4 h-[600px] overflow-y-auto">
        <div className="text-xs space-y-1">
          {logs.length === 0 ? (
            <div className="text-gray-600">Aguardando atividade...</div>
          ) : (
            logs.map((log, index) => (
              <div key={index} className="flex gap-2">
                <span className="text-gray-600">
                  [{new Date(log.timestamp).toLocaleTimeString('pt-BR')}]
                </span>
                <span className={getLogColor(log.type)}>
                  [{log.type.toUpperCase()}]
                </span>
                <span className={getStatusColor(log.status)}>
                  {log.status === 'success' ? '✓' : log.status === 'error' ? '✗' : '⟳'}
                </span>
                <span className="text-white">
                  {log.action}:
                </span>
                <span className="text-gray-400">
                  {log.details}
                </span>
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 flex justify-between items-center text-xs">
        <div className="text-gray-600">
          Atualização automática a cada 2 segundos
        </div>
        <div className="flex gap-4">
          <Link href="/chat">
            <Button variant="outline" size="sm" className="border-green-600 text-green-400">
              Chat
            </Button>
          </Link>
          <Link href="/autonomy">
            <Button variant="outline" size="sm" className="border-green-600 text-green-400">
              Autonomia
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
