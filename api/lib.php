<?php
// Shared backend logic for InfinityFree (PHP 8.4, Apache + cURL).
// Faithful port of server.ts (Express) to PHP: no Node.js, no database.
// Response shapes, messages and fallbacks are unchanged so the existing
// frontend works without modification. Outbound HTTPS (port 443) via cURL
// is allowed on InfinityFree free hosting; only ports 80/443/587 are open
// and a small blocklist (Discord, Telegram, Cloudflare Workers, Google
// Apps Script) does not include Facebook/Graph.

declare(strict_types=1);

error_reporting(E_ALL);
ini_set('display_errors', '0');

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
  'fb.watch',
];

const ALLOWED_CDN_DOMAINS = [
  'fbcdn.net',
  'fbsbx.com',
  'facebook.com',
  'akamaihd.net',
];

const BANNED_SLUGS = [
  'share', 'sharer', 'sharer.php', 'dialog', 'login', 'login.php', 'help',
  'recover', 'events', 'watch', 'groups', 'marketplace', 'gaming', 'stories',
  'messages', 'photo', 'photos', 'photo.php', 'video', 'videos', 'reel',
  'reels', 'permalink.php', 'hashtag', 'notifications', 'settings', 'privacy',
  'about',
];

// ---------- HTTP helpers (cURL) ----------

function http_get(string $url, array $headers, int $timeoutSec, bool $followRedirects): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => $followRedirects,
        CURLOPT_MAXREDIRS => 10,
        CURLOPT_TIMEOUT => $timeoutSec,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_HEADER => !$followRedirects,
    ]);
    $raw = curl_exec($ch);
    $err = curl_errno($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $headerSize = (int)curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);
    if ($raw === false) {
        return ['status' => 0, 'body' => null, 'headers' => [], 'curl_error' => $err];
    }
    if (!$followRedirects) {
        $headerText = substr((string)$raw, 0, $headerSize);
        $body = substr((string)$raw, $headerSize);
        $headersOut = [];
        foreach (preg_split('/\r\n|\n|\r/', $headerText) as $line) {
            $pos = strpos($line, ':');
            if ($pos !== false) {
                $headersOut[strtolower(trim(substr($line, 0, $pos)))] = trim(substr($line, $pos + 1));
            }
        }
        return ['status' => $code, 'body' => $body, 'headers' => $headersOut, 'curl_error' => 0];
    }
    return ['status' => $code, 'body' => (string)$raw, 'headers' => [], 'curl_error' => 0];
}

function http_get_json(?string $body): ?array
{
    if ($body === null || $body === '') {
        return null;
    }
    $data = json_decode($body, true);
    return is_array($data) ? $data : null;
}

/** Parallel GETs via curl_multi. $requests: list of ['url','headers','timeout']. */
function http_get_multi(array $requests): array
{
    $mh = curl_multi_init();
    $handles = [];
    foreach ($requests as $i => $req) {
        $ch = curl_init($req['url']);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => $req['timeout'] ?? 10,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_HTTPHEADER => $req['headers'] ?? [],
        ]);
        curl_multi_add_handle($mh, $ch);
        $handles[$i] = $ch;
    }
    do {
        $status = curl_multi_exec($mh, $active);
        if ($active) {
            curl_multi_select($mh, 1);
        }
    } while ($active && $status === CURLM_OK);

    $results = [];
    foreach ($handles as $i => $ch) {
        $raw = curl_multi_getcontent($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $results[$i] = ['status' => $code, 'body' => $raw === false ? null : $raw];
        curl_multi_remove_handle($mh, $ch);
        curl_close($ch);
    }
    curl_multi_close($mh);
    return $results;
}

// ---------- Image helpers ----------

