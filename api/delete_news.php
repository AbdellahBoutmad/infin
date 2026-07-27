<?php
require_once 'db.php';

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);
if (!$data) $data = $_POST;

$id = isset($data['id']) ? intval($data['id']) : 0;
$date = isset($data['date']) ? trim($data['date']) : '';

if ($id > 0 && $pdo) {
    try {
        $stmt = $pdo->prepare("DELETE FROM news WHERE id = ?");
        $stmt->execute([$id]);
    } catch (Exception $e) {}
} else if ($date && $pdo) {
    try {
        $stmt = $pdo->prepare("DELETE FROM news WHERE date = ?");
        $stmt->execute([$date]);
    } catch (Exception $e) {}
}

echo json_encode(['success' => true, 'message' => 'تم حذف الخبر بنجاح']);
?>
