import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { ProgramProvider } from "./context/ProgramContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ProgramProvider>
      <App />
    </ProgramProvider>
  </React.StrictMode>
);
