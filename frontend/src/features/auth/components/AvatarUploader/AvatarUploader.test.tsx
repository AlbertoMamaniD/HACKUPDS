import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AuthProvider } from '@/features/auth/hooks/AuthProvider';
import { UserAvatar } from '@/shared/components/ui/UserAvatar';
import { AvatarUploader } from './AvatarUploader';

const TINY_PNG_URI =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const DEMO_USER = {
  id: 'prov-mateo',
  name: 'Mateo Condori',
  email: 'mateo@tarija.demo',
  role: 'PROVIDER' as const,
  zone: 'Central' as const,
  avatarInitials: 'MC'
};

const server = setupServer(
  http.get('/api/v1/auth/demo-accounts', () => HttpResponse.json({ data: [DEMO_USER] })),
  http.post('/api/v1/auth/switch', () =>
    HttpResponse.json({ data: { user: DEMO_USER, token: 'test-token' } })
  ),
  http.put('/api/v1/auth/me/avatar', () =>
    HttpResponse.json({
      data: {
        user: { ...DEMO_USER, avatarUrl: TINY_PNG_URI },
        storageProvider: 'cloudinary'
      }
    })
  )
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('UserAvatar & AvatarUploader', () => {
  it('renders initials fallback and photo image cleanly', () => {
    const { rerender } = render(<UserAvatar name="Mateo Condori" initials="MC" />);
    expect(screen.getByText('MC')).toBeInTheDocument();

    rerender(<UserAvatar name="Mateo Condori" initials="MC" avatarUrl={TINY_PNG_URI} />);
    expect(screen.getByAltText('Foto de Mateo Condori')).toHaveAttribute('src', TINY_PNG_URI);
  });

  it('uploads an avatar image and shows Cloudinary confirmation with zero axe violations', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(
      <QueryClientProvider client={qc}>
        <AuthProvider>
          <AvatarUploader />
        </AuthProvider>
      </QueryClientProvider>
    );

    const input = await screen.findByLabelText(/Subir foto de perfil/i);
    const file = new File([new Uint8Array([137, 80, 78, 71])], 'foto.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText('Foto guardada en Cloudinary.')).toBeInTheDocument());
    expect(await axe(container)).toHaveNoViolations();
  });
});
