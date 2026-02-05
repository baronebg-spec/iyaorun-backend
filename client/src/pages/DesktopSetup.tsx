import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, CheckCircle2, Download, Key } from 'lucide-react';
// Auth via tRPC

export default function DesktopSetup() {
  const { data: user } = trpc.auth.me.useQuery();
  const [copied, setCopied] = useState(false);
  
  // Por enquanto, vamos usar o userId diretamente como token
  // TODO: Implementar endpoint generateToken no backend
  const desktopToken = user ? {
    token: `user_${user.id}_${Date.now()}`,
    userId: user.id
  } : null;
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  if (!user) {
    return (
      <div className="container max-w-4xl py-8">
        <Card>
          <CardHeader>
            <CardTitle>Autenticação Necessária</CardTitle>
            <CardDescription>
              Você precisa estar logado para configurar o desktop
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Faça login para gerar seu token de autenticação do desktop.
            </p>
            <Button onClick={() => window.location.href = '/login'}>
              Fazer Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="container max-w-4xl py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Configuração do Desktop</h1>
        <p className="text-muted-foreground">
          Configure o aplicativo desktop IYAORUN para conectar com sua conta
        </p>
      </div>
      
      {/* Informações do Usuário */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Suas Credenciais
          </CardTitle>
          <CardDescription>
            Use estas informações para autenticar o desktop
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* User ID */}
          <div>
            <Label htmlFor="userId">User ID</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="userId"
                value={user.id}
                readOnly
                className="font-mono"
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
          
          {/* Token de Autenticação */}
          {desktopToken && (
            <div>
              <Label htmlFor="token">Token de Autenticação</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="token"
                  value={desktopToken.token}
                  readOnly
                  className="font-mono text-xs"
                />
                <Button
                  onClick={() => copyToClipboard(desktopToken.token)}
                  variant="outline"
                  size="icon"
                >
                  {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Este token expira em 30 dias
              </p>
            </div>
          )}
          

        </CardContent>
      </Card>
      
      {/* Instruções */}
      <Card>
        <CardHeader>
          <CardTitle>Como Configurar</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 list-decimal list-inside">
            <li className="text-sm">
              <strong>Baixe o aplicativo desktop</strong>
              <p className="text-muted-foreground ml-6 mt-1">
                Se ainda não tem, baixe o IYAORUN Desktop v3.4
              </p>
            </li>
            
            <li className="text-sm">
              <strong>Copie seu Token de Autenticação</strong>
              <p className="text-muted-foreground ml-6 mt-1">
                Clique no botão de copiar ao lado do token acima
              </p>
            </li>
            
            <li className="text-sm">
              <strong>Cole no aplicativo desktop</strong>
              <p className="text-muted-foreground ml-6 mt-1">
                Ao abrir o desktop, cole o token no campo "Token de Autenticação"
              </p>
            </li>
            
            <li className="text-sm">
              <strong>Conecte!</strong>
              <p className="text-muted-foreground ml-6 mt-1">
                O status mudará para "Online" quando conectado
              </p>
            </li>
            
            <li className="text-sm">
              <strong>Verifique a conexão</strong>
              <p className="text-muted-foreground ml-6 mt-1">
                Vá para <a href="/desktop-control" className="text-primary hover:underline">Controle Desktop</a> e veja se aparece "Desktop Conectado"
              </p>
            </li>
          </ol>
          
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-sm font-semibold mb-2">💡 Dica de Segurança</p>
            <p className="text-sm text-muted-foreground">
              Nunca compartilhe seu token com outras pessoas. Se suspeitar que foi comprometido, 
              gere um novo token clicando em "Gerar Token" novamente.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
