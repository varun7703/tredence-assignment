export async function setupMocks() {
  const { worker } = await import('./browser');
  return worker.start({ onUnhandledRequest: 'bypass' });
}

