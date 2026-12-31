import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { EDITORIAL_EASE, ScrollProgressRail } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { RouterProvider, useRouter } from './components/Router';
import { CatalogProvider } from './context/CatalogContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BuildWithUsPage } from './pages/BuildWithUsPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LeadershipPage } from './pages/LeadershipPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { TechnologiesPage } from './pages/TechnologiesPage';

function AppRoutes() {
  const { path } = useRouter();

  let content = <NotFoundPage />;

  if (path === '/') {
    content = <HomePage />;
  } else if (path === '/about') {
    content = <AboutPage />;
  } else if (path === '/leadership') {
    content = <LeadershipPage />;
  } else if (path === '/technologies') {
    content = <TechnologiesPage />;
  } else if (path.startsWith('/technologies/')) {
    const slug = path.replace('/technologies/', '').trim();
    content = <ProductDetailPage slug={slug} />;
  } else if (path === '/build-with-us') {
    content = <BuildWithUsPage />;
  } else if (path === '/contact') {
    content = <ContactPage />;
  } else if (path === '/admin') {
    content = <AdminPage />;
  }

  return (
    <div className="flex min-h-[100svh] flex-col bg-[#f7f8fa] text-[#090a0e]">
      <ScrollProgressRail />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={path}
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
          >
            {content}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CatalogProvider>
          <RouterProvider>
            <AppRoutes />
          </RouterProvider>
        </CatalogProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
