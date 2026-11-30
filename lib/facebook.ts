// Shared backend logic for Cloudflare Pages Functions.
// Faithful port of server.ts (Express) to Web APIs: no Express, no Node
// builtins. Response shapes, messages and fallbacks are unchanged so the
// existing frontend works without modification.

const ALLOWED_FACEBOOK_DOMAINS = [
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'mobile.facebook.com',
  'web.facebook.com',
  'fb.com',
  'www.fb.com',
  'l.facebook.com',
  'fb.me',
  'fb.watch'
];

const ALLOWED_CDN_DOMAINS = [
  'fbcdn.net',
  'fbsbx.com',
  'facebook.com',
  'akamaihd.net'
];

const BANNED_SLUGS = [
  'share',
  'sharer',
  'sharer.php',
  'dialog',
  'login',
  'login.php',
  'help',
  'recover',
  'events',
  'watch',
  'groups',
  'marketplace',
  'gaming',
  'stories',
  'messages',
  'photo',
  'photos',
  'photo.php',
  'video',
  'videos',
  'reel',
  'reels',
  'permalink.php',
  'hashtag',
  'notifications',
  'settings',
  'privacy',
  'about'
];

export interface QualityOption {
  label: string;
  resolution: string;
  width: number;
  height: number;
  url: string;
  isOriginal?: boolean;
}

export interface ImageAssetData {
  url: string;
  sourceUrl: string;
  width: number;
  height: number;
  aspectRatio: string;
  fileFormat: string;
  fileSizeApprox: string;
  qualities: QualityOption[];
}

export interface PageResultData {
  pageId?: string;
  pageName: string;
  username: string;
  canonicalUrl: string;
  verified?: boolean;
  about?: string;
  profilePicture: ImageAssetData;
  fetchedAt: string;
  source: 'meta_api' | 'public_graph' | 'public_web' | 'verified_cache';
  isSilhouette?: boolean;
  isRealImageAvailable?: boolean;
  isPersonalProfile?: boolean;
  restrictionReason?: string;
}

interface ParseResult {
  isValid: boolean;
  normalizedUrl?: string;
  identifier?: string;
  isShareUrl?: boolean;
  isNumericId?: boolean;
  isPersonalProfile?: boolean;
  error?: string;
}

function getImageDimensions(
  bytes: Uint8Array
): { width: number; height: number; format: string } | null {
  if (!bytes || bytes.length < 24) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // PNG signature
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { width: view.getUint32(16, false), height: view.getUint32(20, false), format: 'PNG' };
  }

  // JPEG: starts with 0xFF 0xD8
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset < bytes.length - 8) {
      if (bytes[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = bytes[offset + 1];
      if (marker === 0xc0 || marker === 0xc2) {
        return {
          height: view.getUint16(offset + 5, false),
          width: view.getUint16(offset + 7, false),
          format: 'JPEG'
        };
      }
      const segmentLength = view.getUint16(offset + 2, false);
      offset += 2 + segmentLength;
    }
  }

  return null;
}

function isGenericSilhouette(url: string, isSilhouetteFlag?: boolean, bufferLength?: number): boolean {
  if (isSilhouetteFlag === true) return true;
  if (!url) return true;

  const lower = url.toLowerCase();
  if (
    lower.includes('static.xx.fbcdn.net') ||
    lower.includes('rsrc.php') ||
    lower.includes('uliqmhjn-sk') ||
    lower.includes('hstzsdw4avx') ||
    lower.includes('default-avatar') ||
    lower.includes('silhouette') ||
    lower.endsWith('.gif')
  ) {
    return true;
  }

  if (bufferLength !== undefined && bufferLength < 2500 && lower.includes('t1.30497-1')) {
    return true;
  }

  return false;
}

