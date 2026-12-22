import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, User, Settings, History } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#1a73e8]' : 'text-[#5f6368] hover:text-[#202124]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#dadce0] bg-white/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Logo to={isAuthenticated ? '/dashboard' : '/'} />

        <nav className="hidden md:flex items-center gap-7">
          {!isAuthenticated ? (
            <>
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/features" className={navLinkClass}>
                Features
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>
              <NavLink to="/contact" className={navLinkClass}>
                Contact
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="h-4 w-4" /> Meet
                </span>
              </NavLink>
              <NavLink to="/history" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <History className="h-4 w-4" /> History
                </span>
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4" /> Profile
                </span>
              </NavLink>
              <NavLink to="/settings" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <Settings className="h-4 w-4" /> Settings
                </span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#1a73e8] hover:bg-[#e8f0fe]/60 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#1a73e8] text-white hover:bg-[#1557b0] transition-colors"
              >
                Get started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-[#3c4043]">{user?.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-[#dadce0] text-[#3c4043] hover:bg-[#f8f9fa] transition-colors"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
        </div>

        <div className="flex md:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="p-2 rounded-lg border border-[#dadce0] text-[#3c4043] hover:bg-[#f8f9fa]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#dadce0] bg-white px-4 py-4 space-y-3">
          {!isAuthenticated ? (
            <>
              <Link to="/" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                Home
              </Link>
              <Link to="/features" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                Features
              </Link>
              <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                About
              </Link>
              <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                Contact
              </Link>
              <div className="pt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg border border-[#dadce0] text-sm font-medium text-[#1a73e8]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#1a73e8] text-white text-sm font-medium"
                >
                  Get started
                </Link>
              </div>
            </>
          ) : (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                Meet
              </Link>
              <Link to="/history" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                Meeting History
              </Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                Profile
              </Link>
              <Link to="/settings" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#202124]">
                Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full text-left py-1.5 text-sm font-medium text-[#d93025]"
              >
                Sign out
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
