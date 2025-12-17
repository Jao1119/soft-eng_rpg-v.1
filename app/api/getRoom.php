<?php

header('Content-Type: application/json');
require_once "../core/Database.php";

try{
    $roomId = $_GET['rid'] ?? 0;  // default to 0 if not provided

    $db = new Database();
    $conn = $db->getConnection();

    // Prepare statement
    $stmt = $conn->prepare("SELECT * FROM `rooms` WHERE room_id = ?");
    $stmt->bind_param("i", $roomId);
    $stmt->execute();

    // Get result
    $result = $stmt->get_result();

    // Fetch one row as associative array
    $room = $result->fetch_assoc();

    // Return JSON
    echo json_encode($room);
    
} catch (Exception $e){

}

?>