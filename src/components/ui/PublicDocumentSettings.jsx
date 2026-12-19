import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteContent } from '../../context/SiteContentContext';
import { getSiteCopy, getSiteTheme, publicHref } from '../../utils/siteSettings';
import { findProgramBySlug } from '../../utils/programDetails';

function addHeadTag(tag, attributes) {
  const element = document.createElement(tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  document.head.append(element);
  return element;
}

export function PublicDocumentSettings() {
  const { pathname } = useLocation();
  const { siteContent } = useSiteContent();

  useEffect(() => {
    if (!siteContent || pathname === '/superadmin' || pathname === '/admin') return undefined;
    const copy = getSiteCopy(siteContent.siteSettings);
    const { header, hero, aboutPageIntro, aboutPagePractice, programs } = siteContent;
    const brand = header?.brandName || 'Dr. Vinay Maisuriya';
    let title = copy.homeSeoTitle || [brand, header?.brandSubtitle].filter(Boolean).join(' | ');
    let description = copy.homeSeoDescription || hero?.subheadline;
    let image = hero?.backgroundImage;

    if (pathname === '/about') {
      title = copy.aboutSeoTitle || `About | ${aboutPageIntro?.title || brand}`;
      description = copy.aboutSeoDescription || aboutPagePractice?.practiceText || copy.practiceFocus;
      image = aboutPageIntro?.image || image;
    } else if (pathname.startsWith('/programs/')) {
      const program = findProgramBySlug(programs, pathname.split('/')[2]);
      title = program ? `${program.title} | ${brand}` : title;
      description = program?.summary || description;
      image = program?.image || image;
    } else if (pathname.startsWith('/pages/')) {
      const page = siteContent.siteSettings?.pages?.find((item) => item.slug === pathname.split('/')[2]);
      title = page ? `${page.title} | ${brand}` : title;
      description = page?.description || description;
      image = page?.image || image;
    }

    const previousTitle = document.title;
    document.title = title;
    const tags = [addHeadTag('meta', { property: 'og:title', content: title })];
    if (description) {
      tags.push(addHeadTag('meta', { name: 'description', content: description }));
      tags.push(addHeadTag('meta', { property: 'og:description', content: description }));
    }
    const shareImage = publicHref(copy.shareImage) || publicHref(image);
    if (shareImage) tags.push(addHeadTag('meta', { property: 'og:image', content: new URL(shareImage, location.origin).href }));
    const favicon = publicHref(copy.favicon);
    if (favicon) tags.push(addHeadTag('link', { rel: 'icon', href: favicon }));

    const rootStyle = document.documentElement.style;
    const overrides = getSiteTheme(siteContent.siteSettings);
    const original = [];
    Object.entries(overrides).forEach(([name, value]) => {
      if (!value) return;
      original.push([name, rootStyle.getPropertyValue(name)]);
      rootStyle.setProperty(name, value);
    });

    return () => {
      document.title = previousTitle;
      tags.forEach((tag) => tag.remove());
      original.forEach(([name, value]) => value ? rootStyle.setProperty(name, value) : rootStyle.removeProperty(name));
    };
  }, [pathname, siteContent]);

  return null;
}