function get_image_dimensions(string $bytes): ?array
{
    if (strlen($bytes) < 24) {
        return null;
    }
    $info = @getimagesizefromstring($bytes);
    if ($info !== false) {
        $format = null;
        if ($info[2] === IMAGETYPE_PNG) {
            $format = 'PNG';
        } elseif ($info[2] === IMAGETYPE_JPEG) {
            $format = 'JPEG';
        } elseif ($info[2] === IMAGETYPE_GIF) {
            $format = 'GIF';
        } elseif ($info[2] === IMAGETYPE_WEBP) {
            $format = 'WEBP';
        }
        if ($format !== null) {
            return ['width' => $info[0], 'height' => $info[1], 'format' => $format];
        }
    }
    // Fallback: manual JPEG SOF scan (mirrors the Node implementation).
    if (ord($bytes[0]) === 0xFF && ord($bytes[1]) === 0xD8) {
        $len = strlen($bytes);
        $offset = 2;
        while ($offset < $len - 8) {
            if (ord($bytes[$offset]) !== 0xFF) {
                $offset++;
                continue;
            }
            $marker = ord($bytes[$offset + 1]);
            if ($marker === 0xC0 || $marker === 0xC2) {
                $h = unpack('n', substr($bytes, $offset + 5, 2))[1];
                $w = unpack('n', substr($bytes, $offset + 7, 2))[1];
                return ['width' => $w, 'height' => $h, 'format' => 'JPEG'];
            }
            $segLen = unpack('n', substr($bytes, $offset + 2, 2))[1];
            $offset += 2 + $segLen;
        }
    }
    return null;
}

function is_generic_silhouette(string $url, ?bool $flag = null, ?int $bufferLength = null): bool
{
    if ($flag === true) {
        return true;
    }
    if ($url === '') {
        return true;
    }
    $lower = strtolower($url);
    if (
        str_contains($lower, 'static.xx.fbcdn.net') ||
        str_contains($lower, 'rsrc.php') ||
        str_contains($lower, 'uliqmhjn-sk') ||
        str_contains($lower, 'hstzsdw4avx') ||
        str_contains($lower, 'default-avatar') ||
        str_contains($lower, 'silhouette') ||
        str_ends_with($lower, '.gif')
    ) {
        return true;
    }
    if ($bufferLength !== null && $bufferLength < 2500 && str_contains($lower, 't1.30497-1')) {
        return true;
    }
    return false;
}

// ---------- URL parsing ----------

