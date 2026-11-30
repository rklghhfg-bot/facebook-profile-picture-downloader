import React from 'react';
import { Check, Copy, Link as LinkIcon } from 'lucide-react';
import { useToast } from './Toast.tsx';

interface SupportedUrlsSectionProps {
  onSelectUrl: (url: string) => void;
}

export const SupportedUrlsSection: React.FC<SupportedUrlsSectionProps> = ({ onSelectUrl }) => {
  const { showToast } = useToast();

  const urlFormats = [
    {
      format: 'Standard Username URL',
      example: 'https://www.facebook.com/nasa',
      notes: 'Most common format for verified business pages and public brands.'
    },
    {
      format: 'Direct Domain (No WWW)',
      example: 'https://facebook.com/Meta',
      notes: 'Standard root domain link copied from modern desktop browsers.'
    },
    {
      format: 'Numeric Profile ID',
      example: 'https://www.facebook.com/profile.php?id=10006456789',
      notes: 'Pages that have not configured a customized vanity username.'
    },
    {
      format: 'Mobile Web URL',
      example: 'https://m.facebook.com/natgeo',
      notes: 'Links copied directly from mobile browsers (Chrome, Safari).'
    },
    {
      format: 'Cataloged Page URL',
      example: 'https://www.facebook.com/pages/BBC-News/10006456789',
      notes: 'Older cataloged Facebook Pages with category slugs in path.'
    },
    {
      format: 'Facebook Share Redirect Links',
      example: 'https://www.facebook.com/share/p/123456789/',
      notes: 'Mobile app share links. Resolved automatically when permitted, or canonical link can be pasted.'
    }
  ];

  const handleCopyExample = (example: string) => {
    navigator.clipboard?.writeText(example);
    showToast('Example copied to clipboard!', 'success');
  };

  return (
    <section id="supported-urls" className="py-16 bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Accepted Facebook URL Formats
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Our engine intelligently extracts page identifiers across all standard public Facebook URL structures.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
          {urlFormats.map((item) => (
            <div
              key={item.format}
              className="bg-[#F8FAFC] rounded-xl p-4 sm:p-5 border border-slate-200/80 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700">{item.format}</span>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="font-mono text-xs text-[#1877F2] break-all bg-white p-2.5 rounded-lg border border-slate-200 mb-2">
                  {item.example}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{item.notes}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyExample(item.example)}
                  className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectUrl(item.example)}
                  className="text-xs font-semibold text-[#1877F2] hover:text-[#0866FF] flex items-center gap-1 cursor-pointer"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Use in Downloader</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
