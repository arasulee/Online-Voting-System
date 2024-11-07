<?php
require 'config.php';

// Enable error reporting to troubleshoot
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Set content type to JSON
header('Content-Type: application/json');

// Check the database connection
if ($conn->connect_error) {
    echo json_encode(['status' => 'error', 'message' => "Database connection failed: " . $conn->connect_error]);
    exit();
}

// Fetch form data
$name = $_POST['name'] ?? '';
$phone = $_POST['phone'] ?? '';
$aadhar_number = $_POST['aadhar_number'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? ''; // Password entered by the user
$dob = $_POST['dob'] ?? '';

// Prepare SQL statement to find the user
$sql = "SELECT * FROM tb_user WHERE email = ? AND aadhar_number = ?";
$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(['status' => 'error', 'message' => "Failed to prepare statement: " . $conn->error]);
    exit();
}

// Bind parameters and execute the statement
$stmt->bind_param("ss", $email, $aadhar_number);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

// Verify if the user exists and password matches
if ($row) {
    // Verify the password using password_verify()
    if (password_verify($password, $row['password'])) {
        // Start session and set session variable
        $_SESSION["id"] = $row["id"];
        echo json_encode(['status' => 'success', 'message' => 'Login successful!', 'name' => $row['name'], 'id' => $row['id']]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Invalid password']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'User not found or details incorrect']);
}

// Close connections
$stmt->close();
$conn->close();
?>