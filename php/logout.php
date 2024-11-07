<?php
session_start();

// Destroy the session to log the user out
session_unset();
session_destroy();

// Optionally, set a message to confirm logout
header("Content-Type: application/json");
echo json_encode(['status' => 'success', 'message' => 'Logged out successfully.']);
exit();
