import { useRegisterSW } from "virtual:pwa-register/react";

export function usePWA() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log("Service Worker registrado:", r);
    },
    onRegisterError(error) {
      console.error("Erro ao registrar Service Worker:", error);
    },
  });

  const closePrompt = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  const updateSW = async () => {
    await updateServiceWorker(true);
    setNeedRefresh(false);
  };

  return {
    needRefresh,
    offlineReady,
    closePrompt,
    updateSW,
  };
}