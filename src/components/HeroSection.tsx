import React, { useState } from 'react';
import { ArrowRight, Loader2, X, AlertCircle } from 'lucide-react';

interface HeroSectionProps {
  onFetch: (url: string) => Promise<void>;
  onClear?: () => void;
  isLoading: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onFetch, onClear, isLoading }) => {
  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleClear = () => {
    setUrl('');
    setValidationError(null);
    if (onClear) {
      onClear();
    }
  };

  const validateUrl = (value: string): boolean => {
    if (!value.trim()) {
      setValidationError('Please enter a Facebook profile or Page URL.');
      return false;
    }
    const val = value.trim().toLowerCase();
    const isFacebook = val.includes('facebook.com') || val.includes('fb.com') || val.includes('fb.me');
    if (!isFacebook) {
      setValidationError('Please enter a valid Facebook URL (e.g. facebook.com/pagename or share link).');
      return false;
    }
    setValidationError(null);
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateUrl(url)) {
      onFetch(url.trim());
    }
  };

  const handleSelectSample = (sampleUrl: string) => {
    setUrl(sampleUrl);
    setValidationError(null);
    onFetch(sampleUrl);
  };

  return (
    <section id="hero-input" className="relative pt-12 pb-16 md:pt-18 md:pb-22 overflow-hidden">
      {/* Subtle animated blue gradient behind the main heading */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[340px] bg-gradient-to-r from-[#1877F2]/20 via-[#0866FF]/15 to-sky-400/20 blur-3xl rounded-full pointer-events-none animate-pulse"
        aria-hidden="true"
        style={{ animationDuration: '4s' }}
      />
      <div
        className="absolute top-10 left-10 w-24 h-24 bg-[#1877F2]/10 rounded-full blur-xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 right-10 w-32 h-32 bg-sky-400/15 rounded-full blur-xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* User-requested exact semantic H1 heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-[#1C1E21] tracking-tight leading-[1.15] text-balance">
          Facebook Profile Picture Downloader
        </h1>

        {/* User-requested exact supporting tagline below heading */}
        <div className="mt-4 sm:mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[#1877F2] text-xs sm:text-sm font-extrabold tracking-wider uppercase shadow-2xs">
          <span>100% FREE</span>
          <span className="text-blue-300">•</span>
          <span>NO SIGN-UP</span>
          <span className="text-blue-300">•</span>
          <span>EASY TO USE</span>
        </div>

        <p className="mt-4 sm:mt-5 text-base sm:text-lg md:text-xl text-[#65676B] max-w-2xl mx-auto leading-relaxed">
          Download Facebook profile pictures in HD quality for free. No sign-up required. Paste a Facebook profile link to retrieve and download its available profile picture in high quality. Simple, fast, and mobile-friendly.
        </p>

        {/* Search / Input Box Form */}
        <div className="mt-8 sm:mt-10 max-w-2xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="relative flex flex-col sm:flex-row items-stretch bg-white p-2 rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/90 focus-within:border-[#1877F2] focus-within:ring-4 focus-within:ring-[#1877F2]/15 transition-all"
          >
            {/* Facebook brand icon */}
            <div className="hidden sm:flex items-center pl-3.5 pr-1 text-[#1877F2] select-none">
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </div>

            {/* Input field */}
            <div className="relative flex-1 flex items-center">
              <input
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Paste Facebook profile, Page, or share link here..."
                disabled={isLoading}
                aria-label="Facebook Profile or Page URL"
                className="w-full py-3 px-3 text-slate-800 placeholder-slate-400 bg-transparent text-sm sm:text-base focus:outline-hidden disabled:opacity-60"
              />

              {/* Clear (X) button: displayed when url has text */}
              {url.trim().length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isLoading}
                  title="Clear URL"
                  aria-label="Clear URL"
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors mr-1 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#1877F2]/30"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              )}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 sm:mt-0 px-6 py-3.5 bg-[#1877F2] hover:bg-[#0866FF] hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0 text-white font-semibold text-sm sm:text-base rounded-xl transition-all duration-200 shadow-md shadow-blue-500/25 active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Fetching...</span>
                </>
              ) : (
                <>
                  <span>Fetch Images</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                </>
              )}
            </button>
          </form>

          {/* Inline Validation Error */}
          {validationError && (
            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium text-red-600 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Quick Test Samples */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Quick test:</span>
            <button
              type="button"
              onClick={() => handleSelectSample('https://www.facebook.com/NASA')}
              className="text-[#1877F2] hover:underline font-medium hover:text-[#0866FF] cursor-pointer"
            >
              NASA
            </button>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => handleSelectSample('https://www.facebook.com/Meta')}
              className="text-[#1877F2] hover:underline font-medium hover:text-[#0866FF] cursor-pointer"
            >
              Meta
            </button>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => handleSelectSample('https://www.facebook.com/natgeo')}
              className="text-[#1877F2] hover:underline font-medium hover:text-[#0866FF] cursor-pointer"
            >
              National Geographic
            </button>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => handleSelectSample('https://www.facebook.com/bbcnews')}
              className="text-[#1877F2] hover:underline font-medium hover:text-[#0866FF] cursor-pointer"
            >
              BBC News
            </button>
          </div>

          {/* Unboxed metadata line with typographic bullets - Zero-pill discipline */}
          <div className="mt-5 flex items-center justify-center gap-2 text-xs sm:text-sm text-[#65676B]">
            <span>No registration required</span>
            <span aria-hidden="true" className="text-slate-300 font-bold">·</span>
            <span>Free to use</span>
            <span aria-hidden="true" className="text-slate-300 font-bold">·</span>
            <span>Mobile friendly</span>
          </div>
        </div>
      </div>
    </section>
  );
};
