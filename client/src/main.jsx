import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Toaster } from "react-hot-toast";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>

    <Toaster
      position="top-right"
      reverseOrder={false}
      toastOptions={{
        duration: 3000,
        style: {
          background: "#1e293b",
          color: "#fff",
          borderRadius: "12px",
        },
      }}
    />

    <App />

  </StrictMode>
);