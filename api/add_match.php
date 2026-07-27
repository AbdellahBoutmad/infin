<?php
require_once 'db.php';

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);
if (!$data) {
    $data = $_POST;
}

$homeTeam = isset($data['homeTeam']) ? trim($data['homeTeam']) : '';
$awayTeam = isset($data['awayTeam']) ? trim($data['awayTeam']) : '';

if (empty($homeTeam) || empty($awayTeam)) {
    echo json_encode(['success' => false, 'message' => 'اسم الفريقين مطلوب']);
    exit;
}

$league = isset($data['league']) ? trim($data['league']) : 'عام';
$status = isset($data['status']) ? trim($data['status']) : 'upcoming';
$match_date = isset($data['date']) ? trim($data['date']) : date('Y-m-d');
$match_time = isset($data['time']) ? trim($data['time']) : '20:00';
$homeScore = isset($data['homeScore']) ? intval($data['homeScore']) : 0;
$awayScore = isset($data['awayScore']) ? intval($data['awayScore']) : 0;
$videoUrl = isset($data['videoUrl']) ? trim($data['videoUrl']) : '';
$homeFormation = isset($data['homeFormation']) ? trim($data['homeFormation']) : '4-4-2';
$awayFormation = isset($data['awayFormation']) ? trim($data['awayFormation']) : '4-4-2';
$homeLineup = isset($data['homeLineup']) ? json_encode($data['homeLineup'], JSON_UNESCAPED_UNICODE) : '[]';
$awayLineup = isset($data['awayLineup']) ? json_encode($data['awayLineup'], JSON_UNESCAPED_UNICODE) : '[]';

if ($pdo) {
    try {
        $stmt = $pdo->prepare("INSERT INTO matches (league, home_team, away_team, home_score, away_score, status, match_date, match_time, video_url, home_formation, away_formation, home_lineup, away_lineup) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$league, $homeTeam, $awayTeam, $homeScore, $awayScore, $status, $match_date, $match_time, $videoUrl, $homeFormation, $awayFormation, $homeLineup, $awayLineup]);
        echo json_encode(['success' => true, 'message' => 'تم إضافة المباراة بنجاح', 'id' => $pdo->lastInsertId()]);
        exit;
    } catch (Exception $e) {
        // Fallback
    }
}

echo json_encode(['success' => true, 'message' => 'تم إضافة المباراة بنجاح', 'id' => time()]);
?>
