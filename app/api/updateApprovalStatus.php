<?php

header('Content-Type: application/json');
require_once "../core/Database.php";

function updateReservationApproval($reservation_id, $status, $remarks = "") {
    try {
        $db = new Database();
        $conn = $db->getConnection();

        $sql = "UPDATE `approval` 
                SET `approval_status` = ?, 
                    `approval_date` = ?, 
                    `remarks` = ? 
                WHERE `reservation_id` = ?";

        $stmt = $conn->prepare($sql);
        if (!$stmt) throw new Exception("Prepare failed: " . $conn->error);

        $approval_date = date("Y-m-d");
        $stmt->bind_param("sssi", $status, $approval_date, $remarks, $reservation_id);

        if ($stmt->execute()) {
            return ["success" => true, "message" => "Reservation updated"];
        } else {
            return ["success" => false, "message" => $stmt->error];
        }

    } catch (Exception $e) {
        return ["success" => false, "message" => $e->getMessage()];
    }
}

// Get JSON input from JS
$input = json_decode(file_get_contents("php://input"), true);

$reservation_id = $input['reservation_id'] ?? null;
$status = $input['status'] ?? null;
$remarks = $input['remarks'] ?? "";

if (!$reservation_id || !$status) {
    echo json_encode(["success" => false, "message" => "Missing required fields"]);
    exit;
}

$response = updateReservationApproval($reservation_id, $status, $remarks);
echo json_encode($response);