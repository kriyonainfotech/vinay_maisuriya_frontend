import { useState } from 'react';
import { getHeaderLogo } from '../../utils/siteSettings';

export function HeaderBrand({ header, legacyLogo }) {
  const [failedLogo, setFailedLogo] = useState('');
  const logo = getHeaderLogo(header, legacyLogo);
  const showLogo = !['monogram', 'name'].includes(header?.brandMark) && logo && logo !== failedLogo;
  const name = header?.brandName?.trim();
  const subtitle = header?.brandSubtitle?.trim();
  const showText = !header?.logoOnly && Boolean(name || subtitle);

  return (
    <>
      {showLogo ? (
        <img
          className={showText ? 'vm-brand-logo' : 'vm-brand-logo vm-brand-logo--standalone'}
          src={logo}
          alt={showText ? '' : name || 'Home'}
          onError={() => setFailedLogo(logo)}
        />
      ) : (
        <span className="vm-monogram vm-header-monogram">{header?.monogram?.trim() || 'VM'}</span>
      )}
      {showText && (
        <span className="vm-brand-text">
          {name && <span className="vm-brand-name">{name}</span>}
          {subtitle && <span className="vm-brand-sub">{subtitle}</span>}
        </span>
      )}
    </>
  );
}