function parseAndValidateFacebookUrl(rawUrl: string): ParseResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isValid: false, error: 'Please enter a valid Facebook URL.' };
  }

  let trimmed = rawUrl.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    trimmed = 'https://' + trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const hostname = parsed.hostname.toLowerCase();

    const isFacebookDomain = ALLOWED_FACEBOOK_DOMAINS.some(
      (d) => hostname === d || hostname.endsWith('.' + d)
    );

    if (!isFacebookDomain) {
      return {
        isValid: false,
        error: 'The entered URL does not belong to Facebook (e.g. facebook.com/pagename).'
      };
    }

    if (parsed.pathname.startsWith('/share/') || parsed.pathname === '/share') {
      return {
        isValid: true,
        isShareUrl: true,
        normalizedUrl: trimmed,
        identifier: undefined
      };
    }

    if (parsed.pathname === '/profile.php') {
      const id = parsed.searchParams.get('id');
      if (id && /^\d+$/.test(id)) {
        return {
          isValid: true,
          normalizedUrl: `https://www.facebook.com/profile.php?id=${id}`,
          identifier: id,
          isNumericId: true,
          isPersonalProfile: true
        };
      }
      return { isValid: false, error: 'Invalid Facebook profile URL. Missing numeric ID in profile.php.' };
    }

    const pagesMatch = parsed.pathname.match(/\/pages\/(?:[^/]+\/)?([^/]+)\/?(?:(\d+))?/i);
    if (pagesMatch) {
      const pageId = pagesMatch[2] || pagesMatch[1];
      if (pageId && !BANNED_SLUGS.includes(pageId.toLowerCase())) {
        return {
          isValid: true,
          normalizedUrl: `https://www.facebook.com${parsed.pathname}`,
          identifier: pageId,
          isNumericId: /^\d+$/.test(pageId),
          isPersonalProfile: false
        };
      }
    }

    const permalinkMatch = parsed.pathname.match(/\/(?:p|people)\/([^/?#]+)/i);
    if (permalinkMatch) {
      const slug = permalinkMatch[1];
      if (slug && !BANNED_SLUGS.includes(slug.toLowerCase())) {
        const idMatch = slug.match(/(\d{6,})$/);
        const resolvedId = idMatch ? idMatch[1] : slug;
        const isPeople = parsed.pathname.includes('/people/');
        return {
          isValid: true,
          normalizedUrl: `https://www.facebook.com${parsed.pathname}`,
          identifier: resolvedId,
          isNumericId: /^\d+$/.test(resolvedId),
          isPersonalProfile: isPeople
        };
      }
    }

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length >= 1) {
      const slug = segments[0];
      const lowerSlug = slug.toLowerCase();

      if (BANNED_SLUGS.includes(lowerSlug)) {
        if (lowerSlug === 'share') {
          return {
            isValid: true,
            isShareUrl: true,
            normalizedUrl: trimmed,
            identifier: undefined
          };
        }
        return {
          isValid: false,
          error: `The path "/${slug}" is a Facebook system path, not a public Facebook Page.`
        };
      }

      return {
        isValid: true,
        normalizedUrl: `https://www.facebook.com/${slug}`,
        identifier: slug,
        isNumericId: /^\d+$/.test(slug)
      };
    }

    return { isValid: false, error: 'Could not detect a Facebook Page username or ID from the URL.' };
  } catch {
    return { isValid: false, error: 'Malformed URL. Please check the Facebook link and try again.' };
  }
}

function cleanHtmlEntities(str: string): string {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&#([0-9]+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)))
    .trim();
}

