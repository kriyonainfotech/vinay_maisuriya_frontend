import { getSiteCopy } from '../../utils/siteSettings';
import { AdminSectionCard } from './AdminSectionCard';
import { ColorPaletteEditor } from './ColorPaletteEditor';

export function SiteSettingsEditor({ settings, sectionControls, updateSection }) {
  const copy = getSiteCopy(settings);
  const setColors = (patch) => updateSection('siteSettings', (current) => ({
    ...current,
    copy: { ...current?.copy, ...patch },
  }));

  return (
    <AdminSectionCard title="Color Palette" controls={sectionControls('siteSettings')}>
      <div className="admin-section-target" id="admin-color-palette">
        <ColorPaletteEditor settings={settings} copy={copy} setColors={setColors} />
      </div>
    </AdminSectionCard>
  );
}
