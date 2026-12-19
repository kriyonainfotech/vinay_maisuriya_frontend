import { useSiteContent } from '../../context/SiteContentContext';
import { getSiteCopy } from '../../utils/siteSettings';

export function getYoutubeId(rawUrl = '') {
  const url = String(rawUrl || '').trim();
  const ytMatch =
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/.exec(
      url
    );
  return ytMatch ? ytMatch[1] : null;
}

export function getYoutubeThumbnail(rawUrl = '') {
  const id = getYoutubeId(rawUrl);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
}

export function getEmbedUrl(rawUrl, autoPlay = true) {
  if (!rawUrl) return null;
  const url = rawUrl.trim();

  const ytId = getYoutubeId(url);
  if (ytId) {
    return `https://www.youtube.com/embed/${ytId}?autoplay=${autoPlay ? 1 : 0}&rel=0`;
  }

  // Vimeo links
  const vimeoMatch = /vimeo\.com\/(\d+)/.exec(url);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=${autoPlay ? 1 : 0}`;
  }

  return null;
}

export function isDirectVideoFile(rawUrl = '') {
  const url = String(rawUrl || '').trim();
  return /^\/uploads\//i.test(url) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

export function VideoPlayer({ url = '', poster = '', autoPlay = true }) {
  const { siteContent } = useSiteContent();
  const copy = getSiteCopy(siteContent?.siteSettings);
  if (!url) return null;

  const embedUrl = getEmbedUrl(url, autoPlay);
  const directVideo = isDirectVideoFile(url);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '16 / 9',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        background: '#0c111b',
      }}
    >
      {embedUrl ? (
        <iframe
          src={embedUrl}
          title={copy.videoPlayerTitle}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block',
          }}
        />
      ) : directVideo ? (
        <video
          src={url}
          poster={poster || undefined}
          controls
          autoPlay={autoPlay}
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            padding: 24,
            textAlign: 'center',
            color: '#ffffff',
          }}
        >
          {poster && (
            <img
              src={poster}
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.3,
              }}
            />
          )}
          <div style={{ position: 'relative', zIndex: 1, maxWidth: 420 }}>
            <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 14 }}>
              {copy.externalVideoMessage}
            </p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold btn-md"
            >
              {copy.learningExternalWatchLabel}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
