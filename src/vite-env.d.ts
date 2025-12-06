/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

// Declaração de tipos para o evento beforeinstallprompt do PWA
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface WindowEventMap {
  beforeinstallprompt: BeforeInstallPromptEvent;
}
