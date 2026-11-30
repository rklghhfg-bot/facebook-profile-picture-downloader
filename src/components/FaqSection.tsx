import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      question: 'How does the Facebook profile picture downloader work?',
      answer:
        'Simply paste a Facebook profile link, Facebook Page URL, or mobile share link into the input box and click "Fetch Images". Our engine resolves the link to its genuine destination, retrieves the authentic profile picture or Facebook DP directly from Facebook CDN servers in the highest available resolution, and allows you to download it directly.'
    },
    {
      question: 'Which Facebook URL formats are supported?',
      answer:
        'We support standard profile links (e.g. facebook.com/username), numeric profile IDs (e.g. facebook.com/profile.php?id=123456789), public Facebook Page links (e.g. facebook.com/NASA), mobile web URLs (m.facebook.com), and Facebook mobile app share links (facebook.com/share/...).'
    },
    {
      question: 'Can I download Facebook profile pictures in HD quality?',
      answer:
        'Yes. When Facebook provides high-definition assets, our tool extracts the original source resolution (up to 720x720, 1080x1080, or higher depending on the upload). We measure actual file dimensions from genuine image bytes rather than fabricating fake resolutions.'
    },
    {
      question: 'What happens if a profile is private or returns a silhouette?',
      answer:
        'If a Facebook user account has locked their profile or set high privacy restrictions, Facebook returns a generic gray silhouette avatar. Our system actively detects placeholder silhouettes, blocks downloading generic placeholders, and clearly explains the privacy restriction.'
    },
    {
      question: 'How do I clear the URL and start a new search?',
      answer:
        'When you enter or paste a link, a clear "X" button appears inside the right side of the URL input. Clicking this "X" button immediately clears the input field, resets previous search results, removes image previews, and clears errors without reloading the page.'
    },
    {
      question: 'Is this free Facebook image downloader secure and private?',
      answer:
        'Yes, Facebook Profile Picture Downloader is 100% free with no account registration or login required. All requests are processed securely, and we do not store your search history or personal data.'
    },
    {
      question: 'Can I download profile pictures on mobile devices?',
      answer:
        'Yes. You can preview and download Facebook profile pictures on mobile phones, tablets, or desktop browsers with preserved aspect ratio and original pixel dimensions.'
    },
    {
      question: 'How do I complete a Facebook profile picture download online in HD?',
      answer:
        'Simply paste a Facebook profile link, Facebook DP link, or Page URL into the input field and click "Fetch Images". Our tool extracts the highest available resolution directly from Facebook CDN servers and provides original HD download options.'
    }
  ];

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-16 md:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight text-balance">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600">
          Everything you need to know about downloading Facebook profile pictures and DP online.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.question}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full py-4.5 px-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1877F2]"
                aria-expanded={isOpen}
              >
                <span className="text-base font-semibold text-slate-900">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#1877F2]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100/80 animate-in fade-in">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
