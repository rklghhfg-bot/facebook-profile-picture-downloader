import React from 'react';
import {
  Sparkles,
  UserCheck,
  Image as ImageIcon,
  Sliders,
  ShieldOff,
  Smartphone
} from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      title: 'Facebook Profile Picture Download HD',
      description: 'Download full-resolution Facebook profile pictures directly from official CDN sources without artificial compression.',
      icon: Sparkles
    },
    {
      title: 'Facebook DP Downloader Online',
      description: 'Easily save Facebook profile photos and DP assets in true 1:1 square aspect ratio with accurate pixel dimensions.',
      icon: UserCheck
    },
    {
      title: 'Genuine Quality Options',
      description: 'Select between Original source resolution, HD, and Standard tiers calculated directly from verified image data.',
      icon: Sliders
    },
    {
      title: 'Share Link Auto-Resolution',
      description: 'Accepts mobile app share links (facebook.com/share/...) and resolves them to their canonical destination automatically.',
      icon: Smartphone
    },
    {
      title: '100% Free & No Account Needed',
      description: 'No login, password, or account registration required. We do not store your data or compromise user privacy.',
      icon: ShieldOff
    },
    {
      title: 'Fast & Mobile Friendly',
      description: 'Optimized for smooth performance on Android, iOS, tablets, and desktop browsers with instant image rendering.',
      icon: ImageIcon
    }
  ];

  return (
    <section id="features" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Features of Our Facebook Profile Picture Downloader
          </h2>
          <p className="mt-3 text-base text-slate-600">
            A reliable utility designed for creators, designers, and users needing authentic, high-resolution Facebook profile picture assets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 hover:border-[#1877F2]/40 hover:shadow-lg hover:shadow-blue-500/5 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1877F2] flex items-center justify-center mb-5 group-hover:scale-105 group-hover:bg-[#1877F2] group-hover:text-white transition-all">
                    <Icon className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