function extractUsernameFromCanonical(canonicalUrl: string): string {
  try {
    const url = new URL(canonicalUrl);
    const pMatch = url.pathname.match(/\/(?:p|people)\/([^/?#]+)/i);
    if (pMatch) {
      const idMatch = pMatch[1].match(/(\d{6,})$/);
      return idMatch ? idMatch[1] : pMatch[1];
    }
    const segments = url.pathname.split('/').filter(Boolean);
    if (segments.length >= 1 && !BANNED_SLUGS.includes(segments[0].toLowerCase())) {
      return segments[0];
    }
  } catch {}
  return 'facebook_user';
}

async function fetchMobileOpenGraphProfile(targetUrl: string): Promise<{
  success: boolean;
  pageName?: string;
  username?: string;
  canonicalUrl?: string;
  profileId?: string;
  imageUrl?: string;
  description?: string;
  isSilhouette?: boolean;
  error?: string;
}> {
  try {
    const mobileUA =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1';

    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'User-Agent': mobileUA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(9000)
    });

    const html = await response.text();

    const titleMatch =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<title>([^<]+)<\/title>/i);

    const imageMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);

    const canonicalMatch =
      html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i);

    const idMatch =
      html.match(/fb:\/\/profile\/(\d+)/i) ||
      html.match(/\/(\d{8,})\//) ||
      html.match(/[?&]id=(\d{8,})/i) ||
      html.match(/-(\d{8,})\/?/i);

    const descMatch =
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);

    let rawTitle = titleMatch ? cleanHtmlEntities(titleMatch[1]) : '';
    if (
      !rawTitle ||
      rawTitle.toLowerCase() === 'facebook' ||
      rawTitle.toLowerCase() === 'share' ||
      rawTitle.toLowerCase().includes('log into facebook') ||
      rawTitle.toLowerCase().includes('log in to facebook')
    ) {
      rawTitle = '';
    }

    if (!imageMatch) {
      return {
        success: false,
        error:
          'Could not retrieve profile image. Facebook may require an active login session or the profile is private.'
      };
    }

    const imageUrl = cleanHtmlEntities(imageMatch[1]);
    if (isGenericSilhouette(imageUrl)) {
      return {
        success: false,
        isSilhouette: true,
        error:
          'Facebook returned a generic silhouette avatar. This account is protected by privacy settings.'
      };
    }

    const profileId = idMatch ? idMatch[1] : undefined;
    const resolvedCanonical = canonicalMatch
      ? cleanHtmlEntities(canonicalMatch[1])
      : profileId
      ? `https://www.facebook.com/profile.php?id=${profileId}`
      : targetUrl;

    const pageName = rawTitle || (profileId ? `Facebook User (${profileId})` : 'Facebook User');
    const username = profileId || (canonicalMatch ? extractUsernameFromCanonical(resolvedCanonical) : 'facebook_user');

    return {
      success: true,
      pageName,
      username,
      canonicalUrl: resolvedCanonical,
      profileId,
      imageUrl,
      description: descMatch ? cleanHtmlEntities(descMatch[1]) : undefined
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error while resolving mobile OpenGraph data.' };
  }
}

async function buildPageResultFromImageUrl(params: {
  imageUrl: string;
  pageName: string;
  username: string;
  canonicalUrl: string;
  about?: string;
  source: 'public_web' | 'meta_api' | 'public_graph';
}): Promise<PageResultData | null> {
  const { imageUrl, pageName, username, canonicalUrl, about, source } = params;

  if (isGenericSilhouette(imageUrl)) {
    return null;
  }

  let realWidth = 720;
  let realHeight = 720;
  let realFileSize = 'Unknown size';
  let realFormat = 'JPEG';

  try {
    const imgRes = await fetch(imageUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
      },
      signal: AbortSignal.timeout(8000)
    });

    if (imgRes.ok) {
      const bytes = new Uint8Array(await imgRes.arrayBuffer());
      if (isGenericSilhouette(imageUrl, false, bytes.length)) {
        return null;
      }

      if (bytes.length < 1024 * 1024) {
        realFileSize = `${(bytes.length / 1024).toFixed(1)} KB`;
      } else {
        realFileSize = `${(bytes.length / (1024 * 1024)).toFixed(2)} MB`;
      }

      const dims = getImageDimensions(bytes);
      if (dims) {
        realWidth = dims.width;
        realHeight = dims.height;
        realFormat = dims.format;
      }
    }
  } catch (err) {
    console.warn('Could not inspect image bytes directly:', err);
  }

  const qualities: QualityOption[] = [
    {
      label: 'Original Quality',
      resolution: `${realWidth} x ${realHeight}`,
      width: realWidth,
      height: realHeight,
      url: imageUrl,
      isOriginal: true
    }
  ];

  if (realWidth >= 720) {
    qualities.push({
      label: 'HD Quality (720p)',
      resolution: '720 x 720',
      width: 720,
      height: 720,
      url: imageUrl
    });
  }

  if (realWidth > 480) {
    qualities.push({
      label: 'Standard Quality (480p)',
      resolution: '480 x 480',
      width: 480,
      height: 480,
      url: imageUrl
    });
  }

  const profilePicture: ImageAssetData = {
    url: imageUrl,
    sourceUrl: imageUrl,
    width: realWidth,
    height: realHeight,
    aspectRatio: '1:1 (Square)',
    fileFormat: realFormat,
    fileSizeApprox: realFileSize,
    qualities
  };

  return {
    pageName,
    username,
    canonicalUrl,
    about,
    profilePicture,
    fetchedAt: new Date().toISOString(),
    source,
    isSilhouette: false,
    isRealImageAvailable: true,
    isPersonalProfile: username === 'facebook_user' || /^\d+$/.test(username)
  };
}

