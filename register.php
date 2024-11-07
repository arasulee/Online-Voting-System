<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);
header("Content-Type: application/json");

require("config.php");

// Check connection
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit();
}

// Check for POST request
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Get JSON input
    $input = json_decode(file_get_contents("php://input"), true);

    // Sanitize inputs
    $name = htmlspecialchars($input['name']);
    $phone = htmlspecialchars($input['phone']);
    $aadhar_number = htmlspecialchars($input['aadhar_number']);
    $email = htmlspecialchars($input['email']);
    $gender = htmlspecialchars($input['sex']);
    $dob = htmlspecialchars($input['dob']);

    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(["success" => false, "message" => "Invalid email format"]);
        exit();
    }

    // Hash password
    $password = password_hash($input['password'], PASSWORD_BCRYPT);

    // Check if email or Aadhar number already exists
    $sql = "SELECT * FROM tb_user WHERE email = ? OR aadhar_number = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ss", $email, $aadhar_number);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "Email or Aadhar number already exists"]);
    } else {
        // Insert new user into the database
        $sql = "INSERT INTO tb_user (name, phone, aadhar_number, email, password, sex, dob) VALUES (?, ?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("sssssss", $name, $phone, $aadhar_number, $email, $password, $gender, $dob);

        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Registration successful"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error: " . $stmt->error]);
        }
    }

    // Close connections
    $stmt->close();
    $conn->close();
} else {
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
}

