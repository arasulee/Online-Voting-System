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
$password = "789456123";      // Use your MySQL password

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}

// Handle vote submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $candidateName = $data['candidateName'];

    try {
        // Update vote count for the selected candidate
        $stmt = $pdo->prepare("UPDATE vote_count SET votes = votes + 1 WHERE name = :name");
        $stmt->execute(['name' => $candidateName]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(['success' => true, 'message' => "Vote counted for $candidateName"]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Candidate not found']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error updating vote count', 'error' => $e->getMessage()]);
    }
}

// Handle request to get vote counts
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $stmt = $pdo->query("SELECT name, votes FROM vote_count");
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($results);
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error fetching results', 'error' => $e->getMessage()]);
    }
}


// Handle vote submission
if (isset($data['user_id'], $data['candidate'])) {
    $user_id = $data['user_id'];
    $candidate = $data['candidate'];

    // Check again if user has already voted
    $stmt = $pdo->prepare("SELECT has_voted FROM user_photo WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $user_id]);
    $user = $stmt->fetch();

    if ($user && $user['has_voted']) {
        echo json_encode(['message' => 'You have already voted.']);
    } else {
        // Here you would update candidate vote count in another table
        echo json_encode(['message' => 'Vote counted successfully.']);
    }
}
?>
