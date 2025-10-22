// src/main.tsx
import { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { setAuthToken } from "./services/api"; // ✅ nuevo import

// Providers de tu app
import { AuthProvider } from "./context/AuthContext";
import ProgramProvider from "./context/ProgramContext";
import { AudioProvider } from "./pages/audio/AudioProvider";

// Router principal
import AppRouter from "./router/AppRouter";

// Pantalla de Splash
import SplashScreen from "./components/Ui/SplashScreen";

// React Query
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

// ✅ restaura Authorization en axios al boot
setAuthToken(localStorage.getItem("token"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 60_000,
    },
  },
});

// eslint-disable-next-line react-refresh/only-export-components
const MainApp = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const splashDuration = 1000; // ms
    const fadeDuration = 500; // ms

    const splashTimer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setShowSplash(false), fadeDuration);
    }, splashDuration);

    return () => clearTimeout(splashTimer);
  }, []);

  if (showSplash) return <SplashScreen fadeOut={fadeOut} />;

  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools initialIsOpen={false} />
      <AuthProvider>
        <AudioProvider>
          <ProgramProvider>
            <AppRouter />
          </ProgramProvider>
        </AudioProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

ReactDOM.createRoot(document.getElementById("root")!).render(<MainApp />);
