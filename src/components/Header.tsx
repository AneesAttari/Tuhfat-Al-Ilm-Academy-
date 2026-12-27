import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ArrowRight, LogOut } from 'lucide-react';
import { PageId, User as UserType } from '../types';
import { Logo } from './Logo';

interface HeaderProps {
  currentPage: PageId;
  currentUser?: UserType | null;
  onNavigate: (page: PageId) => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  currentUser = null,
  onNavigate,
  onLogout
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileDrawerOpen]);

  // Handle escape key to close drawer or dropdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileDrawerOpen) setMobileDrawerOpen(false);
        if (userDropdownOpen) setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, userDropdownOpen]);

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileDrawerOpen(false);
    setUserDropdownOpen(false);
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const isCoursesActive = currentPage === 'courses' || currentPage === 'course-detail';

  return (
    <>
      {/* Skip to Main Content Link for Keyboard and Screen Reader Accessibility (WCAG 2.2 AA) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#064E3B] focus:text-white focus:text-xs focus:font-semibold focus:rounded-xl focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      {/* Main Professional Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E2D9] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo / Brand Name - always points to "/" */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 rounded-lg p-1 cursor-pointer"
            aria-label="Tuhfat Al-Ilm Academy - Home"
          >
            <Logo variant="horizontal" size="md" />
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center lg:gap-4 xl:gap-6 text-sm font-medium text-[#4B5563]">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'home'
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('about')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'about'
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('courses')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                isCoursesActive
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              Courses
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('teachers')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'teachers'
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              Teachers
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('how-it-works')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'how-it-works'
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('resources')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'resources'
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              Resources
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('faq')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'faq'
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className={`transition-colors hover:text-[#064E3B] py-1 cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'contact'
                  ? 'text-[#064E3B] font-bold border-b-2 border-[#064E3B]'
                  : ''
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Desktop Right Actions (top-site hierarchy: quiet Log in link + primary Enroll Now button) */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#064E3B] hover:text-[#043D2E] py-1.5 px-2 rounded-lg hover:bg-[#ECFDF5] transition-colors cursor-pointer whitespace-nowrap"
                  aria-expanded={userDropdownOpen}
                  aria-label="Account menu"
                >
                  <span className="w-7 h-7 rounded-full bg-[#064E3B] text-white flex items-center justify-center text-[11px] font-bold">
                    {getInitials(currentUser.name)}
                  </span>
                  <span className="max-w-[96px] truncate">{currentUser.name.split(' ')[0]}</span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#E5E2D9] py-1.5 z-50">
                    <div className="px-3.5 py-2.5 border-b border-[#E5E2D9]">
                      <p className="text-xs font-bold text-[#0F172A] truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{currentUser.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        if (onLogout) onLogout();
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('login')}
                className="text-sm font-medium text-[#334155] hover:text-[#064E3B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
              >
                Log in
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-white bg-[#064E3B] hover:bg-[#043d2e] rounded-xl shadow-sm hover:shadow transition-all whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-[#064E3B] focus:ring-offset-1 cursor-pointer"
            >
              <span>Enroll Now</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </button>
          </div>

          {/* Mobile Right: Hamburger Toggle Button (WCAG 2.2 AA Target Size >= 44px) */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl text-[#0F172A] bg-white hover:bg-[#FAF9F5] hover:text-[#064E3B] border border-[#E5E2D9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 transition-colors cursor-pointer flex items-center justify-center shadow-2xs"
              aria-expanded={mobileDrawerOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open main navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION: PROFESSIONAL RIGHT-SIDE DRAWER (Slides smoothly from RIGHT) */}
      {/* Backdrop overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
          mobileDrawerOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* Side Drawer sliding smoothly from the RIGHT */}
      <aside
        id="mobile-nav-drawer"
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-xs sm:max-w-sm bg-white shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-out lg:hidden ${
          mobileDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Mobile Navigation"
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-[#E5E2D9] flex items-center justify-between bg-[#FAF9F5]">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-left cursor-pointer focus:outline-none"
          >
            <Logo variant="horizontal" size="sm" />
          </button>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="p-2 rounded-lg text-[#4B5563] hover:text-[#064E3B] hover:bg-neutral-200/60 focus:outline-none focus:ring-2 focus:ring-[#064E3B] transition-colors cursor-pointer"
            aria-label="Close navigation drawer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">

          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              currentPage === 'home'
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>Home</span>
            {currentPage === 'home' && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('about')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              currentPage === 'about'
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>About Us</span>
            {currentPage === 'about' && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('courses')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              isCoursesActive
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>Courses</span>
            {isCoursesActive && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('teachers')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              currentPage === 'teachers'
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>Our Teachers</span>
            {currentPage === 'teachers' && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('how-it-works')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              currentPage === 'how-it-works'
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>How It Works</span>
            {currentPage === 'how-it-works' && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('resources')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              currentPage === 'resources'
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>Learning Resources</span>
            {currentPage === 'resources' && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('faq')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              currentPage === 'faq'
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>FAQ</span>
            {currentPage === 'faq' && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
              currentPage === 'contact'
                ? 'bg-[#ECFDF5] text-[#064E3B]'
                : 'text-[#374151] hover:bg-neutral-50 hover:text-[#064E3B]'
            }`}
          >
            <span>Contact &amp; Enroll</span>
            {currentPage === 'contact' && <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />}
          </button>
        </nav>

        {/* Drawer Footer CTA: Primary action + subtle thumb-zone account links */}
        <div className="p-5 border-t border-[#E5E2D9] bg-[#FAF9F5] space-y-3">
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#064E3B] hover:bg-[#043D2E] rounded-xl shadow-md transition-colors cursor-pointer"
          >
            <span>Enroll Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {currentUser ? (
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-[#334155] font-medium truncate pr-2">
                {currentUser.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  if (onLogout) onLogout();
                }}
                className="text-rose-600 hover:text-rose-700 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-xs text-[#475569] pt-0.5">
              <button
                type="button"
                onClick={() => handleNavClick('login')}
                className="font-semibold text-[#064E3B] hover:underline underline-offset-4 py-1 cursor-pointer whitespace-nowrap"
              >
                Log in
              </button>
              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
              <button
                type="button"
                onClick={() => handleNavClick('register')}
                className="font-semibold text-[#064E3B] hover:underline underline-offset-4 py-1 cursor-pointer whitespace-nowrap"
              >
                Sign up
              </button>
            </div>
          )}

          <p className="text-center text-[11px] text-[#6B7280]">
            Tuhfat Al-Ilm Academy · Online Classes Worldwide
          </p>
        </div>
      </aside>
    </>
  );
};
