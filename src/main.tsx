import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Inject floating gradient orbs for colorful glassmorphism background
const orbContainer = document.createElement("div");
orbContainer.setAttribute("aria-hidden", "true");
orbContainer.innerHTML = `
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>
  <div class="orb orb-4"></div>
`;
document.body.prepend(orbContainer);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
