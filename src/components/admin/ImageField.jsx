import { useContext, useId, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { siteContentApi } from '../../api/siteContentApi';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { AdminMediaUploadContext } from './AdminSectionCard';

export function ImageField({ label, value = '', onChange, prepareImage }) {
  const { showToast } = useToast();
  const mediaUpload = useContext(AdminMediaUploadContext);
  const fileInputRef = useRef(null);
  const urlInputId = useId();
  const [uploading, setUploading] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const uploadBlocked = uploading || mediaUpload?.uploading;

  const uploadImage = async (loadImage) => {
    if (uploadBlocked) return false;
    const finishUpload = mediaUpload?.beginUpload();
    setUploading(true);
    try {
      const source = await loadImage();
      const image = prepareImage ? await prepareImage(source) : source;
      const res = await siteContentApi.uploadImage(image);
      onChange(res.data.url);
      showToast({
        title: 'Image Uploaded',
        message: 'Save & Publish this section to replace the live image.',
        variant: 'success',
      });
      return true;
    } catch (err) {
      showToast({
        title: 'Upload Failed',
        message: err.message,
        variant: 'error',
      });
      return false;
    } finally {
      setUploading(false);
      finishUpload?.();
    }
  };

  const handleFileChange = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (file) await uploadImage(() => file);
    input.value = '';
  };

  const handleImport = async () => {
    const uploaded = await uploadImage(async () => {
      const url = new URL(importUrl.trim(), window.location.href);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Enter an HTTP or HTTPS image URL.');
      let response;
      try {
        response = await fetch(url, { signal: AbortSignal.timeout(15000) });
      } catch {
        throw new Error('Could not read this image URL. Download the photo and upload the file.');
      }
      if (!response.ok) throw new Error('Could not read this image URL. Download the photo and upload the file.');
      return response.blob();
    });
    if (uploaded) setImportUrl('');
  };

  return (
    <div className="field-group">
      {label && <label className="field-label" htmlFor={urlInputId}>{label}</label>}
      <div className="admin-image-field">
        {value && (
          <img
            key={value}
            src={value}
            alt={label || 'Preview'}
            className="admin-image-preview"
          />
        )}
        <div className="admin-image-controls">
          <input
            id={urlInputId}
            type="text"
            className="field-input"
            value={prepareImage ? importUrl : value}
            disabled={uploading}
            onChange={(e) => (prepareImage ? setImportUrl : onChange)(e.target.value)}
            placeholder={prepareImage ? 'Paste an image URL to import' : '/uploads/... or https://...'}
          />
          {prepareImage && (
            <Button type="button" variant="secondary" size="sm" disabled={uploadBlocked || !importUrl.trim()} onClick={handleImport}>
              Import Image
            </Button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept={prepareImage ? 'image/jpeg,image/png,image/webp' : 'image/*'}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={uploading}
            disabled={uploadBlocked}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} />
            {value ? 'Replace Image' : 'Upload Image'}
          </Button>
        </div>
      </div>
      {prepareImage && <p className="admin-field-help">The person is placed on the homepage’s sky-blue backdrop. Transparent PNGs can be uploaded directly.</p>}
    </div>
  );
}
