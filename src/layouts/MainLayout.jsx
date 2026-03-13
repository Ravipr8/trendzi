import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

/**
 * MainLayout Component
 * Wraps all public pages with consistent header and footer
 * Provides the main content area structure
 */
const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header with Navigation */}
      <Header />
      
      {/* Main Content Area */}
      <main className="flex-grow">
        <Outlet />
      </main>
      
      {/* Footer with links and copyright */}
      <Footer />
    </div>
  );
};

export default MainLayout;

