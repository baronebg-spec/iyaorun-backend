import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import { Loader2, Monitor, CheckCircle2, XCircle, Play, Square, Key, Copy, Camera, Eye } from 'lucide-react';

export default function DesktopControl() {
  const toast = (opts: { title: string; description: string; variant?: string }) => {
    alert(`${opts.title}\n${opts.description}`);
  };
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [actionData, setActionData] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [visionAnalysis, setVisionAnalysis] = useState<string | null>(null);
  
  // Get current user
  const { data: user } = trpc.auth.me.useQuery();
  
  // Generate token for desktop
  const desktopToken = user ? `user_${user.id}_${Date.now()}` : null;
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: 'Copiado!', description: 'Token copiado para área de transferência' });
  };
  
  // Queries
  const { data: connectionStatus, refetch: refetchStatus } = trpc.desktop.checkConnection.useQuery(
    undefined,
    { refetchInterval: 5000 }
  );
  
  const { data: availableCommands } = trpc.desktop.getAvailableCommands.useQuery();
  
  // Mutations
  const sendCommand = trpc.desktop.sendCommand.useMutation({
    onSuccess: () => {
      toast({
        title: 'Comando enviado!',
        description: 'O desktop está executando o comando...',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao enviar comando',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  const executeAction = trpc.desktop.executeAction.useMutation({
    onSuccess: () => {
      toast({
        title: 'Ação executada!',
        description: 'O desktop executou a ação com sucesso.',
      });
      setActionData({});
    },
    onError: (error) => {
      toast({
        title: 'Erro ao executar ação',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  const instagramAction = trpc.desktop.instagramAction.useMutation({
    onSuccess: () => {
      toast({
        title: 'Ação do Instagram enviada!',
        description: 'O desktop está processando a ação...',
      });
      setActionData({});
    },
    onError: (error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  const captureAndAnalyze = trpc.desktop.captureAndAnalyze.useMutation({
    onSuccess: (data) => {
      setScreenshot(data.screenshot);
      setVisionAnalysis(typeof data.description === 'string' ? data.description : JSON.stringify(data.description));
      toast({
        title: '👁️ IYAORUN viu a tela!',
        description: 'Screenshot capturado e analisado com sucesso.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao capturar screenshot',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  const handleExecuteAction = () => {
    if (!selectedAction) {
      toast({
        title: 'Selecione uma ação',
        description: 'Por favor, escolha uma ação para executar.',
        variant: 'destructive',
      });
      return;
    }
    
    executeAction.mutate({
      action: selectedAction as any,
      data: actionData,
    });
  };
  
  const handleInstagramAction = (action: string) => {
    instagramAction.mutate({
      action: action as any,
      data: actionData,
    });
  };
  
  const handleQuickCommand = (command: string) => {
    sendCommand.mutate({
      command,
      params: {},
    });
  };
  
  return (
    <div className="container max-w-6xl py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Controle Desktop</h1>
        <p className="text-muted-foreground">
          Controle seu computador remotamente através de IYAORUN
        </p>
      </div>
      
      {/* Token de Autenticação */}
      {user && (
        <Card className="mb-6 border-purple-200 bg-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-purple-600" />
              Token de Autenticação
            </CardTitle>
            <CardDescription>
              Use este token para conectar o desktop à sua conta
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="userId">User ID</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="userId"
                  value={user.id}
                  readOnly
                  className="font-mono bg-white"
                />
                <Button
                  onClick={() => copyToClipboard(user.id.toString())}
                  variant="outline"
                  size="icon"
                >
                  {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            {desktopToken && (
              <div>
                <Label htmlFor="token">Token</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="token"
                    value={desktopToken}
                    readOnly
                    className="font-mono text-xs bg-white"
                  />
                  <Button
                    onClick={() => copyToClipboard(desktopToken)}
                    variant="outline"
                    size="icon"
                  >
                    {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  💡 Copie este token e cole no aplicativo desktop
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Status de Conexão */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Status da Conexão
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {connectionStatus?.connected ? (
                <>
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                  <div>
                    <p className="font-semibold text-green-600">Desktop Conectado</p>
                    <p className="text-sm text-muted-foreground">
                      {connectionStatus.clients.length} cliente(s) ativo(s)
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 text-red-500" />
                  <div>
                    <p className="font-semibold text-red-600">Desktop Offline</p>
                    <p className="text-sm text-muted-foreground">
                      Abra o aplicativo desktop no seu computador
                    </p>
                  </div>
                </>
              )}
            </div>
            
            <Button
              onClick={() => refetchStatus()}
              variant="outline"
              size="sm"
            >
              Atualizar
            </Button>
          </div>
          
          {!connectionStatus?.connected && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm font-semibold mb-2">Como conectar:</p>
              <ol className="text-sm space-y-1 list-decimal list-inside">
                <li>Baixe o aplicativo desktop IYAORUN</li>
                <li>Execute o arquivo Python</li>
                <li>Aguarde a conexão (status ficará verde)</li>
                <li>Comece a enviar comandos!</li>
              </ol>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Sistema de Visão */}
      <Card className="mb-6 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-purple-600" />
            Visão IYAORUN
          </CardTitle>
          <CardDescription>
            IYAORUN pode ver sua tela e analisar o que está acontecendo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              onClick={() => captureAndAnalyze.mutate({ prompt: "O que você está vendo nesta tela? Descreva em detalhes." })}
              disabled={!connectionStatus?.connected || captureAndAnalyze.isPending}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {captureAndAnalyze.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Capturando...
                </>
              ) : (
                <>
                  <Camera className="mr-2 h-4 w-4" />
                  Tirar Screenshot e Analisar
                </>
              )}
            </Button>
          </div>
          
          {screenshot && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-semibold mb-2 block">Screenshot Capturado:</Label>
                <img 
                  src={`data:image/png;base64,${screenshot}`} 
                  alt="Screenshot" 
                  className="w-full rounded-lg border-2 border-purple-200 shadow-lg"
                />
              </div>
              
              {visionAnalysis && (
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <Label className="text-sm font-semibold mb-2 block flex items-center gap-2">
                    <Eye className="h-4 w-4 text-purple-600" />
                    Análise de IYAORUN:
                  </Label>
                  <p className="text-sm whitespace-pre-wrap">{visionAnalysis}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Comandos Rápidos */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Comandos Rápidos</CardTitle>
          <CardDescription>
            Ações rápidas para controlar o modo de operação
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button
              onClick={() => handleQuickCommand('start_autonomous')}
              disabled={!connectionStatus?.connected || sendCommand.isPending}
              className="h-20"
              variant="outline"
            >
              <div className="text-center">
                <Play className="h-5 w-5 mx-auto mb-1" />
                <div className="text-sm">Iniciar Autônomo</div>
              </div>
            </Button>
            
            <Button
              onClick={() => handleQuickCommand('stop_autonomous')}
              disabled={!connectionStatus?.connected || sendCommand.isPending}
              className="h-20"
              variant="outline"
            >
              <div className="text-center">
                <Square className="h-5 w-5 mx-auto mb-1" />
                <div className="text-sm">Parar Autônomo</div>
              </div>
            </Button>
            
            <Button
              onClick={() => handleQuickCommand('start_learning')}
              disabled={!connectionStatus?.connected || sendCommand.isPending}
              className="h-20"
              variant="outline"
            >
              <div className="text-center">
                <Play className="h-5 w-5 mx-auto mb-1" />
                <div className="text-sm">Iniciar Aprendizado</div>
              </div>
            </Button>
            
            <Button
              onClick={() => handleQuickCommand('stop_learning')}
              disabled={!connectionStatus?.connected || sendCommand.isPending}
              className="h-20"
              variant="outline"
            >
              <div className="text-center">
                <Square className="h-5 w-5 mx-auto mb-1" />
                <div className="text-sm">Parar Aprendizado</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Controle de PC */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Controle do PC</CardTitle>
          <CardDescription>
            Execute ações no seu computador remotamente
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="action">Selecione a Ação</Label>
            <Select value={selectedAction} onValueChange={setSelectedAction}>
              <SelectTrigger id="action">
                <SelectValue placeholder="Escolha uma ação..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open_program">Abrir Programa</SelectItem>
                <SelectItem value="mouse_click">Clicar Mouse</SelectItem>
                <SelectItem value="keyboard_type">Digitar Texto</SelectItem>
                <SelectItem value="screenshot">Capturar Tela</SelectItem>
                <SelectItem value="open_file">Abrir Arquivo</SelectItem>
                <SelectItem value="run_script">Executar Script</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {selectedAction === 'open_program' && (
            <div>
              <Label htmlFor="program_name">Nome do Programa</Label>
              <Input
                id="program_name"
                placeholder="Ex: notepad, chrome, calculator"
                value={actionData.program_name || ''}
                onChange={(e) => setActionData({ ...actionData, program_name: e.target.value })}
              />
            </div>
          )}
          
          {selectedAction === 'mouse_click' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="x">Posição X</Label>
                <Input
                  id="x"
                  type="number"
                  placeholder="0"
                  value={actionData.x || ''}
                  onChange={(e) => setActionData({ ...actionData, x: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="y">Posição Y</Label>
                <Input
                  id="y"
                  type="number"
                  placeholder="0"
                  value={actionData.y || ''}
                  onChange={(e) => setActionData({ ...actionData, y: e.target.value })}
                />
              </div>
            </div>
          )}
          
          {selectedAction === 'keyboard_type' && (
            <div>
              <Label htmlFor="text">Texto para Digitar</Label>
              <Textarea
                id="text"
                placeholder="Digite o texto que será digitado no PC..."
                value={actionData.text || ''}
                onChange={(e) => setActionData({ ...actionData, text: e.target.value })}
              />
            </div>
          )}
          
          {selectedAction === 'open_file' && (
            <div>
              <Label htmlFor="file_path">Caminho do Arquivo</Label>
              <Input
                id="file_path"
                placeholder="C:\Users\...\arquivo.txt"
                value={actionData.file_path || ''}
                onChange={(e) => setActionData({ ...actionData, file_path: e.target.value })}
              />
            </div>
          )}
          
          {selectedAction === 'run_script' && (
            <div>
              <Label htmlFor="script">Script/Comando</Label>
              <Textarea
                id="script"
                placeholder="echo Hello World"
                value={actionData.script || ''}
                onChange={(e) => setActionData({ ...actionData, script: e.target.value })}
              />
            </div>
          )}
          
          <Button
            onClick={handleExecuteAction}
            disabled={!connectionStatus?.connected || !selectedAction || executeAction.isPending}
            className="w-full"
          >
            {executeAction.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Executar Ação
          </Button>
        </CardContent>
      </Card>
      
      {/* Controle Instagram */}
      <Card>
        <CardHeader>
          <CardTitle>Controle do Instagram</CardTitle>
          <CardDescription>
            Gerencie o Instagram através do desktop
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Button
              onClick={() => handleInstagramAction('post')}
              disabled={!connectionStatus?.connected || instagramAction.isPending}
              variant="outline"
            >
              Criar Post
            </Button>
            
            <Button
              onClick={() => handleInstagramAction('comment')}
              disabled={!connectionStatus?.connected || instagramAction.isPending}
              variant="outline"
            >
              Comentar
            </Button>
            
            <Button
              onClick={() => handleInstagramAction('like')}
              disabled={!connectionStatus?.connected || instagramAction.isPending}
              variant="outline"
            >
              Curtir
            </Button>
            
            <Button
              onClick={() => handleInstagramAction('follow')}
              disabled={!connectionStatus?.connected || instagramAction.isPending}
              variant="outline"
            >
              Seguir
            </Button>
            
            <Button
              onClick={() => handleInstagramAction('dm')}
              disabled={!connectionStatus?.connected || instagramAction.isPending}
              variant="outline"
            >
              Enviar DM
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            ⚠️ Funcionalidades do Instagram em desenvolvimento
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
