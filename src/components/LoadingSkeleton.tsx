import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSkeleton: React.FC = () => {
  const [stepIndex, setStepIndex] = useState(0);

  const steps = [
    'Connecting to Facebook services...',
    'Resolving public OpenGraph metadata...',
    'Extracting high-resolution image source vectors...',
    'Analyzing aspect ratios & available quality tiers...'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1100);
    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-300">
      {/* Loading state bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1877F2] flex items-center justify-center shrink-0">
            <Loader2 className="w-5 h-5 animate-spin text-[#1877F2]" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-800">Retrieving Facebook Page</div>
            <div className="text-xs text-slate-500 transition-all duration-300">{steps[stepIndex]}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#1877F2] font-medium bg-blue-50/60 px-3 py-1.5 rounded-lg border border-blue-100">
          <span>Processing request</span>
        </div>
      </div>

      {/* Grid skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Card Skeleton */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm animate-pulse space-y-5">
          <div className="flex items-center justify-between">
            <div className="h-5 w-32 bg-slate-200 rounded"></div>
            <div className="h-4 w-20 bg-slate-100 rounded"></div>
          </div>
          <div className="w-48 h-48 mx-auto bg-slate-100 rounded-full border-4 border-slate-50 flex items-center justify-center">
            <div className="w-16 h-16 bg-slate-200 rounded-full"></div>
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-4 w-3/4 bg-slate-100 rounded mx-auto"></div>
            <div className="h-3 w-1/2 bg-slate-100 rounded mx-auto"></div>
          </div>
          <div className="h-10 bg-slate-100 rounded-xl"></div>
          <div className="h-12 bg-slate-200 rounded-xl"></div>
        </div>

        {/* Cover Card Skeleton */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm animate-pulse space-y-5">
          <div className="flex items-center justify-between">
            <div className="h-5 w-28 bg-slate-200 rounded"></div>
            <div className="h-4 w-24 bg-slate-100 rounded"></div>
          </div>
          <div className="w-full aspect-16/6 bg-slate-100 rounded-xl flex items-center justify-center">
            <div className="w-16 h-8 bg-slate-200 rounded"></div>
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-4 w-3/4 bg-slate-100 rounded mx-auto"></div>
            <div className="h-3 w-1/2 bg-slate-100 rounded mx-auto"></div>
          </div>
          <div className="h-10 bg-slate-100 rounded-xl"></div>
          <div className="h-12 bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    </div>
  );
};
