import { useContext, useId, useRef, useState } from 'react';
import { Film, Trash2, Upload } from 'lucide-react';
import { siteContentApi } from '../../api/siteContentApi';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { useAdminConfirm } from './AdminConfirmContext';
import { AdminMediaUploadContext } from './AdminSectionCard';

export function VideoField({ label, value = '', onChange, placeholder = '/uploads/... or YouTube/MP4 URL' }) {
  const { showToast } = useToast();
  const confirmDelete = useAdminConfirm();
  const mediaUpload = useContext(AdminMediaUploadContext);
  const fileInputRef = useRef(null);
  const urlInputId = useId();
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    const finishUpload = mediaUpload?.beginUpload();
    setUploading(true);
    try {
      const res = await siteContentApi.uploadVideo(file);
      onChange(res.data.url);
      showToast({
        title: 'Video Uploaded',
        message: 'Save & Publish this section to update the live video.',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Video Upload Failed',
        message: err.message,
        variant: 'error',
      });
    } finally {
      setUploading(false);
      finishUpload?.();
      input.value = '';
    }
  };

  const isDirectVideo = Boolean(value && !/youtube\.com|youtu\.be|vimeo\.com/i.test(value));

  return (
    <div className="field-group">
      {label && <label className="field-label" htmlFor={urlInputId}>{label}</label>}
      <div className="admin-image-field">
        {value ? (
          isDirectVideo ? (
            <video
              src={value}
              muted
              playsInline
              className="admin-image-preview"
            />
          ) : (
            <div
              className="admin-image-preview"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-gold-hover)',
              }}
            >
              <Film size={24} />
            </div>
          )
        ) : null}

        <div className="admin-image-controls">
          <input
            id={urlInputId}
            type="text"
            className="field-input"
            value={value}
            disabled={uploading}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={uploading}
            disabled={mediaUpload?.uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} />
            Upload Video
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={uploading}
              onClick={() => {
                if (!confirmDelete) return onChange('');
                confirmDelete({
                  title: 'Remove Video',
                  message: 'Remove this video from the field?',
                  confirmLabel: 'Remove',
                  onConfirm: () => onChange(''),
                });
              }}
            >
              <Trash2 size={14} />
              Remove
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
