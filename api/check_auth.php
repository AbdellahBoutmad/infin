<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
    echo json_encode([
        'success' => true,
        'logged_in' => true,
        'username' => isset($_SESSION['admin_username']) ? $_SESSION['admin_username'] : 'admin'
    ]);
} else {
    echo json_encode([
        'success' => true,
        'logged_in' => false
    ]);
}
?>
