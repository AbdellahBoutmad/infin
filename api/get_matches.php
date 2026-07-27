<?php
require_once __DIR__ . '/db.php';

$date = isset($_GET['date']) ? trim($_GET['date']) : date('Y-m-d');
$league = isset($_GET['league']) ? trim($_GET['league']) : '';

$matches = [];

if ($pdo) {
    try {
        if (!empty($league)) {
            $stmt = $pdo->prepare("SELECT * FROM matches WHERE match_date = ? AND league LIKE ? ORDER BY match_time ASC");
            $stmt->execute([$date, "%$league%"]);
        } else {
            $stmt = $pdo->prepare("SELECT * FROM matches WHERE match_date = ? ORDER BY match_time ASC");
            $stmt->execute([$date]);
        }
        $matches = $stmt->fetchAll();
    } catch (Exception $e) {
        $matches = [];
    }
}

// Fallback sample data if DB empty or not connected
if (empty($matches)) {
    $sampleMatches = [
        [
            "id" => 101,
            "league" => "UEFA Champions League",
            "home_team" => "Real Madrid",
            "away_team" => "FC Barcelona",
            "home_score" => 2,
            "away_score" => 1,
            "status" => "live",
            "match_date" => $date,
            "match_time" => "21:00",
            "video_url" => "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "home_formation" => "4-3-3",
            "away_formation" => "4-3-3",
            "home_lineup" => [["1", "Courtois"], ["2", "Carvajal"], ["3", "E. Militão"], ["22", "Rüdiger"], ["23", "F. Mendy"], ["8", "Valverde"], ["14", "Tchouaméni"], ["5", "Bellingham"], ["11", "Rodrygo"], ["9", "Mbappé"], ["7", "Vinícius Jr"]],
            "away_lineup" => [["1", "Ter Stegen"], ["23", "Koundé"], ["2", "Pau Cubarsí"], ["5", "I. Martínez"], ["3", "Balde"], ["8", "Pedri"], ["17", "Casadó"], ["20", "Olmo"], ["19", "Lamine Yamal"], ["9", "Lewandowski"], ["11", "Raphinha"]]
        ],
        [
            "id" => 102,
            "league" => "Premier League",
            "home_team" => "Manchester City",
            "away_team" => "Arsenal",
            "home_score" => 1,
            "away_score" => 1,
            "status" => "finished",
            "match_date" => $date,
            "match_time" => "17:30",
            "video_url" => "",
            "home_formation" => "4-2-3-1",
            "away_formation" => "4-3-3",
            "home_lineup" => [["31", "Ederson"], ["2", "Walker"], ["3", "Rúben Dias"], ["25", "Akanji"], ["24", "Gvardiol"], ["16", "Rodri"], ["8", "Kovačić"], ["20", "Bernardo Silva"], ["17", "De Bruyne"], ["47", "Foden"], ["9", "Haaland"]],
            "away_lineup" => [["22", "Raya"], ["4", "White"], ["2", "Saliba"], ["6", "Gabriel"], ["12", "Timber"], ["5", "Partey"], ["41", "Rice"], ["8", "Ødegaard"], ["7", "Saka"], ["29", "Havertz"], ["11", "Martinelli"]]
        ],
        [
            "id" => 103,
            "league" => "La Liga",
            "home_team" => "Atletico Madrid",
            "away_team" => "Sevilla",
            "home_score" => 0,
            "away_score" => 0,
            "status" => "upcoming",
            "match_date" => $date,
            "match_time" => "19:00",
            "video_url" => "",
            "home_formation" => "3-5-2",
            "away_formation" => "4-2-3-1",
            "home_lineup" => [["13", "Oblak"], ["2", "Giménez"], ["20", "Witsel"], ["22", "Hermoso"], ["16", "Molina"], ["5", "De Paul"], ["6", "Koke"], ["8", "Barrios"], ["12", "Lino"], ["7", "Griezmann"], ["19", "Julián Álvarez"]],
            "away_lineup" => [["1", "Nyland"], ["16", "Navas"], ["22", "Bidé"], ["4", "Ramos"], ["3", "Pedrosa"], ["18", "Sow"], ["6", "Gudelj"], ["5", "Ocampos"], ["10", "Rakitić"], ["21", "Oliver"], ["15", "En-Nesyri"]]
        ]
    ];

    if (!empty($league)) {
        $matches = array_values(array_filter($sampleMatches, function($m) use ($league) {
            return stripos($m['league'], $league) !== false;
        }));
    } else {
        $matches = $sampleMatches;
    }
}

echo json_encode([
    'success' => true,
    'date' => $date,
    'count' => count($matches),
    'matches' => $matches
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>
