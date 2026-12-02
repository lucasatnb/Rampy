import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { iniciarAcessibilidade } from "./dados/acessibilidade";
import "./visual/estilos.css";

iniciarAcessibilidade();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
