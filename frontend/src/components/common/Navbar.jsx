import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, User, Settings, History } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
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
      isActive
        ? 'text-blue-600 dark:text-blue-400'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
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
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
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
          <ThemeToggle />
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {user?.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3">
          {!isAuthenticated ? (
            <>
              <Link to="/" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                Home
              </Link>
              <Link to="/features" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                Features
              </Link>
              <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                About
              </Link>
              <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                Contact
              </Link>
              <div className="pt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
                >
                  Get Started
                </Link>
              </div>
            </>
          ) : (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                Dashboard
              </Link>
              <Link to="/history" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                Meeting History
              </Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                Profile
              </Link>
              <Link to="/settings" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium">
                Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full text-left py-1.5 text-sm font-medium text-red-600 dark:text-red-400"
              >
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