function parse_and_validate_facebook_url(string $rawUrl): array
{
    if ($rawUrl === '') {
        return ['isValid' => false, 'error' => 'Please enter a valid Facebook URL.'];
    }
    $trimmed = trim($rawUrl);
    if (!str_starts_with($trimmed, 'http://') && !str_starts_with($trimmed, 'https://')) {
        $trimmed = 'https://' . $trimmed;
    }
    $parsed = parse_url($trimmed);
    if ($parsed === false || !isset($parsed['host'])) {
        return ['isValid' => false, 'error' => 'Malformed URL. Please check the Facebook link and try again.'];
    }
    $hostname = strtolower($parsed['host']);
    $isFacebookDomain = false;
    foreach (ALLOWED_FACEBOOK_DOMAINS as $d) {
        if ($hostname === $d || str_ends_with($hostname, '.' . $d)) {
            $isFacebookDomain = true;
            break;
        }
    }
    if (!$isFacebookDomain) {
        return ['isValid' => false, 'error' => 'The entered URL does not belong to Facebook (e.g. facebook.com/pagename).'];
    }
    $pathname = $parsed['path'] ?? '/';

    if (str_starts_with($pathname, '/share/') || $pathname === '/share') {
        return ['isValid' => true, 'isShareUrl' => true, 'normalizedUrl' => $trimmed, 'identifier' => null];
    }

    if ($pathname === '/profile.php') {
        parse_str($parsed['query'] ?? '', $qs);
        $id = $qs['id'] ?? null;
        if ($id !== null && preg_match('/^\d+$/', (string)$id)) {
            return [
                'isValid' => true,
                'normalizedUrl' => 'https://www.facebook.com/profile.php?id=' . $id,
                'identifier' => (string)$id,
                'isNumericId' => true,
                'isPersonalProfile' => true,
            ];
        }
        return ['isValid' => false, 'error' => 'Invalid Facebook profile URL. Missing numeric ID in profile.php.'];
    }

    if (preg_match('/\/pages\/(?:[^\/]+\/)?([^\/]+)\/?(?:(\d+))?/i', $pathname, $m)) {
        $pageId = ($m[2] ?? '') !== '' ? $m[2] : ($m[1] ?? '');
        if ($pageId !== '' && !in_array(strtolower($pageId), BANNED_SLUGS, true)) {
            return [
                'isValid' => true,
                'normalizedUrl' => 'https://www.facebook.com' . $pathname,
                'identifier' => $pageId,
                'isNumericId' => (bool)preg_match('/^\d+$/', $pageId),
                'isPersonalProfile' => false,
            ];
        }
    }

    if (preg_match('/\/(?:p|people)\/([^\/\?#]+)/i', $pathname, $m)) {
        $slug = $m[1];
        if ($slug !== '' && !in_array(strtolower($slug), BANNED_SLUGS, true)) {
            $resolvedId = $slug;
            if (preg_match('/(\d{6,})$/', $slug, $im)) {
                $resolvedId = $im[1];
            }
            return [
                'isValid' => true,
                'normalizedUrl' => 'https://www.facebook.com' . $pathname,
                'identifier' => $resolvedId,
                'isNumericId' => (bool)preg_match('/^\d+$/', $resolvedId),
                'isPersonalProfile' => str_contains($pathname, '/people/'),
            ];
        }
    }

    $segments = array_values(array_filter(explode('/', $pathname), static fn($s) => $s !== ''));
    if (count($segments) >= 1) {
        $slug = $segments[0];
        $lowerSlug = strtolower($slug);
        if (in_array($lowerSlug, BANNED_SLUGS, true)) {
            if ($lowerSlug === 'share') {
                return ['isValid' => true, 'isShareUrl' => true, 'normalizedUrl' => $trimmed, 'identifier' => null];
            }
            return ['isValid' => false, 'error' => 'The path "/' . $slug . '" is a Facebook system path, not a public Facebook Page.'];
        }
        return [
            'isValid' => true,
            'normalizedUrl' => 'https://www.facebook.com/' . $slug,
            'identifier' => $slug,
            'isNumericId' => (bool)preg_match('/^\d+$/', $slug),
        ];
    }

    return ['isValid' => false, 'error' => 'Could not detect a Facebook Page username or ID from the URL.'];
}

function clean_html_entities(string $str): string
{
    if ($str === '') {
        return '';
    }
    return trim(html_entity_decode($str, ENT_QUOTES | ENT_HTML401, 'UTF-8'));
}

function extract_username_from_canonical(string $canonicalUrl): string
{
    $parsed = parse_url($canonicalUrl);
    if ($parsed !== false && isset($parsed['path'])) {
        $pathname = $parsed['path'];
        if (preg_match('/\/(?:p|people)\/([^\/\?#]+)/i', $pathname, $m)) {
            if (preg_match('/(\d{6,})$/', $m[1], $im)) {
                return $im[1];
            }
            return $m[1];
        }
        $segments = array_values(array_filter(explode('/', $pathname), static fn($s) => $s !== ''));
        if (count($segments) >= 1 && !in_array(strtolower($segments[0]), BANNED_SLUGS, true)) {
            return $segments[0];
        }
    }
    return 'facebook_user';
}

// ---------- Mobile OpenGraph fallback ----------

