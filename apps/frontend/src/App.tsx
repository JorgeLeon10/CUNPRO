// src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ProgramProvider } from './context/ProgramContext';
import { AudioProvider } from './pages/audio/AudioProvider';
import AppRouter from './router/AppRouter';
import './App.css';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AudioProvider>
          <ProgramProvider>
            <AppRouter />
          </ProgramProvider>
        </AudioProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
