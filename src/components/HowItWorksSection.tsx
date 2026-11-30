import React from 'react';
import { Copy, ArrowDownCircle, Download, CheckCircle } from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Copy the Facebook Link',
      description: 'Open Facebook in your browser or mobile app. Copy the Facebook profile or Page URL directly (supports facebook.com/pagename, profile.php?id=..., and share links).',
      icon: Copy,
      color: 'bg-blue-50 text-[#1877F2]'
    },
    {
      step: '02',
      title: 'Paste & Fetch Profile',
      description: 'Paste the link into the URL input box and click "Fetch Images". Our engine resolves the canonical destination and extracts the highest genuine source resolution.',
      icon: ArrowDownCircle,
      color: 'bg-blue-50 text-[#1877F2]'
    },
    {
      step: '03',
      title: 'Download in Full Quality',
      description: 'Preview the retrieved profile picture with real dimensions and file size. Choose Original HD or standard quality and download instantly.',
      icon: Download,
      color: 'bg-blue-50 text-[#1877F2]'
    }
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            How to Use the Facebook Profile Picture Downloader
          </h2>
          <p className="mt-3 text-base text-slate-600">
            A fast, three-step guide to download Facebook profile pictures and DP in HD online.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative bg-[#F8FAFC] rounded-2xl p-7 border border-slate-200/80 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                      <Icon className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-2xl font-black text-slate-300 group-hover:text-[#1877F2]/40 transition-colors tabular-nums">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2.5">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>No login required · 100% Free</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
