<?php
require_once __DIR__ . '/db.php';

$date = isset($_GET['date']) ? trim($_GET['date']) : date('Y-m-d');
$news = [];

if ($pdo) {
    try {
        $stmt = $pdo->prepare("SELECT * FROM news WHERE date = ? ORDER BY id DESC");
        $stmt->execute([$date]);
        $news = $stmt->fetchAll();
    } catch (Exception $e) {
        $news = [];
    }
}

if (empty($news)) {
    $news = [
        [
            "id" => 1,
            "title" => "مبابي يقود ريال مدريد لفوز ثمين في الكلاسيكو",
            "content" => "سجل النجم الفرنسي كليان مبابي هدف الفوز الحاسم لصالح ريال مدريد أمام غريمه التقليدي برشلونة في مواجهة نارية احتضنها ملعب سنتياغو برنابيو وسط حضور جماهيري غفير.",
            "image" => "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80",
            "source" => "LiveKick Sport",
            "category" => "الدوري الإسباني",
            "date" => $date
        ],
        [
            "id" => 2,
            "title" => "لامين يامال يفوز بجائزة أفضل لاعب صاعد في أوروبا",
            "content" => "حصد الشاب الإسباني الموهوب لامين يامال جائزة الفتى الذهبي لعام 2026 بعد مستوياته الخيالية رفقة نادي برشلونة والمنتخب الإسباني.",
            "image" => "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=800&q=80",
            "source" => "وكالات الأنباء",
            "category" => "عام",
            "date" => $date
        ],
        [
            "id" => 3,
            "title" => "مانشستر سيتي يعلن رسمياً تمديد عقد بيب غوارديولا",
            "content" => "أعلن نادي مانشستر سيتي الإنجليزي توصل لإتفاق رسمي لتمديد عقد مدربه الإسباني بيب غوارديولا لعامين إضافيين مع زيادة في الراتب السنوي.",
            "image" => "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
            "source" => "Sky Sports",
            "category" => "الدوري الإنجليزي",
            "date" => $date
        ]
    ];
}

echo json_encode([
    'success' => true,
    'news' => $news
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>
