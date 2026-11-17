import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { TerminalContextProvider } from "react-terminal";
import { NuqsAdapter } from "nuqs/adapters/react";
import LenisWrapper from "./hooks/Lenis.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <TerminalContextProvider>
        <NuqsAdapter>
          <LenisWrapper>
            <App />
          </LenisWrapper>
        </NuqsAdapter>
      </TerminalContextProvider>
    </BrowserRouter>
  </React.StrictMode>
);
