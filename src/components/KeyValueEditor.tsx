import { useState } from 'react';

type KeyValue = { key: string; value: string };

interface Props {
  label: string;
  values: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
}

export function KeyValueEditor({ label, values, onChange }: Props) {
  const [draft, setDraft] = useState<KeyValue>({ key: '', value: '' });

  const entries = Object.entries(values);

  const addEntry = () => {
    if (!draft.key) return;
    onChange({ ...values, [draft.key]: draft.value });
    setDraft({ key: '', value: '' });
  };

  const removeEntry = (key: string) => {
    const next = { ...values };
    delete next[key];
    onChange(next);
  };

  return (
    <div className="field-group">
      <div className="field-label">{label}</div>
      <div className="kv-list">
        {entries.length === 0 && <div className="muted">No fields yet.</div>}
        {entries.map(([key, value]) => (
          <div key={key} className="kv-row">
            <div>
              <div className="kv-key">{key}</div>
              <div className="kv-value">{value}</div>
            </div>
            <button type="button" className="ghost" onClick={() => removeEntry(key)}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="kv-add">
        <input
          placeholder="key"
          value={draft.key}
          onChange={(e) => setDraft((prev) => ({ ...prev, key: e.target.value }))}
        />
        <input
          placeholder="value"
          value={draft.value}
          onChange={(e) => setDraft((prev) => ({ ...prev, value: e.target.value }))}
        />
        <button type="button" onClick={addEntry}>
          Add
        </button>
      </div>
    </div>
  );
}