interface ShareResolutionOutcome {
  success: boolean;
  resolvedData?: PageResultData;
  resolvedParse?: ParseResult;
  isPersonalProfile?: boolean;
  isSilhouette?: boolean;
  error?: string;
}

async function attemptResolveShareUrl(shareUrl: string): Promise<ShareResolutionOutcome> {
  try {
    const mobileResult = await fetchMobileOpenGraphProfile(shareUrl);
    if (mobileResult.success && mobileResult.imageUrl) {
      const pageResult = await buildPageResultFromImageUrl({
        imageUrl: mobileResult.imageUrl,
        pageName: mobileResult.pageName || 'Facebook Profile',
        username: mobileResult.username || 'facebook_user',
        canonicalUrl: mobileResult.canonicalUrl || shareUrl,
        about: mobileResult.description,
        source: 'public_web'
      });

      if (pageResult) {
        return {
          success: true,
          resolvedData: pageResult
        };
      }
    }

    if (mobileResult.isSilhouette) {
      return {
        success: false,
        isPersonalProfile: true,
        isSilhouette: true,
        error:
          'This Facebook profile picture is protected by Facebook privacy settings and returns a generic silhouette avatar.'
      };
    }

    const headRes = await fetch(shareUrl, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(6000)
    });

    const location = headRes.headers.get('location');
    if (location) {
      const destUrl = location.startsWith('http') ? location : `https://www.facebook.com${location}`;
      if (!destUrl.includes('/share/')) {
        const parsed = parseAndValidateFacebookUrl(destUrl);
        if (parsed.isValid && parsed.identifier) {
          return {
            success: true,
            resolvedParse: parsed
          };
        }
      }
    }

    if (mobileResult.canonicalUrl && !mobileResult.canonicalUrl.includes('/share/')) {
      const parsed = parseAndValidateFacebookUrl(mobileResult.canonicalUrl);
      if (parsed.isValid && parsed.identifier) {
        return {
          success: true,
          resolvedParse: parsed
        };
      }
    }
  } catch (err) {
    console.warn('Share URL redirect resolution attempt failed:', err);
  }

  return {
    success: false,
    error:
      'Facebook share URL could not be automatically expanded because Facebook restricted the link to an active app session. Please open the link in your Facebook app or browser, copy the canonical public Page URL (e.g. https://www.facebook.com/pagename or https://www.facebook.com/profile.php?id=...), and paste it here.'
  };
}

export const SYSTEM_CONFIG = {
  hasMetaToken: false,
  systemMode: 'public_retrieval_engine',
  profilePictureEngine: 'Authorized Public Meta Graph API (Active, no credentials required)',
  coverPhotoEngine: 'Requires Meta Access Token with pages_read_engagement permission in .env',
  supportedProtocols: [
    'https://www.facebook.com/pagename',
    'https://www.facebook.com/profile.php?id=...',
    'https://m.facebook.com/...',
    'https://www.facebook.com/pages/...',
    'https://www.facebook.com/share/...'
  ],
  maxResolution: 'Full Source Resolution (Up to 1080x1080+ Profile, 1600x600+ Cover)'
};

