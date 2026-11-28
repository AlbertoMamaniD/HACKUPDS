import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/hooks/AuthProvider';
import { QueryProvider } from './providers/QueryProvider';
import { AppRouter } from './router/AppRouter';

export function App() {
  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.getItem('chamba_theme') ??
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }, []);

  return (
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  );
}
