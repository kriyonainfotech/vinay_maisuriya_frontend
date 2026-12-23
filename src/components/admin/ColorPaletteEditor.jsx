import { Check, Palette, RotateCcw } from 'lucide-react';
import {
  COLOR_PALETTE_FIELDS,
  COLOR_PALETTE_KEYS,
  COLOR_PALETTE_PRESETS,
  DEFAULT_PALETTE,
  getActivePaletteId,
  getSiteTheme,
  hasCustomColors,
  hexColor,
} from '../../utils/siteSettings';
import { Button } from '../ui/Button';
import './ColorPaletteEditor.css';

function buildResetPatch() {
  return Object.fromEntries(COLOR_PALETTE_KEYS.map((key) => [key, '']));
}

function getPresetSwatches(preset) {
  if (preset.swatches) return preset.swatches;
  const c = preset.colors;
  return [c.accent, c.heroBlue, c.secondary, c.surface, c.background];
}

export function ColorPaletteEditor({ settings, copy, setColors }) {
  const activePresetId = getActivePaletteId(copy);
  const modified = hasCustomColors(copy) || COLOR_PALETTE_KEYS.some((key) => Boolean(copy[key]?.trim()));
  const previewTheme = getSiteTheme(settings);

  const applyPreset = (preset) => {
    const patch = buildResetPatch();
    if (preset.id !== 'default') {
      COLOR_PALETTE_KEYS.forEach((key) => {
        patch[key] = preset.colors[key] || '';
      });
    }
    setColors(patch);
  };

  const resetAll = () => setColors(buildResetPatch());

  return (
    <div className="color-palette-editor">
      <div className="color-palette-toolbar">
        <div className="color-palette-toolbar-copy">
          <strong>
            <Palette size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Website Color Palette
            <span className="color-palette-status">
              {activePresetId === 'default'
                ? 'Default Active'
                : activePresetId === 'custom'
                  ? 'Custom Palette'
                  : COLOR_PALETTE_PRESETS.find((item) => item.id === activePresetId)?.name}
            </span>
          </strong>
          <span>Pick a ready-made palette or customize individual colors. Changes apply live after you click Save &amp; Publish.</span>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!modified}
          onClick={resetAll}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reset to Default Colors
        </Button>
      </div>

      <div className="color-palette-presets" role="group" aria-label="Color palette presets">
        {COLOR_PALETTE_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              className={isActive ? 'color-preset-card is-active' : 'color-preset-card'}
              aria-pressed={isActive}
              onClick={() => applyPreset(preset)}
            >
              <div className="color-preset-swatches" aria-hidden="true">
                {getPresetSwatches(preset).map((color, idx) => (
                  <span key={`${preset.id}-${idx}`} style={{ backgroundColor: color }} />
                ))}
              </div>
              <div className="color-preset-head">
                <strong>{preset.name}</strong>
                {isActive && <Check size={14} className="color-preset-check" aria-hidden="true" />}
              </div>
              <span className="color-preset-desc">{preset.description}</span>
            </button>
          );
        })}
      </div>

      <div className="color-palette-preview" style={previewTheme} aria-label="Live color palette preview">
        <div className="color-preview-announcement">Announcement Bar Preview</div>
        <div className="color-preview-hero">
          <span className="color-preview-brand">Dr. Vinay Maisuriya</span>
          <span className="color-preview-cta">Book 1-on-1 Call</span>
        </div>
        <div className="color-preview-body">
          <div className="color-preview-copy">
            <span className="color-preview-kicker">Featured Program</span>
            <strong>Preview Heading &amp; Palette</strong>
            <p>Sample description showing your background, text, muted copy, and accent buttons.</p>
          </div>
          <div className="color-preview-card">
            <div className="color-preview-stars" aria-hidden="true">★★★★★</div>
            <span>“Surface tint, divider border, and highlight preview.”</span>
          </div>
        </div>
      </div>

      <div className="color-palette-grid">
        {COLOR_PALETTE_FIELDS.map(({ key, label, description }) => {
          const rawValue = copy[key] || '';
          const validHex = hexColor(rawValue);
          const pickerValue = validHex || DEFAULT_PALETTE[key];
          const isOverridden = Boolean(rawValue.trim());

          return (
            <div key={key} className="color-field-card">
              <div className="color-field-top">
                <div className="color-field-label">
                  <strong>{label}</strong>
                  <small>{description}</small>
                </div>
              </div>
              <div className="color-field-controls">
                <input
                  type="color"
                  className="color-swatch-input"
                  aria-label={`${label} color picker`}
                  value={pickerValue}
                  onChange={(event) => setColors({ [key]: event.target.value.toLowerCase() })}
                />
                <input
                  type="text"
                  className="field-input color-hex-input"
                  aria-label={`${label} hex value`}
                  placeholder={`${DEFAULT_PALETTE[key]} (default)`}
                  value={rawValue}
                  onChange={(event) => setColors({ [key]: event.target.value })}
                  onBlur={(event) => {
                    const cleaned = event.target.value.trim();
                    if (!cleaned) setColors({ [key]: '' });
                    else if (hexColor(cleaned)) setColors({ [key]: hexColor(cleaned) });
                  }}
                />
                <button
                  type="button"
                  className="color-field-reset"
                  title={isOverridden ? `Reset ${label} to default (${DEFAULT_PALETTE[key]})` : 'Already using default'}
                  aria-label={`Reset ${label} to default`}
                  disabled={!isOverridden}
                  onClick={() => setColors({ [key]: '' })}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
