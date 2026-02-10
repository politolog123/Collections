import React, { useState } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Sun, Moon, Search, Menu, User as UserIcon, LogOut } from 'lucide-react';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="text-xl font-bold text-primary-600 dark:text-primary-400">
            Collectify
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder={t('nav.searchPlaceholder')}
                className="w-64 pl-10 pr-4 py-1.5 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-2 h-4 w-4 text-gray-400" />
            </form>

            <button onClick={toggleTheme} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value as any)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="pl">PL</option>
            </select>

            {user ? (
              <>
                {user.isAdmin && (
                  <Link to="/admin" className="text-sm font-medium hover:text-primary-600">{t('nav.admin')}</Link>
                )}
                <Link to="/profile" className="text-sm font-medium hover:text-primary-600">{t('nav.collections')}</Link>
                <div className="flex items-center space-x-2">
                   <UserIcon size={16} />
                   <span className="text-sm font-semibold">{user.name}</span>
                </div>
                <button onClick={logout} className="p-2 hover:text-red-600"><LogOut size={18} /></button>
              </>
            ) : (
              <>
                 <Link to="/login" className="text-sm font-medium hover:text-primary-600">{t('nav.login')}</Link>
                 <Link to="/register" className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-md hover:bg-primary-700">{t('nav.register')}</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Menu size={24} />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 space-y-4">
             <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder={t('nav.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            </form>
            <div className="flex justify-between items-center">
              <button onClick={toggleTheme} className="flex items-center space-x-2">
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-gray-100 dark:bg-gray-700 rounded px-2 py-1"
              >
                <option value="en">English</option>
                <option value="pl">Polski</option>
              </select>
            </div>
            {user ? (
              <div className="space-y-2">
                 {user.isAdmin && <Link to="/admin" className="block py-2 font-medium">{t('nav.admin')}</Link>}
                 <Link to="/profile" className="block py-2 font-medium">{t('nav.collections')}</Link>
                 <button onClick={logout} className="block w-full text-left py-2 text-red-500 font-medium">{t('nav.logout')}</button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link to="/login" className="block py-2 font-medium">{t('nav.login')}</Link>
                <Link to="/register" className="block py-2 font-medium text-primary-600">{t('nav.register')}</Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Collectify. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Layout;
