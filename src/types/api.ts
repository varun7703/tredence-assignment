import type { WorkflowGraph } from './workflow';

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationRequest {
  workflow: WorkflowGraph;
}

export interface SimulationStep {
  nodeId: string;
  message: string;
}

export interface SimulationResult {
  ok: boolean;
  issues?: string[];
  steps: SimulationStep[];
}

