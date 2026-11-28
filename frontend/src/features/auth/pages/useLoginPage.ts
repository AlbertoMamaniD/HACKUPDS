import { useRef, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BrandShovelHandle } from '@/shared/components/ui/BrandShovel/BrandShovel';
import { useAuth } from '../hooks/useAuth';

export function useLoginPage() {
  const { accounts, demoEnabled, googleEnabled, error, switchUser } = useAuth();
  const navigate = useNavigate();
  const logo = useRef<BrandShovelHandle>(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState<'demo' | 'google' | null>(null);
  const [failure, setFailure] = useState('');
  const demo = accounts.find(({ id }) => id === 'client-lucia') ?? accounts[0];

  async function enterDemo() {
    if (!demo || submitting.current) return;
    submitting.current = true;
    setPending('demo');
    setFailure('');
    const ready = logo.current?.play();
    try {
      await switchUser(demo.id, ready);
      navigate('/', { replace: true });
    } catch {
      setFailure('No pudimos abrir la demo. Vuelve a intentarlo.');
    } finally {
      submitting.current = false;
      setPending(null);
    }
  }

  async function enterGoogle(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (submitting.current) return;
    const destination = event.currentTarget.href;
    submitting.current = true;
    setPending('google');
    await logo.current?.play();
    window.location.assign(destination);
  }

  return { logo, pending, failure, error, demoEnabled, googleEnabled, canEnterDemo: Boolean(demo), enterDemo, enterGoogle };
}
