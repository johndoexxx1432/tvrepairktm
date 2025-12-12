import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;

    console.log("Install result:", result.outcome);

    setShowBanner(false);
    setDeferredPrompt(null);
  };

  if (!showBanner) return null;

  return (
    <div style={{
      position: "fixed",
      bottom: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      background: "#0EA5E9",
      padding: "10px 18px",
      color: "#fff",
      borderRadius: "10px",
      zIndex: 9999,
      display: "flex",
      alignItems: "center",
      gap: "12px"
    }}>
      <span>Install TV Repair Kathmandu App?</span>

      <button
        onClick={handleInstall}
        style={{
          background: "#fff",
          color: "#0EA5E9",
          padding: "6px 12px",
          borderRadius: "6px"
        }}
      >
        Install
      </button>

      <button
        onClick={() => setShowBanner(false)}
        style={{
          background: "transparent",
          border: "1px solid white",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px"
        }}
      >
        Close
      </button>
    </div>
  );
}
