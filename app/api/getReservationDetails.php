<?php
header('Content-Type: application/json');
require_once "../core/Database.php";

try {
    $db = new Database();
    $conn = $db->getConnection();
    
    // Get reservation_id from GET parameter
    $reservation_id = $_GET['reservation_id'] ?? null;
    
    if (!$reservation_id) {
        echo json_encode([
            'success' => false,
            'message' => 'Reservation ID is required'
        ]);
        exit;
    }
    
    // Query get detailed reservation info
    $sql = "SELECT 
                r.reservation_id,
                r.id_number,
                r.room_id,
                r.date_reserved,
                r.purpose,
                r.purpose_other,
                r.participants,
                r.name_adviser,
                rm.name AS room_name,
                u.email,
                u.fname,
                u.lname,
                a.approval_status,
                a.remarks
            FROM reservation r
            LEFT JOIN rooms rm ON r.room_id = rm.room_id
            LEFT JOIN users u ON r.id_number = u.id_number
            LEFT JOIN approval a ON r.reservation_id = a.reservation_id
            WHERE r.reservation_id = ?";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $reservation_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Reservation not found'
        ]);
        exit;
    }
    
    $reservation = $result->fetch_assoc();
    
    // Get time slots for reservation
    $slotSql = "SELECT date, time_slot_start, time_slot_end 
                FROM reservation_slot 
                WHERE reservation_id = ? 
                ORDER BY date, time_slot_start";
    
    $slotStmt = $conn->prepare($slotSql);
    $slotStmt->bind_param("i", $reservation_id);
    $slotStmt->execute();
    $slotResult = $slotStmt->get_result();
    
    $slots = [];
    while ($row = $slotResult->fetch_assoc()) {
        $slots[] = [
            'date' => $row['date'],
            'time_slot_start' => $row['time_slot_start'],
            'time_slot_end' => $row['time_slot_end']
        ];
    }
    
    $participants = json_decode($reservation['participants'], true) ?? [];
    
    // Format slots for display
    $formattedSlots = [];
    foreach ($slots as $slot) {
        $date = date("d F Y", strtotime($slot['date']));
        $startTime = date("H:i", strtotime($slot['time_slot_start']));
        $endTime = date("H:i", strtotime($slot['time_slot_end']));
        $formattedSlots[] = "$date, $startTime-$endTime";
    }
    
    // Prepare response
    $response = [
        'success' => true,
        'data' => [
            'reservation_id' => $reservation['reservation_id'],
            'room_name' => $reservation['room_name'],
            'id_number' => $reservation['id_number'],
            'email' => $reservation['email'],
            'fname' => $reservation['fname'],
            'lname' => $reservation['lname'],
            'purpose' => $reservation['purpose'],
            'purpose_other' => $reservation['purpose_other'],
            'participants' => $participants,
            'name_adviser' => $reservation['name_adviser'],
            'approval_status' => $reservation['approval_status'],
            'slots' => $slots,
            'formatted_slots' => $formattedSlots
        ]
    ];
    
    echo json_encode($response);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>