import { createContext, useId } from 'react';
import { Check, Save } from 'lucide-react';
import { Button } from '../ui/Button';

export const AdminMediaUploadContext = createContext(null);

export function AdminSectionCard({ title, actions, controls, children }) {
  const titleId = useId();
  const { dirty, saving, uploading, disabled, save, beginUpload } = controls;
  const status = uploading ? 'Uploading media…' : saving ? 'Publishing…' : dirty ? 'Unpublished changes' : 'Published';

  return (
    <section
      aria-labelledby={titleId}
      className="admin-card admin-section-card"
      data-dirty={dirty}
    >
      <header className="admin-section-header">
        <div>
          <h3 id={titleId}>{title}</h3>
          <span className="admin-section-status" role="status">
            {!dirty && !uploading && !saving && <Check size={13} aria-hidden="true" />}
            {status}
          </span>
        </div>
        <div className="admin-section-actions">
          {actions}
          <Button
            variant={dirty ? 'gold' : 'secondary'}
            size="sm"
            aria-label={`Save & Publish ${title}`}
            loading={saving}
            disabled={!dirty || uploading || disabled}
            onClick={save}
          >
            {!saving && <Save size={14} aria-hidden="true" />}
            Save &amp; Publish
          </Button>
        </div>
      </header>
      <AdminMediaUploadContext.Provider value={{ beginUpload, uploading }}>
        {children}
      </AdminMediaUploadContext.Provider>
    </section>
  );
}
