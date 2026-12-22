import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124]">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center py-20">
        <p className="text-sm font-medium text-[#1a73e8]">404</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-normal text-[#202124]">Page not found</h1>
        <p className="mt-3 text-[#5f6368] max-w-md">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-6 px-6 py-2.5 rounded-lg bg-[#1a73e8] text-white text-sm font-medium hover:bg-[#1557b0] transition-colors"
        >
          Back to Home
        </Link>
      </main>
      <Footer />
    </div>
  );
}
