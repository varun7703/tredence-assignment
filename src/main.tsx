import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

const rootEl = document.getElementById('root')!;
const root = createRoot(rootEl);

async function bootstrap() {
  if (import.meta.env.DEV) {
    const { setupMocks } = await import('./mocks');
    await setupMocks();
  }

  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

bootstrap();
