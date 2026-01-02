import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";

import { useToast } from "./ToastContext";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

interface PWAContextType {
  isInstallable: boolean;
  triggerInstallPrompt: () => void;
}

const PWAContext = createContext<PWAContextType | undefined>(undefined);

export const usePWA = (): PWAContextType => {
  const context = useContext(PWAContext);
  if (!context) throw new Error("usePWA must be used inside PWAProvider");
  return context;
};

export const PWAProvider = ({ children }: { children: ReactNode }) => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const { addToast } = useToast();

  // Listen for install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  // App installed
  useEffect(() => {
    const installedHandler = () => {
      addToast("App installed successfully!", "success");
      setDeferredPrompt(null);
    };

    window.addEventListener("appinstalled", installedHandler);
    return () => window.removeEventListener("appinstalled", installedHandler);
  }, [addToast]);

  const triggerInstallPrompt = useCallback(async () => {
    if (!deferredPrompt) {
      addToast("App cannot be installed right now.", "info");
      return;
    }

    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;

    console.log("Install prompt result:", result.outcome);

    setDeferredPrompt(null);
  }, [deferredPrompt, addToast]);

  return (
    <PWAContext.Provider
      value={{ isInstallable: !!deferredPrompt, triggerInstallPrompt }}
    >
      {children}
    </PWAContext.Provider>
  );
};

