<?php
require_once 'db.php';

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);
if (!$data) $data = $_POST;

$date = isset($data['date']) ? trim($data['date']) : '';

if ($date && $pdo) {
    try {
        $stmt = $pdo->prepare("DELETE FROM matches WHERE match_date = ?");
        $stmt->execute([$date]);
    } catch (Exception $e) {}
}

echo json_encode(['success' => true, 'message' => 'تم حذف جميع مباريات هذا اليوم بنجاح']);
?>
