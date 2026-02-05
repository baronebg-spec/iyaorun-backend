import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, CheckCircle2, Instagram, Copy, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function InstagramConnect() {
  const [cookies, setCookies] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success">("idle");

  const saveCookiesMutation = trpc.instagramLogin.saveCookiesManually.useMutation();

  const handleOpenEditThisCookie = () => {
    window.open(
      "https://chrome.google.com/webstore/detail/editthiscookie/fngmhnnpilhplaeedifhccceomclgfbg",
      "_blank"
    );
  };

  const handleSaveCookies = async () => {
    if (!cookies.trim()) {
      toast.error("Cole os cookies primeiro!");
      return;
    }

    try {
      setStatus("saving");
      const result = await saveCookiesMutation.mutateAsync({ cookies });

      if (result.success) {
        setStatus("success");
        toast.success(result.message);
      } else {
        setStatus("idle");
        toast.error(result.message);
      }
    } catch (error: any) {
      setStatus("idle");
      toast.error(`Erro: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl bg-black/80 border-purple-500/30 backdrop-blur">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Instagram className="w-16 h-16 text-purple-400" />
          </div>
          <CardTitle className="text-3xl font-bold text-white">
            Conectar Instagram
          </CardTitle>
          <CardDescription className="text-gray-300 text-lg">
            IYAORUN precisa se conectar ao @animeclipzones
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Status */}
          {status === "success" && (
            <div className="bg-green-950/50 border border-green-500/30 rounded-lg p-6">
              <div className="flex items-center gap-3 text-green-400">
                <CheckCircle2 className="w-6 h-6" />
                <span className="font-semibold">✅ Conectado com sucesso!</span>
              </div>
            </div>
          )}

          {status === "idle" && (
            <>
              {/* Instruções */}
              <div className="bg-purple-950/50 border border-purple-500/30 rounded-lg p-6 space-y-4">
                <h3 className="font-bold text-white text-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-purple-400" />
                  Como conectar (3 passos simples):
                </h3>

                <div className="space-y-4 text-gray-300">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center font-bold text-white">
                      1
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-1">Faça login no Instagram</p>
                      <p className="text-sm">
                        Abra{" "}
                        <a
                          href="https://www.instagram.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-400 hover:underline"
                        >
                          instagram.com
                        </a>{" "}
                        em uma nova aba e faça login com @animeclipzones
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center font-bold text-white">
                      2
                    </div>
                    <div className="space-y-2 flex-1">
                      <p className="font-semibold text-white mb-1">Instale EditThisCookie</p>
                      <p className="text-sm mb-2">
                        Instale a extensão <strong>EditThisCookie</strong> (oficial e segura) para exportar cookies facilmente
                      </p>
                      <Button
                        onClick={handleOpenEditThisCookie}
                        variant="outline"
                        className="w-full border-purple-500/50 text-purple-300 hover:bg-purple-950/30"
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Instalar EditThisCookie
                      </Button>
                      <p className="text-xs text-gray-400 mt-2">
                        Após instalar, clique no ícone 🍪 quando estiver no Instagram e clique em "Exportar" (seta para baixo)
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center font-bold text-white">
                      3
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white mb-2">Cole os cookies aqui</p>
                      <Textarea
                        value={cookies}
                        onChange={(e) => setCookies(e.target.value)}
                        placeholder='Cole aqui o JSON dos cookies (começará com "[")'
                        className="min-h-[120px] bg-gray-900/50 border-purple-500/30 text-gray-300 font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Botão Salvar */}
              <Button
                onClick={handleSaveCookies}
                disabled={!cookies.trim() || saveCookiesMutation.isPending}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-6 text-lg"
              >
                {saveCookiesMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Instagram className="w-5 h-5 mr-2" />
                    Conectar Instagram
                  </>
                )}
              </Button>
            </>
          )}

          {status === "success" && (
            <Button
              onClick={() => (window.location.href = "/autonomy")}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-6 text-lg"
            >
              Ir para Painel de Autonomia
            </Button>
          )}

          {/* Aviso de segurança */}
          <div className="bg-yellow-950/30 border border-yellow-500/30 rounded-lg p-4">
            <p className="text-yellow-200 text-sm">
              🔒 <strong>Seguro:</strong> Os cookies são salvos apenas no servidor IYAORUN. Nenhum dado é
              enviado para terceiros. Você pode revogar o acesso a qualquer momento fazendo logout no Instagram.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
