import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/hooks/AuthProvider';
import { AppShell } from '@/shared/components/layout/AppShell';
import { QueryProvider } from './providers/QueryProvider';
import { AppRouter } from './router/AppRouter';

export function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppShell>
            <AppRouter />
          </AppShell>
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  );
}
