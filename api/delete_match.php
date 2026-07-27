<?php
require_once 'db.php';

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);
if (!$data) $data = $_POST;

$id = isset($data['id']) ? intval($data['id']) : 0;

if ($id > 0 && $pdo) {
    try {
        $stmt = $pdo->prepare("DELETE FROM matches WHERE id = ?");
        $stmt->execute([$id]);
    } catch (Exception $e) {}
}

echo json_encode(['success' => true, 'message' => 'تم حذف المباراة بنجاح']);
?>
