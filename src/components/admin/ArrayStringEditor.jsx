import { useEffect, useRef } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAdminConfirm } from './AdminConfirmContext';

export function ArrayStringEditor({ label, items = [], onChange, placeholder = 'Add item...', addLabel = 'Add' }) {
  const confirmDelete = useAdminConfirm();
  const updateItem = (idx, value) => {
    const next = [...items];
    next[idx] = value;
    onChange(next);
  };

  const newItem = useRef(null);
  const lastInput = useRef(null);

  useEffect(() => {
    if (newItem.current === items.length - 1) {
      lastInput.current?.focus();
      newItem.current = null;
    }
  }, [items.length]);

  const addItem = () => {
    newItem.current = items.length;
    onChange([...items, '']);
  };
  const removeItem = (idx) => {
    const doRemove = () => onChange(items.filter((_, i) => i !== idx));
    if (!confirmDelete) return doRemove();
    const itemLabel = items[idx]?.trim() || `${label} ${idx + 1}`;
    confirmDelete({
      title: 'Confirm Delete',
      message: `Remove "${itemLabel}"?`,
      onConfirm: doRemove,
    });
  };

  return (
    <div className="field-group">
      <div className="admin-row-between">
        <label className="field-label">{label}</label>
        <Button type="button" variant="secondary" size="sm" onClick={addItem}>
          <Plus size={14} /> {addLabel}
        </Button>
      </div>
      <div className="admin-stack-sm">
        {items.map((item, idx) => (
          <div key={idx} className="admin-inline-row">
            <input
              ref={idx === items.length - 1 ? lastInput : null}
              type="text"
              className="field-input"
              value={item}
              placeholder={placeholder}
              aria-label={label + ' ' + (idx + 1)}
              onChange={(e) => updateItem(idx, e.target.value)}
            />
            <button
              type="button"
              className="admin-icon-trash"
              onClick={() => removeItem(idx)}
              aria-label={'Remove ' + label.toLowerCase() + ' ' + (idx + 1)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

