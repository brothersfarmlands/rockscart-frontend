import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import { setUpInstall } from "./install";
import "./styles.css";
setUpInstall();
const element = document.getElementById("root");
if (!element) throw new Error("RocksCart mount element missing.");
createRoot(element).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
