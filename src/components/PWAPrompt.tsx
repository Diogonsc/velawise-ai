import { usePWA } from "@/hooks/usePWA";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function PWAPrompt() {
  const {
    needRefresh,
    offlineReady,
    closePrompt,
    updateSW,
    showInstallPrompt,
    installPWA,
    dismissInstallPrompt,
  } = usePWA();

  return (
    <>
      {/* Prompt de instalação do PWA */}
      <AlertDialog open={showInstallPrompt} onOpenChange={dismissInstallPrompt}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Instalar TradeVision AI</AlertDialogTitle>
            <AlertDialogDescription>
              Instale o TradeVision AI no seu dispositivo para acesso rápido e
              funcionamento offline. Você poderá usar a aplicação como um app
              nativo!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={dismissInstallPrompt}>
              Agora não
            </AlertDialogCancel>
            <AlertDialogAction onClick={installPWA}>
              Instalar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Notificação de atualização disponível */}
      <AlertDialog open={needRefresh} onOpenChange={closePrompt}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Nova versão disponível!</AlertDialogTitle>
            <AlertDialogDescription>
              Uma nova versão da aplicação está disponível. Deseja atualizar
              agora?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={closePrompt}>
              Mais tarde
            </AlertDialogCancel>
            <AlertDialogAction onClick={updateSW}>
              Atualizar agora
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Notificação de aplicação offline pronta */}
      {offlineReady && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <div className="rounded-lg bg-background border p-4 shadow-lg">
            <p className="text-sm font-medium">
              Aplicação pronta para funcionar offline!
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={closePrompt}
              className="mt-2"
            >
              Fechar
            </Button>
          </div>
        </div>
      )}
    </>
  );
}