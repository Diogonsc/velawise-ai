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
  const { needRefresh, offlineReady, closePrompt, updateSW } = usePWA();

  return (
    <>
      {/* Notificação de atualização disponível */}
      <AlertDialog open={needRefresh} onOpenChange={closePrompt}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Nova versão disponível!</AlertDialogTitle>
            <AlertDialogDescription>
              Uma nova versão da aplicação está disponível. Deseja atualizar agora?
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