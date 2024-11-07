<?php

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Enable CORS (Cross-Origin Resource Sharing) to allow AJAX requests from different domains
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header('Content-Type: application/json');

$host = "localhost";
$dbname = "votingsys";
$username = "root";  // Use your MySQL username
$password = "Arasu@28";      // Use your MySQL password

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}

// Handle incoming JSON data
$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['user_id'], $data['photo'])) {
    $user_id = $data['user_id'];
    $photoData = $data['photo'];
    $photo = base64_decode(str_replace('data:image/png;base64,', '', $photoData));

    // Check if user has already voted
    $stmt = $pdo->prepare("SELECT has_voted FROM user_photo WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $user_id]);
    $user = $stmt->fetch();

    if ($user && $user['has_voted']) {
        echo json_encode(['hasVoted' => true, 'message' => 'User has already voted.']);
        exit;
    }

    // Save photo and set `has_voted` to true
    if (!$user) {
        $stmt = $pdo->prepare("INSERT INTO user_photo (user_id, photo, has_voted) VALUES (:user_id, :photo, 1)");
        $stmt->execute(['user_id' => $user_id, 'photo' => $photo]);
    } else {
        $stmt = $pdo->prepare("UPDATE user_photo SET photo = :photo, has_voted = 1 WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $user_id, 'photo' => $photo]);
    }

    echo json_encode(['hasVoted' => false, 'message' => 'Photo captured and user allowed to vote.']);
}
