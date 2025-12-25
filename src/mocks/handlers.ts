import { http, HttpResponse, delay } from 'msw';
import type { AutomationAction, SimulationRequest, SimulationResult } from '../types/api';
import type { WorkflowNodeData } from '../types/workflow';

const automations: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'create_ticket', label: 'Create Ticket', params: ['system', 'priority'] },
];

function traverseWorkflow(nodes: WorkflowNodeData[], edges: { source: string; target: string }[]) {
  const issues: string[] = [];
  const startNodes = nodes.filter((n) => n.type === 'start');
  if (startNodes.length !== 1) {
    issues.push('Workflow must contain exactly one Start node.');
  }

  const endNodes = nodes.filter((n) => n.type === 'end');
  if (endNodes.length === 0) {
    issues.push('Workflow must contain at least one End node.');
  }

  const adjacency = new Map<string, string[]>();
  edges.forEach((edge) => {
    adjacency.set(edge.source, [...(adjacency.get(edge.source) ?? []), edge.target]);
  });

  const steps: { nodeId: string; message: string }[] = [];
  if (startNodes.length !== 1) {
    return { ok: false, issues, steps };
  }

  const visited = new Set<string>();
  const queue = [startNodes[0].id];

  while (queue.length) {
    const current = queue.shift()!;
    if (visited.has(current)) {
      issues.push(`Cycle detected at node ${current}.`);
      continue;
    }
    visited.add(current);
    const node = nodes.find((n) => n.id === current);
    if (!node) continue;

    steps.push({
      nodeId: node.id,
      message: describeNode(node),
    });

    const targets = adjacency.get(current) ?? [];
    targets.forEach((t) => queue.push(t));
  }

  if (endNodes.some((n) => visited.has(n.id))) {
    return { ok: issues.length === 0, issues: issues.length ? issues : undefined, steps };
  }

  issues.push('No path reaches an End node.');
  return { ok: false, issues, steps };
}

function describeNode(node: WorkflowNodeData) {
  switch (node.type) {
    case 'start':
      return `Start: ${node.label}`;
    case 'task':
      return `Task "${node.label}" assigned to ${node.assignee ?? 'unassigned'}`;
    case 'approval':
      return `Approval "${node.label}" by ${node.approverRole ?? 'unspecified role'}`;
    case 'automated':
      return `Automated step "${node.label}" action ${node.actionId ?? 'not set'}`;
    case 'end':
      return `End: ${node.label || 'Complete'}`;
  }
}

export const handlers = [
  http.get('/automations', async () => {
    await delay(200);
    return HttpResponse.json(automations);
  }),
  http.post('/simulate', async ({ request }) => {
    const body = (await request.json()) as SimulationRequest;
    await delay(300);
    const result: SimulationResult = traverseWorkflow(body.workflow.nodes, body.workflow.edges);
    return HttpResponse.json(result);
  }),
];

