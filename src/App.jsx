import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/ui/ToastContainer';
import { PublicDocumentSettings } from './components/ui/PublicDocumentSettings';
import { AuthProvider } from './context/AuthContext';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { ToastProvider } from './context/ToastContext';
import { PublicWebsite } from './pages/PublicWebsite';
import { AboutPage } from './pages/AboutPage';
import { ProgramDetailPage } from './pages/ProgramDetailPage';
import { SuperAdminPage } from './pages/SuperAdminPage';
import { CustomContentPage } from './pages/CustomContentPage';
import { resolveDoctorYoutubeUrl } from './utils/publicNavigation';

function RedirectToYouTube() {
  const { siteContent, loading } = useSiteContent();
  const href = resolveDoctorYoutubeUrl(siteContent);
  useEffect(() => {
    if (!loading) window.location.replace(href);
  }, [href, loading]);
  return loading ? null : <a href={href}>Continue to YouTube</a>;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <SiteContentProvider>
          <BrowserRouter>
            <PublicDocumentSettings />
            <Routes>
              <Route path="/" element={<PublicWebsite />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/about-us" element={<Navigate to="/about" replace />} />
              <Route path="/learnings" element={<RedirectToYouTube />} />
              <Route path="/videos" element={<RedirectToYouTube />} />
              <Route path="/programs/:slug" element={<ProgramDetailPage />} />
              <Route path="/pages/:slug" element={<CustomContentPage />} />
              <Route path="/superadmin" element={<SuperAdminPage />} />
              <Route path="/admin" element={<Navigate to="/superadmin" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <ToastContainer />
        </SiteContentProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
