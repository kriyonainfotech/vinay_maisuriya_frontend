import { useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { VideoPlayer } from '../components/ui/VideoPlayer';
import { PublicActionLink } from '../components/ui/PublicActionLink';
import { EditorialSubPage } from '../components/ui/EditorialSiteChrome';
import { useSiteContent } from '../context/SiteContentContext';
import { usePublicPageAnchor } from '../hooks/usePublicPageAnchor';
import { publicHref } from '../utils/siteSettings';

function PageText({ text }) {
  return text?.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>);
}

function PageBlock({ block }) {
  const url = publicHref(block.url);
  switch (block.type) {
    case 'text':
      return (
        <div className="vm-prose-stack">
          {block.heading && <h2>{block.heading}</h2>}
          <PageText text={block.text} />
        </div>
      );
    case 'image':
      return url && <img className="vm-custom-page-image" src={url} alt={block.alt || ''} loading="lazy" />;
    case 'video':
      return url && <VideoPlayer url={url} autoPlay={false} />;
    case 'button':
      return url && block.text && <PublicActionLink to={url} className="eh-pill">{block.text}</PublicActionLink>;
    default:
      return null;
  }
}

export function CustomContentPage() {
  const { slug } = useParams();
  const { siteContent, loading, error, refreshSiteContent } = useSiteContent();
  usePublicPageAnchor(Boolean(siteContent) && !loading);
  if (loading) return <p className="vm-page-loader" role="status">Loading page…</p>;
  if (error || !siteContent) return <div className="vm-page-loader"><p>{error || 'Unable to load this page.'}</p><Button onClick={refreshSiteContent}>Try Again</Button></div>;

  const { siteSettings } = siteContent;
  const page = siteSettings?.pages?.find((item) => item.slug === slug);
  const image = publicHref(page?.image);
  return (
    <EditorialSubPage content={siteContent}>
      <main className="eh-band vm-custom-page">
        <div className="eh-container eh-container--feature">
          <h1 className="eh-page-title">{page?.title || 'Page Not Found'}</h1>
          {image && <img className="vm-custom-page-image" src={image} alt={page.imageAlt || ''} />}
          {page ? (
            <div className="vm-prose-stack">
              <PageText text={page.body} />
              {page.blocks?.map((block) => <PageBlock key={block.id} block={block} />)}
            </div>
          ) : <PublicActionLink to="/" className="eh-pill">Back to Home</PublicActionLink>}
        </div>
      </main>
    </EditorialSubPage>
  );
}
