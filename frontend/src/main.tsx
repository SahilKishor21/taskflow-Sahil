import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

async function enableMocking() {
  const { worker } = await import("./mocks/browser");
  await worker.start({
    onUnhandledRequest: "bypass",
    quiet: false,
    serviceWorker: {
      url: "/mockServiceWorker.js",
    },
  });
}

function renderApp() {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

enableMocking().then(renderApp).catch((err) => {
  console.warn("[MSW] Failed to start:", err);
  renderApp();
});
