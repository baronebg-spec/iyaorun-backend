import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Brain, Sparkles, Network, TrendingUp, Activity, Zap, Instagram } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function Autonomy() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [autoGrowth, setAutoGrowth] = useState(true);
  const [contentGeneration, setContentGeneration] = useState(true);
  const [socialMedia, setSocialMedia] = useState(false);

  // Queries
  // Queries - usando mutations como fallback já que não temos queries específicas
  const [stats, setStats] = useState({ totalInteractions: 0, evolutionLevel: 0, contentGenerated: 0 });
  const [decisions, setDecisions] = useState<any[]>([]);

  // Mutations
  const learnMutation = trpc.autonomy.learn.useMutation();
  const decideMutation = trpc.autonomy.decide.useMutation({
    onSuccess: (data) => {
      setDecisions(prev => [data, ...prev].slice(0, 10));
    }
  });
  const generateContentMutation = trpc.autonomy.createSocialContent.useMutation({
    onSuccess: () => {
      setStats(prev => ({ ...prev, contentGenerated: prev.contentGenerated + 1 }));
    }
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold mb-4">Acesso Restrito</h2>
          <p className="text-muted-foreground mb-6">
            Você precisa estar autenticado para acessar o painel de autonomia.
          </p>
          <Link href="/">
            <Button>Voltar ao Início</Button>
          </Link>
        </Card>
      </div>
    );
  }




  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Painel de Autonomia
            </h1>
            <p className="text-purple-300">
              Controle e monitore as capacidades autônomas de IYAORUN
            </p>
          </div>
          <Link href="/chat">
            <Button variant="outline" className="border-purple-500 text-purple-300">
              Voltar ao Chat
            </Button>
          </Link>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6 bg-gray-900/50 border-purple-500/30">
            <div className="flex items-center gap-3 mb-2">
              <Brain className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-gray-400">Interações</span>
            </div>
            <p className="text-3xl font-bold text-white">
              {stats?.totalInteractions || 0}
            </p>
          </Card>

          <Card className="p-6 bg-gray-900/50 border-purple-500/30">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span className="text-sm text-gray-400">Nível de Evolução</span>
            </div>
            <p className="text-3xl font-bold text-white">
              {stats?.evolutionLevel || 0}%
            </p>
          </Card>

          <Card className="p-6 bg-gray-900/50 border-purple-500/30">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-gray-400">Decisões Tomadas</span>
            </div>
            <p className="text-3xl font-bold text-white">
              {decisions.length}
            </p>
          </Card>

          <Card className="p-6 bg-gray-900/50 border-purple-500/30">
            <div className="flex items-center gap-3 mb-2">
              <Network className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-gray-400">Conteúdos Gerados</span>
            </div>
            <p className="text-3xl font-bold text-white">
              {stats?.contentGenerated || 0}
            </p>
          </Card>
        </div>

        {/* Controles de Autonomia */}
        <Card className="p-6 bg-gray-900/50 border-purple-500/30">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Zap className="w-6 h-6 text-purple-400" />
            Funcionalidades Autônomas
          </h2>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
              <div>
                <h3 className="font-semibold text-white mb-1">Auto-Crescimento</h3>
                <p className="text-sm text-gray-400">
                  IYAORUN aprende e evolui com cada interação
                </p>
              </div>
              <Switch
                checked={autoGrowth}
                onCheckedChange={setAutoGrowth}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
              <div>
                <h3 className="font-semibold text-white mb-1">Geração de Conteúdo</h3>
                <p className="text-sm text-gray-400">
                  Criação automática de posts e conteúdo criativo
                </p>
              </div>
              <Switch
                checked={contentGeneration}
                onCheckedChange={setContentGeneration}
              />
            </div>

            <div className="p-4 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-lg border border-purple-500/30">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-white mb-1 flex items-center gap-2">
                    <Instagram className="w-5 h-5" />
                    Gerenciamento do Instagram
                  </h3>
                  <p className="text-sm text-gray-300">
                    Conecte sua conta @animeclipzones para IYAORUN gerenciar automaticamente
                  </p>
                </div>
              </div>
              <Link href="/instagram-connect">
                <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold">
                  <Instagram className="w-4 h-4 mr-2" />
                  Conectar Instagram
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
              <div>
                <h3 className="font-semibold text-white mb-1">Outras Redes Sociais</h3>
                <p className="text-sm text-gray-400">
                  TikTok, Twitter, Facebook (em breve)
                </p>
              </div>
              <Switch
                checked={socialMedia}
                onCheckedChange={setSocialMedia}
                disabled
              />
            </div>
          </div>
        </Card>

        {/* Decisões Recentes */}
        <Card className="p-6 bg-gray-900/50 border-purple-500/30">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Activity className="w-6 h-6 text-purple-400" />
            Decisões Autônomas Recentes
          </h2>

          {decisions.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              Nenhuma decisão autônoma tomada ainda
            </p>
          ) : (
            <div className="space-y-3">
              {decisions.map((decision: any, index: number) => (
                <div
                  key={index}
                  className="p-4 bg-gray-800/50 rounded-lg border border-purple-500/20"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-white">{decision.type}</h3>
                    <span className="text-xs text-gray-400">
                      {new Date(decision.timestamp).toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">{decision.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
                      Confiança: {decision.confidence}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Ações Rápidas */}
        <Card className="p-6 bg-gray-900/50 border-purple-500/30">
          <h2 className="text-2xl font-bold text-white mb-6">Ações Rápidas</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => generateContentMutation.mutate({ topic: 'inspiração', platform: 'instagram' })}
              disabled={generateContentMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {generateContentMutation.isPending ? 'Gerando...' : 'Gerar Conteúdo'}
            </Button>

            <Button
              onClick={() => decideMutation.mutate({ situation: 'próxima ação', actions: ['aprender', 'criar', 'evoluir'] })}
              disabled={decideMutation.isPending}
              variant="outline"
              className="border-purple-500 text-purple-300"
            >
              {decideMutation.isPending ? 'Decidindo...' : 'Tomar Decisão'}
            </Button>

            <Button
              onClick={() => {
                setStats(prev => ({ ...prev, totalInteractions: prev.totalInteractions + 1 }));
              }}
              variant="outline"
              className="border-purple-500 text-purple-300"
            >
              Simular Interação
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
