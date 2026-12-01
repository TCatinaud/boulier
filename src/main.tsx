import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Le manifeste n'est pas dans index.html : en file://, Chrome le refuse et affiche une erreur CORS.
if (import.meta.env.PROD && location.protocol.startsWith("http")) {
  const manifeste = document.createElement("link");
  manifeste.rel = "manifest";
  manifeste.href = "./manifest.webmanifest";
  document.head.append(manifeste);
  navigator.serviceWorker?.register("./sw.js").catch(() => {});
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
