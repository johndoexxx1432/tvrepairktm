import React, { useEffect, useState, useCallback, useContext, createContext } from "react";





const InstallAppBanner = () => {
  const [eventTrigger, setEventTrigger] = useState<any>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handler = (event: any) => {
      event.preventDefault();
      setEventTrigger(event);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const installApp = async () => {
    if (!eventTrigger) return;

    eventTrigger.prompt();
    const { outcome } = await eventTrigger.userChoice;

    if (outcome === "accepted") console.log("User installed the PWA");
    else console.log("User dismissed the installation");

    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        padding: "16px 22px",
        background: "#1d4ed8",
        color: "white",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
        zIndex: 9999,
      }}
    >
      <span>Install TV Repair Kathmandu App?</span>
      <button
        style={{
          background: "white",
          color: "#1d4ed8",
          padding: "6px 12px",
          borderRadius: "8px",
          fontWeight: "bold",
        }}
        onClick={installApp}
      >
        Install
      </button>
      <button
        style={{ color: "#fff", marginLeft: "10px" }}
        onClick={() => setVisible(false)}
      >
        ✕
      </button>
    </div>
  );
};

export default InstallAppBanner;

