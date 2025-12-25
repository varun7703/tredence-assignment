import type { AutomationAction, SimulationRequest, SimulationResult } from '../types/api';

const headers = { 'Content-Type': 'application/json' };

export async function fetchAutomations(): Promise<AutomationAction[]> {
  const res = await fetch('/automations');
  if (!res.ok) {
    throw new Error('Failed to load automation actions');
  }
  return res.json();
}

export async function simulateWorkflow(payload: SimulationRequest): Promise<SimulationResult> {
  const res = await fetch('/simulate', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error('Simulation failed');
  }

  return res.json();
}

