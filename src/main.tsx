import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App } from "./app/app";
import { initializeFree4Talk } from "./integrations/free4talk";
import { initializeWatchRoomController } from "./features/watch-room/controller";
import "./styles/global.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});

// Initialize the platform bridge before rendering the app. In local development,
// the bridge remains in preview mode until a real Free4Talk parent is available.
void initializeFree4Talk();
initializeWatchRoomController();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
