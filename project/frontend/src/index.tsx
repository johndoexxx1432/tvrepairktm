import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";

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
    <HashRouter>
      <ProviderGate>
        <App />
      </ProviderGate>
    </HashRouter>
  </React.StrictMode>
);

registerServiceWorker();
