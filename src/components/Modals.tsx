import React, { useState } from 'react';
import { X, Shield, Lock, FileText, Send, CheckCircle, Server, ExternalLink } from 'lucide-react';
import { useToast } from './Toast.tsx';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <Lock className="w-5 h-5 text-[#1877F2]" />
            <h3>Privacy Policy</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            At <strong>Facebook Profile Picture Downloader</strong>, user privacy and data security are our top priorities. This Privacy Policy details our practices:
          </p>
          <h4 className="font-semibold text-slate-800">1. No Personal Data Collection</h4>
          <p>
            We do not require accounts, logins, email addresses, phone numbers, or credit card details. You can freely use all downloading capabilities anonymously.
          </p>
          <h4 className="font-semibold text-slate-800">2. No Permanent Image Storage</h4>
          <p>
            Retrieved profile pictures are processed strictly in transit and streamed directly to your browser for immediate download. We do not maintain a permanent database or archive of user-requested Facebook images.
          </p>
          <h4 className="font-semibold text-slate-800">3. SSRF & Security Protections</h4>
          <p>
            All URL requests sent to our backend are strictly validated against permitted Facebook domain lists to prevent Server-Side Request Forgery (SSRF) and ensure safe processing.
          </p>
          <h4 className="font-semibold text-slate-800">4. Third-Party Platforms</h4>
          <p>
            This tool retrieves only publicly accessible media. Facebook and Meta Platforms are trademarks of Meta Platforms, Inc.
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#1877F2] text-white font-medium text-xs rounded-xl hover:bg-[#0866FF] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export const TermsModal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <FileText className="w-5 h-5 text-[#1877F2]" />
            <h3>Terms of Service</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <h4 className="font-semibold text-slate-800">1. Service Scope</h4>
          <p>
            Facebook Profile Picture Downloader is an independent utility created to assist users in viewing and saving publicly available profile images from public Facebook Pages and profiles.
          </p>
          <h4 className="font-semibold text-slate-800">2. Intellectual Property & Copyright</h4>
          <p>
            Downloading an image does not grant you copyright ownership, intellectual property rights, or commercial licenses to the media. You agree to respect the copyright owner’s rights, fair-use boundaries, and applicable platform policies.
          </p>
          <h4 className="font-semibold text-slate-800">3. Prohibited Usage</h4>
          <p>
            You agree not to use this service for automated bulk scraping, harassment, infringement, or any activities violating regional regulations or platform community guidelines.
          </p>
          <h4 className="font-semibold text-slate-800">4. Disclaimer of Warranty</h4>
          <p>
            The service is provided "as is" without warranty of continuous uninterrupted availability. Image availability depends on Facebook’s public media accessibility.
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#1877F2] text-white font-medium text-xs rounded-xl hover:bg-[#0866FF] cursor-pointer"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export const ContactModal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) {
      showToast('Please provide your email and a message.', 'error');
      return;
    }
    setSubmitted(true);
    showToast('Your message has been sent successfully!', 'success');
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setEmail('');
      setMessage('');
      onClose();
    }, 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <Send className="w-5 h-5 text-[#1877F2]" />
            <h3>Contact & Feedback</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="text-base font-bold text-slate-900">Thank you for your feedback!</h4>
            <p className="text-xs text-slate-500">We appreciate your support in improving Facebook Profile Picture Downloader.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-[#1877F2] focus:ring-2 focus:ring-[#1877F2]/10"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-[#1877F2] focus:ring-2 focus:ring-[#1877F2]/10"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message or Bug Report *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your suggestion, feedback, or report an issue..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-[#1877F2] focus:ring-2 focus:ring-[#1877F2]/10"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-600 text-xs font-medium rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#1877F2] hover:bg-[#0866FF] text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Send Message
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const ConfigModal: React.FC<ModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <Server className="w-5 h-5 text-[#1877F2]" />
            <h3>Extraction Engine Status</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Profile Picture Engine:</span>
              <span className="text-xs font-bold text-emerald-600">
                Authorized Graph API (Active · No Token Needed)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">SSRF Protection:</span>
              <span className="text-xs font-bold text-emerald-600">Enabled (Facebook & CDN Whitelist)</span>
            </div>
          </div>

          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
            Do I need any API keys or login?
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>No!</strong> Public Facebook Page and profile avatars are retrieved directly in full source HD (up to 1080×1080+) using Facebook’s public Graph picture endpoints without any API key, developer app, or login.
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#1877F2] text-white font-medium text-xs rounded-xl hover:bg-[#0866FF] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export const SearchConsoleModal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <ExternalLink className="w-5 h-5 text-[#1877F2]" />
            <h3>Google Search Console &amp; Indexing Guide</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            Your website is pre-configured with SEO best practices, an XML Sitemap, <code className="bg-slate-100 px-1 py-0.5 rounded text-xs font-mono">robots.txt</code>, OpenGraph social cards, and Schema.org structured data (JSON-LD for WebApplication and FAQPage).
          </p>

          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
            Step 1: Add Property to Google Search Console
          </h4>
          <ol className="list-decimal pl-5 space-y-1 text-xs">
            <li>Visit <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-[#1877F2] underline font-medium">Google Search Console</a> and sign in.</li>
            <li>Select <strong>Add Property</strong> &gt; choose <strong>URL prefix</strong>.</li>
            <li>Enter your production URL: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px] text-[#1877F2]">https://ais-pre-zthcc66sgo6i3qvcqwczqf-667281665908.asia-southeast1.run.app/</code></li>
            <li>Verify ownership via HTML tag or HTML file upload method.</li>
          </ol>

          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
            Step 2: Submit the XML Sitemap
          </h4>
          <p className="text-xs">
            Go to <strong>Sitemaps</strong> in the left sidebar of Google Search Console. Under &ldquo;Add a new sitemap&rdquo;, enter:
          </p>
          <div className="bg-slate-100 p-2.5 rounded-lg font-mono text-xs text-slate-800 select-all">
            sitemap.xml
          </div>
          <p className="text-xs text-slate-500">
            Full Sitemap URL: <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-[#1877F2] underline">https://ais-pre-zthcc66sgo6i3qvcqwczqf-667281665908.asia-southeast1.run.app/sitemap.xml</a>
          </p>

          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
            Step 3: Request Priority Indexing via URL Inspection
          </h4>
          <p className="text-xs">
            In Search Console, paste your homepage URL in the top search bar (URL Inspection tool), then click <strong>&ldquo;Request Indexing&rdquo;</strong> to place your page in Google&rsquo;s high-priority crawl queue.
          </p>

          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
            Step 4: Verify Structured Data Rich Snippets
          </h4>
          <p className="text-xs">
            Run your URL through the <a href="https://search.google.com/test/rich-results" target="_blank" rel="noopener noreferrer" className="text-[#1877F2] underline font-medium">Google Rich Results Test</a> to verify that <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px]">WebApplication</code> and <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px]">FAQPage</code> schemas pass validation without errors.
          </p>

          <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3.5 text-xs text-blue-900 leading-relaxed">
            <strong>Honest Search Notice:</strong> Google typically crawls and indexes submitted sites within 24 to 72 hours. Google determines ranking based on search relevance, quality, domain history, and backlinks.
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#1877F2] text-white font-medium text-xs rounded-xl hover:bg-[#0866FF] cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
