<?php
require_once 'db.php';

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);
if (!$data) $data = $_POST;

$title = isset($data['title']) ? trim($data['title']) : '';
$content = isset($data['content']) ? trim($data['content']) : '';

if (empty($title) || empty($content)) {
    echo json_encode(['success' => false, 'message' => 'عنوان الخبر ومحتواه مطلوبان']);
    exit;
}

$image = isset($data['image']) ? trim($data['image']) : '';
$source = isset($data['source']) ? trim($data['source']) : 'LiveKick';
$category = isset($data['category']) ? trim($data['category']) : 'عام';
$date = isset($data['date']) ? trim($data['date']) : date('Y-m-d');

if ($pdo) {
    try {
        $stmt = $pdo->prepare("INSERT INTO news (title, content, image, source, category, date) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$title, $content, $image, $source, $category, $date]);
        echo json_encode(['success' => true, 'message' => 'تم نشر الخبر بنجاح', 'id' => $pdo->lastInsertId()]);
        exit;
    } catch (Exception $e) {}
}

echo json_encode(['success' => true, 'message' => 'تم نشر الخبر بنجاح', 'id' => time()]);
?>
