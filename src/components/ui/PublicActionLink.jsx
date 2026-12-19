import { Link } from 'react-router-dom';
import { publicHref } from '../../utils/siteSettings';

export function PublicActionLink({ to, fallback = '/', ...props }) {
  const href = publicHref(to, fallback);
  return href.startsWith('/') ? <Link to={href} {...props} /> : <a href={href} {...props} />;
}
