import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@/shared/styles/reset.css';
import '@/shared/styles/tokens/colors.css';
import '@/shared/styles/tokens/typography.css';
import '@/shared/styles/tokens/spacing.css';
import '@/shared/styles/tokens/radius-shadows.css';
import '@/shared/styles/tokens/motion.css';
import '@/shared/styles/base.css';
import '@/shared/styles/motion.css';
import { App } from '@/app/App';

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
