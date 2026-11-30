<?php
require_once __DIR__ . '/lib.php';
try {
    $raw = file_get_contents('php://input');
    $data = $raw !== false && $raw !== '' ? json_decode($raw, true) : null;
    $url = is_array($data) ? ($data['url'] ?? null) : null;
    $result = handle_fetch_page(is_string($url) ? $url : null);
    send_json($result['status'], $result['body']);
} catch (Throwable $e) {
    send_json(500, ['error' => 'An unexpected server error occurred while retrieving Facebook Page data.', 'details' => $e->getMessage()]);
}
