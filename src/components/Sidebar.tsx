import React from 'react';
import './Sidebar.css';

type PaletteItem = {
  type: string;
  label: string;
  description: string;
};

const items: PaletteItem[] = [
  { type: 'start', label: 'Start', description: 'Entry point' },
  { type: 'task', label: 'Task', description: 'Human action' },
  { type: 'approval', label: 'Approval', description: 'Manager/HR approval' },
  { type: 'automated', label: 'Automated', description: 'System action' },
  { type: 'end', label: 'End', description: 'Workflow complete' },
];

export function Sidebar() {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <h2>Node Palette</h2>
        <p>Drag onto the canvas to add steps.</p>
      </div>
      <div className="sidebar__items">
        {items.map((item) => (
          <div
            key={item.type}
            className="sidebar__item"
            onDragStart={(event) => onDragStart(event, item.type)}
            draggable
          >
            <div className="sidebar__item-title">{item.label}</div>
            <div className="sidebar__item-desc">{item.description}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}

