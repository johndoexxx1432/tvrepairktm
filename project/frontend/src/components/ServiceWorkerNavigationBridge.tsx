import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ServiceWorkerNavigationBridge = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "OPEN_NOTIFICATION_LINK" && typeof event.data.link === "string") {
        navigate(event.data.link);
      }
    };

    navigator.serviceWorker.addEventListener("message", handleMessage);
    return () => navigator.serviceWorker.removeEventListener("message", handleMessage);
  }, [navigate]);

  return null;
};

export default ServiceWorkerNavigationBridge;