function fetch_mobile_opengraph_profile(string $targetUrl): array
{
    $mobileUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1';
    try {
        $res = http_get($targetUrl, [
            'User-Agent: ' . $mobileUA,
            'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language: en-US,en;q=0.9',
        ], 9, true);
        $html = $res['body'] ?? '';
        if ($html === '' && $res['status'] === 0) {
            return ['success' => false, 'error' => 'Network error while resolving mobile OpenGraph data.'];
        }

        $title = null;
        if (preg_match('/<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m) ||
            preg_match('/<meta[^>]+name=["\']twitter:title["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m) ||
            preg_match('/<title>([^<]+)<\/title>/i', $html, $m)) {
            $title = $m[1];
        }
        $image = null;
        if (preg_match('/<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m) ||
            preg_match('/<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m)) {
            $image = $m[1];
        }
        $canonical = null;
        if (preg_match('/<link[^>]+rel=["\']canonical["\'][^>]+href=["\']([^"\']+)["\']/i', $html, $m) ||
            preg_match('/<meta[^>]+property=["\']og:url["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m)) {
            $canonical = $m[1];
        }
        $profileId = null;
        if (preg_match('/fb:\/\/profile\/(\d+)/i', $html, $m) ||
            preg_match('/\/(\d{8,})\//', $html, $m) ||
            preg_match('/[?&]id=(\d{8,})/i', $html, $m) ||
            preg_match('/-(\d{8,})\/?/i', $html, $m)) {
            $profileId = $m[1];
        }
        $desc = null;
        if (preg_match('/<meta[^>]+property=["\']og:description["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m) ||
            preg_match('/<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m)) {
            $desc = $m[1];
        }

        $rawTitle = $title !== null ? clean_html_entities($title) : '';
        $lt = strtolower($rawTitle);
        if ($rawTitle === '' || $lt === 'facebook' || $lt === 'share' ||
            str_contains($lt, 'log into facebook') || str_contains($lt, 'log in to facebook')) {
            $rawTitle = '';
        }

        if ($image === null) {
            return ['success' => false, 'error' => 'Could not retrieve profile image. Facebook may require an active login session or the profile is private.'];
        }
        $imageUrl = clean_html_entities($image);
        if (is_generic_silhouette($imageUrl)) {
            return ['success' => false, 'isSilhouette' => true, 'error' => 'Facebook returned a generic silhouette avatar. This account is protected by privacy settings.'];
        }

        $resolvedCanonical = $canonical !== null
            ? clean_html_entities($canonical)
            : ($profileId !== null ? 'https://www.facebook.com/profile.php?id=' . $profileId : $targetUrl);
        $pageName = $rawTitle !== '' ? $rawTitle : ($profileId !== null ? 'Facebook User (' . $profileId . ')' : 'Facebook User');
        $username = $profileId !== null ? $profileId : ($canonical !== null ? extract_username_from_canonical($resolvedCanonical) : 'facebook_user');

        return [
            'success' => true,
            'pageName' => $pageName,
            'username' => $username,
            'canonicalUrl' => $resolvedCanonical,
            'profileId' => $profileId,
            'imageUrl' => $imageUrl,
            'description' => $desc !== null ? clean_html_entities($desc) : null,
        ];
    } catch (Throwable $e) {
        return ['success' => false, 'error' => $e->getMessage() ?: 'Network error while resolving mobile OpenGraph data.'];
    }
}

// ---------- Build result from a verified image URL ----------

function build_page_result_from_image_url(array $params): ?array
{
    $imageUrl = $params['imageUrl'];
    $pageName = $params['pageName'];
    $username = $params['username'];
    $canonicalUrl = $params['canonicalUrl'];
    $about = $params['about'] ?? null;
    $source = $params['source'];

    if (is_generic_silhouette($imageUrl)) {
        return null;
    }

    $realWidth = 720;
    $realHeight = 720;
    $realFileSize = 'Unknown size';
    $realFormat = 'JPEG';

    try {
        $imgRes = http_get($imageUrl, [
            'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        ], 8, true);
        if ($imgRes['status'] >= 200 && $imgRes['status'] < 300 && $imgRes['body'] !== null) {
            $bytes = $imgRes['body'];
            if (is_generic_silhouette($imageUrl, false, strlen($bytes))) {
                return null;
            }
            if (strlen($bytes) < 1024 * 1024) {
                $realFileSize = number_format(strlen($bytes) / 1024, 1) . ' KB';
            } else {
                $realFileSize = number_format(strlen($bytes) / (1024 * 1024), 2) . ' MB';
            }
            $dims = get_image_dimensions($bytes);
            if ($dims !== null) {
                $realWidth = $dims['width'];
                $realHeight = $dims['height'];
                $realFormat = $dims['format'];
            }
        }
    } catch (Throwable $e) {
        error_log('Could not inspect image bytes directly: ' . $e->getMessage());
    }

    $qualities = [[
        'label' => 'Original Quality',
        'resolution' => $realWidth . ' x ' . $realHeight,
        'width' => $realWidth,
        'height' => $realHeight,
        'url' => $imageUrl,
        'isOriginal' => true,
    ]];
    if ($realWidth >= 720) {
        $qualities[] = ['label' => 'HD Quality (720p)', 'resolution' => '720 x 720', 'width' => 720, 'height' => 720, 'url' => $imageUrl];
    }
    if ($realWidth > 480) {
        $qualities[] = ['label' => 'Standard Quality (480p)', 'resolution' => '480 x 480', 'width' => 480, 'height' => 480, 'url' => $imageUrl];
    }

    return [
        'pageName' => $pageName,
        'username' => $username,
        'canonicalUrl' => $canonicalUrl,
        'about' => $about,
        'profilePicture' => [
            'url' => $imageUrl,
            'sourceUrl' => $imageUrl,
            'width' => $realWidth,
            'height' => $realHeight,
            'aspectRatio' => '1:1 (Square)',
            'fileFormat' => $realFormat,
            'fileSizeApprox' => $realFileSize,
            'qualities' => $qualities,
        ],
        'fetchedAt' => gmdate('Y-m-d\TH:i:s\Z'),
        'source' => $source,
        'isSilhouette' => false,
        'isRealImageAvailable' => true,
        'isPersonalProfile' => $username === 'facebook_user' || (bool)preg_match('/^\d+$/', $username),
    ];
}

// ---------- Share URL resolution ----------

function attempt_resolve_share_url(string $shareUrl): array
{
    try {
        $mobileResult = fetch_mobile_opengraph_profile($shareUrl);
        if (!empty($mobileResult['success']) && !empty($mobileResult['imageUrl'])) {
            $pageResult = build_page_result_from_image_url([
                'imageUrl' => $mobileResult['imageUrl'],
                'pageName' => $mobileResult['pageName'] ?? 'Facebook Profile',
                'username' => $mobileResult['username'] ?? 'facebook_user',
                'canonicalUrl' => $mobileResult['canonicalUrl'] ?? $shareUrl,
                'about' => $mobileResult['description'] ?? null,
                'source' => 'public_web',
            ]);
            if ($pageResult !== null) {
                return ['success' => true, 'resolvedData' => $pageResult];
            }
        }
        if (!empty($mobileResult['isSilhouette'])) {
            return [
                'success' => false,
                'isPersonalProfile' => true,
                'isSilhouette' => true,
                'error' => 'This Facebook profile picture is protected by Facebook privacy settings and returns a generic silhouette avatar.',
            ];
        }

        $headRes = http_get($shareUrl, [
            'User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1',
            'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language: en-US,en;q=0.9',
        ], 6, false);
        $location = $headRes['headers']['location'] ?? null;
        if ($location !== null) {
            $destUrl = str_starts_with($location, 'http') ? $location : 'https://www.facebook.com' . $location;
            if (!str_contains($destUrl, '/share/')) {
                $parsed = parse_and_validate_facebook_url($destUrl);
                if (!empty($parsed['isValid']) && !empty($parsed['identifier'])) {
                    return ['success' => true, 'resolvedParse' => $parsed];
                }
            }
        }

        if (!empty($mobileResult['canonicalUrl']) && !str_contains($mobileResult['canonicalUrl'], '/share/')) {
            $parsed = parse_and_validate_facebook_url($mobileResult['canonicalUrl']);
            if (!empty($parsed['isValid']) && !empty($parsed['identifier'])) {
                return ['success' => true, 'resolvedParse' => $parsed];
            }
        }
    } catch (Throwable $e) {
        error_log('Share URL redirect resolution attempt failed: ' . $e->getMessage());
    }
    return [
        'success' => false,
        'error' => 'Facebook share URL could not be automatically expanded because Facebook restricted the link to an active app session. Please open the link in your Facebook app or browser, copy the canonical public Page URL (e.g. https://www.facebook.com/pagename or https://www.facebook.com/profile.php?id=...), and paste it here.',
    ];
}

// ---------- Config ----------

function system_config(): array
{
    return [
        'hasMetaToken' => false,
        'systemMode' => 'public_retrieval_engine',
        'profilePictureEngine' => 'Authorized Public Meta Graph API (Active, no credentials required)',
        'coverPhotoEngine' => 'Requires Meta Access Token with pages_read_engagement permission in .env',
        'supportedProtocols' => [
            'https://www.facebook.com/pagename',
            'https://www.facebook.com/profile.php?id=...',
            'https://m.facebook.com/...',
            'https://www.facebook.com/pages/...',
            'https://www.facebook.com/share/...',
        ],
        'maxResolution' => 'Full Source Resolution (Up to 1080x1080+ Profile, 1600x600+ Cover)',
    ];
}

// ---------- Fetch page ----------

function handle_fetch_page(?string $rawUrl): array
{
    try {
        if ($rawUrl === null || $rawUrl === '') {
            return ['status' => 400, 'body' => ['error' => 'URL is required.']];
        }
        $url = $rawUrl;
        $validation = parse_and_validate_facebook_url($url);

        if (!empty($validation['isShareUrl'])) {
            $shareOutcome = attempt_resolve_share_url($url);
            if (!empty($shareOutcome['success']) && !empty($shareOutcome['resolvedData'])) {
                return ['status' => 200, 'body' => $shareOutcome['resolvedData']];
            }
            if (!empty($shareOutcome['success']) && !empty($shareOutcome['resolvedParse']['identifier'])) {
                $validation = $shareOutcome['resolvedParse'];
            } else {
                return ['status' => 422, 'body' => [
                    'error' => 'Could Not Resolve Facebook Share Link',
                    'details' => $shareOutcome['error'] ?? 'Facebook share links (facebook.com/share/...) are dynamic app redirects that require an active Facebook user session. Please open the Page or profile on Facebook, copy its canonical link (e.g. facebook.com/pagename or facebook.com/profile.php?id=...), and paste it here.',
                    'isShareUrl' => true,
                    'isPersonalProfile' => $shareOutcome['isPersonalProfile'] ?? null,
                    'isSilhouette' => $shareOutcome['isSilhouette'] ?? null,
                ]];
            }
        }

        if (empty($validation['isValid']) || empty($validation['identifier'])) {
            return ['status' => 400, 'body' => [
                'error' => $validation['error'] ?? 'Invalid Facebook Page URL.',
                'isShareUrl' => $validation['isShareUrl'] ?? null,
            ]];
        }

        $identifier = $validation['identifier'];
        $canonicalUrl = $validation['normalizedUrl'] ?? ('https://www.facebook.com/' . $identifier);

        $results = http_get_multi([
            ['url' => 'https://graph.facebook.com/v19.0/oembed_page?url=' . urlencode($canonicalUrl), 'headers' => [], 'timeout' => 10],
            ['url' => 'https://graph.facebook.com/' . urlencode($identifier) . '/picture?width=1080&height=1080&redirect=false', 'headers' => [], 'timeout' => 10],
            ['url' => 'https://graph.facebook.com/' . urlencode($identifier) . '/picture?width=720&height=720&redirect=false', 'headers' => [], 'timeout' => 10],
            ['url' => 'https://graph.facebook.com/' . urlencode($identifier) . '/picture?width=480&height=480&redirect=false', 'headers' => [], 'timeout' => 10],
            ['url' => 'https://graph.facebook.com/' . urlencode($identifier) . '/picture?width=320&height=320&redirect=false', 'headers' => [], 'timeout' => 10],
        ]);
        $nameRes = http_get_json($results[0]['body']);
        $p1080Res = http_get_json($results[1]['body']);
        $p720Res = http_get_json($results[2]['body']);
        $p480Res = http_get_json($results[3]['body']);
        $p320Res = http_get_json($results[4]['body']);

        $picData = $p1080Res['data'] ?? null;
        $isSilhouetteDetected = $picData === null || empty($picData['url']) ||
            is_generic_silhouette($picData['url'], $picData['is_silhouette'] ?? null);

        if ($isSilhouetteDetected) {
            $mobileFallback = fetch_mobile_opengraph_profile($canonicalUrl);
            if (!empty($mobileFallback['success']) && !empty($mobileFallback['imageUrl'])) {
                $fallbackResult = build_page_result_from_image_url([
                    'imageUrl' => $mobileFallback['imageUrl'],
                    'pageName' => $mobileFallback['pageName'] ?? $identifier,
                    'username' => $identifier,
                    'canonicalUrl' => $canonicalUrl,
                    'about' => $mobileFallback['description'] ?? null,
                    'source' => 'public_web',
                ]);
                if ($fallbackResult !== null) {
                    return ['status' => 200, 'body' => $fallbackResult];
                }
            }
            return ['status' => 422, 'body' => [
                'error' => 'Personal Facebook Profile Picture Restricted',
                'details' => 'This URL points to a personal Facebook user profile. Meta strictly protects personal user profiles behind login authentication and returns a generic placeholder silhouette for unauthenticated requests. Profile picture downloads are supported for public Facebook Pages (e.g. facebook.com/NASA, facebook.com/Meta). Personal profiles require Facebook Login OAuth with the public_profile permission.',
                'isPersonalProfile' => true,
                'isSilhouette' => true,
                'identifier' => $identifier,
            ]];
        }

        $realWidth = $picData['width'] ?? 800;
        $realHeight = $picData['height'] ?? 800;
        $realFileSize = 'Unknown size';
        $realFormat = 'JPEG';

        try {
            $imgRes = http_get($picData['url'], ['User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)'], 7, true);
            if ($imgRes['status'] >= 200 && $imgRes['status'] < 300 && $imgRes['body'] !== null) {
                $bytes = $imgRes['body'];
                $lengthBytes = strlen($bytes);
                if (is_generic_silhouette($picData['url'], false, $lengthBytes)) {
                    return ['status' => 422, 'body' => [
                        'error' => 'Personal Facebook Profile Picture Restricted',
                        'details' => 'This URL returned a generic placeholder avatar. Facebook restricts personal user profiles. Please enter a public Facebook Page URL.',
                        'isPersonalProfile' => true,
                        'isSilhouette' => true,
                    ]];
                }
                if ($lengthBytes < 1024 * 1024) {
                    $realFileSize = number_format($lengthBytes / 1024, 1) . ' KB';
                } else {
                    $realFileSize = number_format($lengthBytes / (1024 * 1024), 2) . ' MB';
                }
                $dims = get_image_dimensions($bytes);
                if ($dims !== null) {
                    $realWidth = $dims['width'];
                    $realHeight = $dims['height'];
                    $realFormat = $dims['format'];
                }
            }
        } catch (Throwable $e) {
            error_log('Could not inspect image bytes directly: ' . $e->getMessage());
        }

        $pageName = $identifier;
        if (!empty($nameRes['html']) && preg_match('/<a[^>]+href=["\'][^"\']+["\'][^>]*>([^<]+)<\/a>/i', $nameRes['html'], $tm)) {
            $pageName = trim($tm[1]);
        }

        $qualities = [[
            'label' => 'Original Quality',
            'resolution' => $realWidth . ' x ' . $realHeight,
            'width' => $realWidth,
            'height' => $realHeight,
            'url' => $picData['url'],
            'isOriginal' => true,
        ]];
        foreach ([
            [$p720Res, 'HD Quality (720p)'],
            [$p480Res, 'Medium Quality (480p)'],
            [$p320Res, 'Standard Quality (320p)'],
        ] as [$pres, $label]) {
            $d = $pres['data'] ?? null;
            if ($d !== null && !empty($d['url']) && !is_generic_silhouette($d['url'], $d['is_silhouette'] ?? null)) {
                $qualities[] = [
                    'label' => $label,
                    'resolution' => $d['width'] . ' x ' . $d['height'],
                    'width' => $d['width'],
                    'height' => $d['height'],
                    'url' => $d['url'],
                ];
            }
        }

        $result = [
            'pageName' => $pageName,
            'username' => $identifier,
            'canonicalUrl' => $canonicalUrl,
            'verified' => false,
            'about' => null,
            'profilePicture' => [
                'url' => $picData['url'],
                'sourceUrl' => $picData['url'],
                'width' => $realWidth,
                'height' => $realHeight,
                'aspectRatio' => '1:1 (Square)',
                'fileFormat' => $realFormat,
                'fileSizeApprox' => $realFileSize,
                'qualities' => $qualities,
            ],
            'fetchedAt' => gmdate('Y-m-d\TH:i:s.v\Z'),
            'source' => 'public_graph',
            'isSilhouette' => false,
            'isRealImageAvailable' => true,
            'isPersonalProfile' => !empty($validation['isNumericId']),
        ];
        // Match the Node response: omit 'about' when empty.
        unset($result['about']);
        return ['status' => 200, 'body' => $result];
    } catch (Throwable $e) {
        error_log('Fetch page error: ' . $e->getMessage());
        return ['status' => 500, 'body' => [
            'error' => 'An unexpected server error occurred while retrieving Facebook Page data.',
            'details' => $e->getMessage(),
        ]];
    }
}

// ---------- Download ----------

function handle_download(string $rawUrl, string $baseFilename): void
{
    try {
        if ($rawUrl === '') {
            http_response_code(400);
            echo 'Image URL is required.';
            return;
        }
        if (is_generic_silhouette($rawUrl)) {
            http_response_code(400);
            echo 'Download blocked: Generic Facebook silhouette detected. Personal profile pictures are restricted by Facebook.';
            return;
        }
        $parsedUrl = parse_url($rawUrl);
        if ($parsedUrl === false || !isset($parsedUrl['host'])) {
            http_response_code(400);
            echo 'Invalid URL.';
            return;
        }
        $hostname = strtolower($parsedUrl['host']);
        $isAllowedHost = false;
        foreach (ALLOWED_CDN_DOMAINS as $d) {
            if ($hostname === $d || str_ends_with($hostname, '.' . $d)) {
                $isAllowedHost = true;
                break;
            }
        }
        if (!$isAllowedHost) {
            http_response_code(403);
            echo 'Forbidden: Download source domain is not permitted.';
            return;
        }

        $imageResponse = http_get($rawUrl, [
            'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        ], 12, true);
        if ($imageResponse['status'] < 200 || $imageResponse['status'] >= 300 || $imageResponse['body'] === null) {
            http_response_code(502);
            echo 'Failed to fetch image from CDN (' . $imageResponse['status'] . ')';
            return;
        }
        // Content-Type is not returned by http_get (follow mode); infer from bytes.
        $bytes = $imageResponse['body'];
        if (is_generic_silhouette($rawUrl, false, strlen($bytes))) {
            http_response_code(400);
            echo 'Download blocked: Generic Facebook silhouette detected.';
            return;
        }
        $dims = get_image_dimensions($bytes);
        $contentType = 'image/jpeg';
        if ($dims !== null && $dims['format'] === 'PNG') {
            $contentType = 'image/png';
        } elseif ($dims !== null && $dims['format'] === 'WEBP') {
            $contentType = 'image/webp';
        } elseif ($dims !== null && $dims['format'] === 'GIF') {
            $contentType = 'image/gif';
        }
        $extension = '.jpg';
        if (str_contains($contentType, 'png')) {
            $extension = '.png';
        } elseif (str_contains($contentType, 'webp')) {
            $extension = '.webp';
        }
        $cleanFilename = preg_replace('/\.[a-zA-Z0-9]+$/', '', $baseFilename);
        $cleanFilename = preg_replace('/[^a-zA-Z0-9_.-]/', '_', $cleanFilename);
        $finalFilename = $cleanFilename . $extension;

        header('Content-Type: ' . $contentType);
        header('Content-Disposition: attachment; filename="' . $finalFilename . '"');
        header('Content-Length: ' . strlen($bytes));
        header('Cache-Control: public, max-age=3600');
        echo $bytes;
    } catch (Throwable $e) {
        error_log('Download error: ' . $e->getMessage());
        http_response_code(500);
        echo 'Error downloading image: ' . $e->getMessage();
    }
}

function send_json(int $status, $body): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
}
