// src/main.tsx
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx'
import './index.css';
import { AuthProvider } from './context/AuthContext'
import { ProgramProvider } from './context/ProgramContext';
import SplashScreen from './components/ui/SplashScreen';
import AppRouter from './router/AppRouter';
import { AudioProvider } from './pages/audio/AudioProvider';

// eslint-disable-next-line react-refresh/only-export-components
const MainApp: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const splashDuration = 1000;
    const fadeDuration = 500;

    const splashTimer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        setShowSplash(false);
      }, fadeDuration);
    }, splashDuration);

    return () => clearTimeout(splashTimer);
  }, []);

  if (showSplash) return <SplashScreen fadeOut={fadeOut} />;

  return (
    <AuthProvider>
      <AudioProvider>
      <ProgramProvider>
        <AppRouter/>
      </ProgramProvider>
       </AudioProvider>
    </AuthProvider>
);
};

ReactDOM.createRoot(document.getElementById('root')!).render(<MainApp />);