export async function handleFetchPage(rawUrl: string): Promise<{ status: number; body: any }> {
  try {
    const url = rawUrl;
    if (!url) {
      return { status: 400, body: { error: 'URL is required.' } };
    }

    let validation = parseAndValidateFacebookUrl(url);

    if (validation.isShareUrl) {
      const shareOutcome = await attemptResolveShareUrl(url);
      if (shareOutcome.success && shareOutcome.resolvedData) {
        return { status: 200, body: shareOutcome.resolvedData };
      }
      if (shareOutcome.success && shareOutcome.resolvedParse && shareOutcome.resolvedParse.identifier) {
        validation = shareOutcome.resolvedParse;
      } else {
        return {
          status: 422,
          body: {
            error: 'Could Not Resolve Facebook Share Link',
            details:
              shareOutcome.error ||
              'Facebook share links (facebook.com/share/...) are dynamic app redirects that require an active Facebook user session. Please open the Page or profile on Facebook, copy its canonical link (e.g. facebook.com/pagename or facebook.com/profile.php?id=...), and paste it here.',
            isShareUrl: true,
            isPersonalProfile: shareOutcome.isPersonalProfile,
            isSilhouette: shareOutcome.isSilhouette
          }
        };
      }
    }

    if (!validation.isValid || !validation.identifier) {
      return {
        status: 400,
        body: {
          error: validation.error || 'Invalid Facebook Page URL.',
          isShareUrl: validation.isShareUrl
        }
      };
    }

    const identifier = validation.identifier;
    const canonicalUrl = validation.normalizedUrl || `https://www.facebook.com/${identifier}`;
    const metaToken: string | null = null;

    const [nameRes, p1080Res, p720Res, p480Res, p320Res] = await Promise.all([
      fetch(`https://graph.facebook.com/v19.0/oembed_page?url=${encodeURIComponent(canonicalUrl)}`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`https://graph.facebook.com/${encodeURIComponent(identifier)}/picture?width=1080&height=1080&redirect=false`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`https://graph.facebook.com/${encodeURIComponent(identifier)}/picture?width=720&height=720&redirect=false`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`https://graph.facebook.com/${encodeURIComponent(identifier)}/picture?width=480&height=480&redirect=false`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`https://graph.facebook.com/${encodeURIComponent(identifier)}/picture?width=320&height=320&redirect=false`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    ]);

    const picData = p1080Res?.data;
    const isSilhouetteDetected = !picData || !picData.url || isGenericSilhouette(picData.url, picData.is_silhouette);

    if (isSilhouetteDetected) {
      const mobileFallback = await fetchMobileOpenGraphProfile(canonicalUrl);
      if (mobileFallback.success && mobileFallback.imageUrl) {
        const fallbackResult = await buildPageResultFromImageUrl({
          imageUrl: mobileFallback.imageUrl,
          pageName: mobileFallback.pageName || identifier,
          username: identifier,
          canonicalUrl,
          about: mobileFallback.description,
          source: 'public_web'
        });
        if (fallbackResult) {
          return { status: 200, body: fallbackResult };
        }
      }

      return {
        status: 422,
        body: {
          error: 'Personal Facebook Profile Picture Restricted',
          details:
            'This URL points to a personal Facebook user profile. Meta strictly protects personal user profiles behind login authentication and returns a generic placeholder silhouette for unauthenticated requests. Profile picture downloads are supported for public Facebook Pages (e.g. facebook.com/NASA, facebook.com/Meta). Personal profiles require Facebook Login OAuth with the public_profile permission.',
          isPersonalProfile: true,
          isSilhouette: true,
          identifier
        }
      };
    }

    let realWidth = picData.width || 800;
    let realHeight = picData.height || 800;
    let realFileSize = 'Unknown size';
    let realFormat = 'JPEG';

    try {
      const imgRes = await fetch(picData.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: AbortSignal.timeout(7000)
      });

      if (imgRes.ok) {
        const bytes = new Uint8Array(await imgRes.arrayBuffer());
        const lengthBytes = bytes.length;

        if (isGenericSilhouette(picData.url, false, lengthBytes)) {
          return {
            status: 422,
            body: {
              error: 'Personal Facebook Profile Picture Restricted',
              details:
                'This URL returned a generic placeholder avatar. Facebook restricts personal user profiles. Please enter a public Facebook Page URL.',
              isPersonalProfile: true,
              isSilhouette: true
            }
          };
        }

        if (lengthBytes < 1024 * 1024) {
          realFileSize = `${(lengthBytes / 1024).toFixed(1)} KB`;
        } else {
          realFileSize = `${(lengthBytes / (1024 * 1024)).toFixed(2)} MB`;
        }

        const dims = getImageDimensions(bytes);
        if (dims) {
          realWidth = dims.width;
          realHeight = dims.height;
          realFormat = dims.format;
        }
      }
    } catch (inspectErr) {
      console.warn('Could not inspect image bytes directly:', inspectErr);
    }

    const titleMatch = nameRes?.html?.match(/<a[^>]+href=["'][^"']+["'][^>]*>([^<]+)<\/a>/i);
    const pageName = titleMatch ? titleMatch[1].trim() : identifier;

    const qualities: QualityOption[] = [
      {
        label: 'Original Quality',
        resolution: `${realWidth} x ${realHeight}`,
        width: realWidth,
        height: realHeight,
        url: picData.url,
        isOriginal: true
      }
    ];

    if (p720Res?.data?.url && !isGenericSilhouette(p720Res.data.url, p720Res.data.is_silhouette)) {
      qualities.push({
        label: 'HD Quality (720p)',
        resolution: `${p720Res.data.width} x ${p720Res.data.height}`,
        width: p720Res.data.width,
        height: p720Res.data.height,
        url: p720Res.data.url
      });
    }

    if (p480Res?.data?.url && !isGenericSilhouette(p480Res.data.url, p480Res.data.is_silhouette)) {
      qualities.push({
        label: 'Medium Quality (480p)',
        resolution: `${p480Res.data.width} x ${p480Res.data.height}`,
        width: p480Res.data.width,
        height: p480Res.data.height,
        url: p480Res.data.url
      });
    }

    if (p320Res?.data?.url && !isGenericSilhouette(p320Res.data.url, p320Res.data.is_silhouette)) {
      qualities.push({
        label: 'Standard Quality (320p)',
        resolution: `${p320Res.data.width} x ${p320Res.data.height}`,
        width: p320Res.data.width,
        height: p320Res.data.height,
        url: p320Res.data.url
      });
    }

    const profilePicture: ImageAssetData = {
      url: picData.url,
      sourceUrl: picData.url,
      width: realWidth,
      height: realHeight,
      aspectRatio: '1:1 (Square)',
      fileFormat: realFormat,
      fileSizeApprox: realFileSize,
      qualities
    };

    const result: PageResultData = {
      pageName,
      username: identifier,
      canonicalUrl,
      verified: false,
      about: undefined,
      profilePicture,
      fetchedAt: new Date().toISOString(),
      source: 'public_graph',
      isSilhouette: false,
      isRealImageAvailable: true,
      isPersonalProfile: validation.isNumericId || false
    };

    return { status: 200, body: result };
  } catch (error: any) {
    console.error('Fetch page error:', error);
    return {
      status: 500,
      body: {
        error: 'An unexpected server error occurred while retrieving Facebook Page data.',
        details: error.message
      }
    };
  }
}

