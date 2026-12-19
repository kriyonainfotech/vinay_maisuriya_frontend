import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { siteContentApi } from '../api/siteContentApi';
import { upgradeLegacyProgram, upgradeProgramInterest } from '../utils/programDetails';

const SiteContentContext = createContext(null);
const PUBLISH_NOTICE_KEY = 'vm_site_content_published';

export function SiteContentProvider({ children }) {
  const [savedContent, setSavedContent] = useState(null);
  const requestVersion = useRef(0);
  const hasContent = useRef(false);
  const siteContent = useMemo(() => {
    if (!savedContent) return savedContent;
    const updatedContent = { ...savedContent };
    if (savedContent.programs) updatedContent.programs = savedContent.programs.map(upgradeLegacyProgram);
    if (savedContent.formOptions?.interestOptions) {
      updatedContent.formOptions = {
        ...savedContent.formOptions,
        interestOptions: [...new Set(savedContent.formOptions.interestOptions.map(upgradeProgramInterest))],
      };
    }
    return updatedContent;
  }, [savedContent]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadContent = useCallback(async (background = false) => {
    const version = ++requestVersion.current;
    if (!background) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await siteContentApi.get();
      if (version === requestVersion.current) {
        hasContent.current = true;
        setSavedContent(res.data);
        setError('');
      }
    } catch (err) {
      if (version === requestVersion.current && !background) {
        setError(err.message || 'Failed to load website content');
      }
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, []);

  const refreshSiteContent = useCallback(() => loadContent(), [loadContent]);

  const setSiteContent = useCallback((content) => {
    requestVersion.current++;
    hasContent.current = true;
    setSavedContent(content);
    setLoading(false);
    setError('');
    try {
      localStorage.setItem(PUBLISH_NOTICE_KEY, String(Date.now()));
    } catch {
      // The published content is still available from the API.
    }
  }, []);

  useEffect(() => {
    refreshSiteContent();
  }, [refreshSiteContent]);

  useEffect(() => {
    const refresh = () => {
      if (hasContent.current) loadContent(true);
    };
    const onStorage = (event) => {
      if (event.key === PUBLISH_NOTICE_KEY) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refresh);
    };
  }, [loadContent]);

  return (
    <SiteContentContext.Provider
      value={{
        siteContent,
        setSiteContent,
        loading,
        error,
        refreshSiteContent,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used within a SiteContentProvider');
  }
  return ctx;
}
