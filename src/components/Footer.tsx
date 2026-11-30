import React from 'react';
import { Download } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenContact: () => void;
  onOpenSearchConsole?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPrivacy,
  onOpenTerms,
  onOpenContact,
  onOpenSearchConsole
}) => {
  const currentYear = new Date().getFullYear();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-white border-t border-slate-200 mt-16 pt-12 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-10 border-b border-slate-200">
          <div className="max-w-sm space-y-3">
            <div className="flex items-center gap-2.5 text-[#1877F2]">
              <div className="w-8 h-8 rounded-xl bg-[#1877F2] text-white flex items-center justify-center">
                <Download className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                Facebook Profile Picture Downloader
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#65676B] leading-relaxed">
              100% free tool for downloading Facebook profile pictures and DP in authentic HD resolution. No sign-up required.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-xs sm:text-sm font-medium text-[#65676B]">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => scrollTo('how-it-works')}
              className="hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollTo('faq')}
              className="hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              FAQ
            </button>
            {onOpenSearchConsole && (
              <button
                onClick={onOpenSearchConsole}
                className="hover:text-[#1877F2] transition-colors cursor-pointer"
              >
                Search Console Guide
              </button>
            )}
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1877F2] transition-colors"
            >
              Sitemap.xml
            </a>
            <button
              onClick={onOpenPrivacy}
              className="hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={onOpenTerms}
              className="hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={onOpenContact}
              className="hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-[#65676B]">
          <p className="max-w-3xl leading-relaxed">
            This is an independent tool and is not affiliated with Meta Platforms, Inc. Facebook is a trademark of Meta Platforms, Inc. Image availability and quality depend on the source.
          </p>
          <p className="shrink-0 font-medium tabular-nums text-slate-500">
            © {currentYear} Facebook Profile Picture Downloader. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
