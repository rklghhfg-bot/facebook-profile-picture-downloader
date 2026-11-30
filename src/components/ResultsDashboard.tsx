import React, { useState } from 'react';
import {
  Download,
  CheckCircle2,
  Maximize2,
  X,
  Loader2
} from 'lucide-react';
import { PageResultData, QualityOption } from '../types.ts';
import { useToast } from './Toast.tsx';

interface ResultsDashboardProps {
  data: PageResultData;
  onReset: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ data, onReset }) => {
  const { showToast } = useToast();

  const [profileQuality, setProfileQuality] = useState<QualityOption>(
    data.profilePicture.qualities[0] || {
      label: 'Original Quality',
      resolution: `${data.profilePicture.width} x ${data.profilePicture.height}`,
      width: data.profilePicture.width,
      height: data.profilePicture.height,
      url: data.profilePicture.url
    }
  );

  const [downloadingProfile, setDownloadingProfile] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);

  const cleanName = (data.username || data.pageName || 'page')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .slice(0, 30);

  const handleDownloadProfile = async () => {
    try {
      setDownloadingProfile(true);
      showToast('Preparing profile picture download...', 'info');

      const filename = `facebook-profile-${cleanName}.jpg`;
      const targetUrl = profileQuality.url || data.profilePicture.sourceUrl;
      const downloadEndpoint = `/api/download?url=${encodeURIComponent(
        targetUrl
      )}&filename=${encodeURIComponent(filename)}&quality=${encodeURIComponent(
        profileQuality.label
      )}`;

      const response = await fetch(downloadEndpoint);
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      showToast(`Downloaded profile picture (${profileQuality.resolution})`, 'success');
    } catch (err: any) {
      console.error('Download profile failed:', err);
      showToast('Failed to download profile picture. Retrying direct link...', 'error');
      window.open(profileQuality.url || data.profilePicture.url, '_blank');
    } finally {
      setDownloadingProfile(false);
    }
  };

  return (
    <div id="results-section" className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {data.pageName}
              </h2>
              {data.verified && (
                <span title="Verified Facebook Account" className="inline-flex text-[#1877F2]">
                  <CheckCircle2 className="w-5 h-5 fill-[#1877F2] text-white" />
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>@{data.username || cleanName}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">
                Source: {data.source === 'meta_api' ? 'Meta Graph API (Authorized)' : data.source === 'public_graph' ? 'Facebook Graph API' : 'Public Web'}
              </span>
              {data.isSilhouette && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-600 font-medium">Default Silhouette Avatar</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>Updated {new Date(data.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>

            {data.about && (
              <p className="text-sm text-slate-600 max-w-xl line-clamp-2 mt-1">
                {data.about}
              </p>
            )}
          </div>

          <div className="shrink-0">
            <button
              onClick={onReset}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-medium rounded-xl transition-colors cursor-pointer"
            >
              Fetch Another Profile
            </button>
          </div>
        </div>
      </div>

      {/* Profile Picture Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="p-6 sm:p-8 pb-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Facebook Profile Picture (DP)</h3>
              <p className="text-xs text-slate-500">Public profile avatar in highest available resolution</p>
            </div>
            <button
              onClick={() => setLightboxImage({ url: data.profilePicture.url, title: `${data.pageName} - Profile Picture` })}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Expand image preview"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Profile Image Preview Box */}
          <div className="my-6 flex justify-center">
            <div className="relative group w-56 h-56 sm:w-64 sm:h-64 rounded-full p-2 bg-gradient-to-tr from-slate-100 via-blue-50 to-slate-100 shadow-md">
              <img
                src={data.profilePicture.url}
                alt={`${data.pageName} profile avatar`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full shadow-inner border-2 border-white transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <button
                onClick={() => setLightboxImage({ url: data.profilePicture.url, title: `${data.pageName} - Profile Picture` })}
                className="absolute inset-2 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium cursor-pointer"
              >
                <Maximize2 className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Image Specs */}
          <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-100 space-y-2 text-xs text-slate-600 max-w-md mx-auto">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Dimensions:</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {data.isSilhouette ? 'Unavailable (Personal Profile Restricted)' : `${data.profilePicture.width} x ${data.profilePicture.height} px`}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Format:</span>
              <span className="font-semibold text-slate-800">
                {data.isSilhouette ? 'Placeholder GIF' : data.profilePicture.fileFormat}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">File Size:</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {data.isSilhouette ? 'Restricted' : data.profilePicture.fileSizeApprox}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Aspect Ratio:</span>
              <span className="font-semibold text-slate-800">
                {data.isSilhouette ? '1:1 (Silhouette)' : data.profilePicture.aspectRatio}
              </span>
            </div>
          </div>

          {/* Quality Selector */}
          {!data.isSilhouette && data.profilePicture.qualities && data.profilePicture.qualities.length > 0 && (
            <div className="mt-6 max-w-md mx-auto">
              <label className="block text-xs font-semibold text-slate-700 mb-2 text-center">
                Select Download Quality:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {data.profilePicture.qualities.map((q) => (
                  <button
                    key={q.label}
                    onClick={() => setProfileQuality(q)}
                    className={`px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all cursor-pointer ${
                      profileQuality.label === q.label
                        ? 'bg-blue-50/70 border-[#1877F2] text-[#0866FF] ring-2 ring-[#1877F2]/20 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="truncate">{q.label}</div>
                    <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">{q.resolution}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Card Footer with Download Button */}
        <div className="p-6 sm:p-8 pt-4 border-t border-slate-100 bg-slate-50/50">
          {data.isSilhouette ? (
            <div className="space-y-2 max-w-md mx-auto">
              <button
                disabled
                className="w-full py-3.5 px-4 bg-slate-200 text-slate-400 font-semibold text-sm rounded-xl cursor-not-allowed flex items-center justify-center gap-2"
              >
                <span>Download Disabled (Generic Silhouette)</span>
              </button>
              <p className="text-center text-[11px] text-red-600">
                Facebook protects personal profiles. Genuine photo downloads are supported for public Facebook Pages.
              </p>
            </div>
          ) : (
            <div className="max-w-md mx-auto">
              <button
                onClick={handleDownloadProfile}
                disabled={downloadingProfile}
                className="w-full py-3.5 px-4 bg-[#1877F2] hover:bg-[#0866FF] hover:shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5 active:translate-y-0 text-white font-semibold text-sm rounded-xl shadow-md shadow-blue-500/20 active:scale-98 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:transform-none"
              >
                {downloadingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing Download...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 stroke-[2.2]" />
                    <span>Download Profile Picture</span>
                  </>
                )}
              </button>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                Filename: facebook-profile-{cleanName}.jpg
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 text-white border-b border-slate-800">
              <span className="text-sm font-semibold truncate max-w-md">{lightboxImage.title}</span>
              <button
                onClick={() => setLightboxImage(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
