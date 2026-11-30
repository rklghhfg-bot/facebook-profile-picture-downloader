import React, { useState } from 'react';
import { Download, Menu, X, ShieldCheck, Sparkles } from 'lucide-react';

interface NavbarProps {
  onScrollToInput: () => void;
  onOpenConfigModal: () => void;
  hasMetaToken?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onScrollToInput,
  onOpenConfigModal,
  hasMetaToken = false
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Brand title wordmark */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 text-[#1877F2] hover:text-[#0866FF] transition-colors whitespace-nowrap shrink-0 group"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shadow-xs shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Download className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
              Facebook Profile Picture Downloader
            </span>
          </a>

          {/* Zone 2: 4 nav links, single-line */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              onClick={() => scrollTo('how-it-works')}
              className="hover:text-[#1877F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollTo('features')}
              className="hover:text-[#1877F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => scrollTo('supported-urls')}
              className="hover:text-[#1877F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Supported URLs
            </button>
            <button
              onClick={() => scrollTo('faq')}
              className="hover:text-[#1877F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenConfigModal}
              title="View Meta API / Extraction Engine Status"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
            >
              <ShieldCheck className={`w-4 h-4 ${hasMetaToken ? 'text-emerald-600' : 'text-slate-500'}`} />
              <span className="hidden lg:inline">{hasMetaToken ? 'Graph API' : 'Public Engine'}</span>
            </button>
            <button
              onClick={onScrollToInput}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1877F2] hover:bg-[#0866FF] rounded-xl shadow-xs shadow-blue-600/20 active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={onOpenConfigModal}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="Engine status"
            >
              <ShieldCheck className="w-5 h-5 text-slate-500" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2.5 animate-in slide-in-from-top-2">
          <button
            onClick={() => scrollTo('how-it-works')}
            className="w-full text-left py-2 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            How It Works
          </button>
          <button
            onClick={() => scrollTo('features')}
            className="w-full text-left py-2 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            Features
          </button>
          <button
            onClick={() => scrollTo('supported-urls')}
            className="w-full text-left py-2 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            Supported URLs
          </button>
          <button
            onClick={() => scrollTo('faq')}
            className="w-full text-left py-2 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            FAQ
          </button>
          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onScrollToInput();
              }}
              className="w-full py-2.5 px-4 text-center text-sm font-semibold text-white bg-[#1877F2] hover:bg-[#0866FF] rounded-xl shadow-xs"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
