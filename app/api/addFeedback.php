<?php
header("Content-Type: application/json");
require_once "../core/Database.php";
require_once "../core/SessionManager.php";

// Start session and validate user
SessionManager::start();
$user = SessionManager::getUser();

// Check if user is logged in and is a student
if (!$user || $user->role !== 'student') {
    echo json_encode([
        "status" => "error",
        "message" => "Unauthorized access. Please login as a student."
    ]);
    exit;
}

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (!isset($data['reservation_id']) || !isset($data['rating']) || !isset($data['feedback_text'])) {
    echo json_encode([
        "status" => "error",
        "message" => "Missing required fields: reservation_id, rating, or feedback_text"
    ]);
    exit;
}

$reservation_id = intval($data['reservation_id']);
$rating = intval($data['rating']);
$feedback_text = trim($data['feedback_text']);
$feedback_title = isset($data['feedback_title']) ? trim($data['feedback_title']) : "Feedback";

// Validate rating range
if ($rating < 1 || $rating > 5) {
    echo json_encode([
        "status" => "error",
        "message" => "Rating must be between 1 and 5"
    ]);
    exit;
}

// Validate feedback text length
if (strlen($feedback_text) < 10) {
    echo json_encode([
        "status" => "error",
        "message" => "Feedback text must be at least 10 characters"
    ]);
    exit;
}

try {
    $db = new Database();
    $conn = $db->getConnection();

    // 1. Check if reservation exists and belongs to current user
    $checkSql = "SELECT r.reservation_id, r.room_id, r.id_number 
                 FROM reservation r
                 INNER JOIN approval a ON r.reservation_id = a.reservation_id
                 WHERE r.reservation_id = ? 
                 AND r.id_number = ?
                 AND a.approval_status = 'Approved'";
    
    $checkStmt = $conn->prepare($checkSql);
    $checkStmt->bind_param("is", $reservation_id, $user->id_number);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();
    
    if ($checkResult->num_rows === 0) {
        echo json_encode([
            "status" => "error",
            "message" => "Reservation not found or not approved, or you don't have permission to give feedback for this reservation"
        ]);
        exit;
    }
    
    $reservation = $checkResult->fetch_assoc();
    $room_id = $reservation['room_id'];
    
    // 2. Check if feedback already exists for this reservation
    $feedbackCheckSql = "SELECT feedback_id FROM feedback WHERE reservation_id = ?";
    $feedbackCheckStmt = $conn->prepare($feedbackCheckSql);
    $feedbackCheckStmt->bind_param("i", $reservation_id);
    $feedbackCheckStmt->execute();
    $feedbackCheckResult = $feedbackCheckStmt->get_result();
    
    if ($feedbackCheckResult->num_rows > 0) {
        echo json_encode([
            "status" => "error",
            "message" => "Feedback already submitted for this reservation"
        ]);
        exit;
    }
    
    // 3. Insert feedback
    $insertSql = "INSERT INTO feedback (reservation_id, room_id, id_number, feedback_title, feedback_text, rating, feedback_date) 
                  VALUES (?, ?, ?, ?, ?, ?, CURDATE())";
    
    $insertStmt = $conn->prepare($insertSql);
    $insertStmt->bind_param("iisssi", $reservation_id, $room_id, $user->id_number, $feedback_title, $feedback_text, $rating);
    
    if ($insertStmt->execute()) {
        echo json_encode([
            "status" => "success",
            "message" => "Thank you for your feedback! Your rating and comments have been recorded.",
            "feedback_id" => $conn->insert_id
        ]);
    } else {
        echo json_encode([
            "status" => "error",
            "message" => "Failed to submit feedback. Please try again."
        ]);
    }
    
    $insertStmt->close();
    $checkStmt->close();
    $feedbackCheckStmt->close();
    
} catch (Exception $e) {
    error_log("Feedback submission error: " . $e->getMessage());
    echo json_encode([
        "status" => "error",
        "message" => "An internal server error occurred. Please try again later."
    ]);
}
?>