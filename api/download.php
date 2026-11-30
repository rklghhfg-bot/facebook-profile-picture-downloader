<?php
require_once __DIR__ . '/lib.php';
$rawUrl = $_GET['url'] ?? '';
$filename = $_GET['filename'] ?? 'facebook-image';
handle_download(is_string($rawUrl) ? $rawUrl : '', is_string($filename) ? $filename : 'facebook-image');
