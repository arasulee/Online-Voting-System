<?php
require 'config.php';

// Enable error reporting to troubleshoot
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Set content type to JSON
header('Content-Type: application/json');

if (isset($_SESSION["id"])) {
    $userId = $_SESSION["id"];
    
    // Check connection
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }

    // Prepare and execute SQL statement
    $sql = "SELECT * FROM tb_user WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $userId);
    $stmt->execute();

    // Fetch result
    $result = $stmt->get_result();
    if ($result->num_rows > 0) {
        // Fetch associative array of the row
        $data = $result->fetch_assoc();
        echo json_encode($data); // Output data as JSON
    } else {
        echo json_encode(["error" => "No records found."]);
    }

    // Close connections
    $stmt->close();
    $conn->close();
} else {
    echo json_encode("User ID not set in session.");
}