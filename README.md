# HR Workflow Designer Prototype

React + React Flow prototype that lets HR admins compose and simulate internal workflows (onboarding, approvals, automated steps). Built with Vite + TypeScript and a mock API layer (MSW).

## Quick start

```bash
npm install
npm run dev
```

The mock API (MSW) auto-starts in dev. Available endpoints:
- `GET /automations` – returns available automation actions with required params.
- `POST /simulate` – accepts the serialized workflow graph and returns step-by-step execution + validation issues.

## Features

- Drag-and-drop canvas powered by React Flow with custom nodes for Start, Task, Approval, Automated, and End steps.
- Node palette sidebar; drop nodes onto canvas and connect with edges.
- Node-specific configuration panel with controlled forms:
  - Start: metadata key/value pairs.
  - Task: description, assignee, due date, custom fields.
  - Approval: approver role, auto-approve threshold.
  - Automated: pick action from mock API; dynamic parameter inputs.
  - End: completion message + summary toggle.
- Workflow sandbox panel that serializes the graph, calls `/simulate`, and shows validation issues plus ordered execution steps.
- Basic constraints: only one Start node; Start cannot have incoming edges; End node required for a valid simulation.

## Architecture

```
src/
  api/           // fetch helpers for mock endpoints
  components/    // sidebar, node form panel, simulation panel, shared editors
  mocks/         // MSW handlers for /automations and /simulate
  nodes/         // React Flow custom node renderers + styles
  types/         // workflow + API contracts
  App.tsx        // layout, React Flow wiring, state + simulation trigger
  main.tsx       // bootstraps MSW (dev only) then renders app
```

### State & data flow
- React Flow state via `useNodesState`/`useEdgesState`.
- Node form edits push updates back into React Flow nodes to keep canvas + forms in sync.
- Simulation uses the current React Flow graph serialized into `WorkflowGraph` types, posted to `/simulate`.
- Automation actions are fetched once on load and used to render dynamic parameter inputs.

### Mock API behavior
- `/automations` returns a small catalog with required parameter names.
- `/simulate` validates the graph (single Start, at least one End, no cycles on traversal, path to End) and emits an ordered log of visited nodes starting from Start.

## Assumptions & notes
- Single Start node enforced; additional drops are ignored.
- Validation is intentionally lightweight for the prototype; extend `mocks/handlers.ts` to add more rules.
- No persistence; refreshing clears the canvas state.
- Styling favors clarity over pixel-perfect UI.

## Future enhancements (not implemented)
- Import/export workflow JSON.
- Undo/redo and version history.
- Visual validation badges on nodes and edges.
- Auto-layout and mini-map.
- Persisted workflows backed by an API.
