import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import ProviderGate from "./components/ProviderGate";
import { registerServiceWorker } from "./services/pwaService";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("❌ Could not find #root element");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <ProviderGate>
        <App />
      </ProviderGate>
    </BrowserRouter>
  </React.StrictMode>
);

registerServiceWorker();