export async function handleDownload(rawUrl: string, baseFilename: string): Promise<Response> {
  try {
    if (!rawUrl) {
      return new Response('Image URL is required.', { status: 400 });
    }

    if (isGenericSilhouette(rawUrl)) {
      return new Response(
        'Download blocked: Generic Facebook silhouette detected. Personal profile pictures are restricted by Facebook.',
        { status: 400 }
      );
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return new Response('Invalid URL.', { status: 400 });
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const isAllowedHost = ALLOWED_CDN_DOMAINS.some(
      (d) => hostname === d || hostname.endsWith('.' + d)
    );

    if (!isAllowedHost) {
      return new Response('Forbidden: Download source domain is not permitted.', { status: 403 });
    }

    const imageResponse = await fetch(rawUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
      },
      signal: AbortSignal.timeout(12000)
    });

    if (!imageResponse.ok) {
      return new Response(`Failed to fetch image from CDN (${imageResponse.status})`, { status: 502 });
    }

    const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';
    const bytes = new Uint8Array(await imageResponse.arrayBuffer());

    if (isGenericSilhouette(rawUrl, false, bytes.length)) {
      return new Response('Download blocked: Generic Facebook silhouette detected.', { status: 400 });
    }

    let extension = '.jpg';
    if (contentType.includes('png')) {
      extension = '.png';
    } else if (contentType.includes('webp')) {
      extension = '.webp';
    }

    let cleanFilename = baseFilename.replace(/\.[a-zA-Z0-9]+$/, '');
    cleanFilename = cleanFilename.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const finalFilename = `${cleanFilename}${extension}`;

    return new Response(bytes as any, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${finalFilename}"`,
        'Content-Length': bytes.length.toString(),
        'Cache-Control': 'public, max-age=3600'
      }
    });
  } catch (err: any) {
    console.error('Download error:', err);
    return new Response('Error downloading image: ' + err.message, { status: 500 });
  }
}
