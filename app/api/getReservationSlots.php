<?php

header('Content-Type: application/json');

require_once "../core/Database.php";

$db = new Database();
    $conn = $db->getConnection();

$roomId = $_GET['rid'];

// Get room info including max_capacity
$sqlRoom = "SELECT max_capacity FROM rooms WHERE room_id = ?";
$stmtRoom = $conn->prepare($sqlRoom);
$stmtRoom->bind_param("i", $roomId);
$stmtRoom->execute();
$room = $stmtRoom->get_result()->fetch_assoc();
$maxCapacity = (int)$room['max_capacity'];

// Fetch approved reservation slots
$sqlSlots = "
    SELECT 
        rs.date AS slot_date,
        rs.time_slot_start,
        rs.time_slot_end,
        r.participants
    FROM reservation r
    JOIN reservation_slot rs ON r.reservation_id = rs.reservation_id
    JOIN approval a ON r.reservation_id = a.reservation_id
    WHERE r.room_id = ?
      AND a.approval_status = 'Approved'
    ORDER BY rs.date, rs.time_slot_start
";

$stmt = $conn->prepare($sqlSlots);
$stmt->bind_param("i", $roomId);
$stmt->execute();
$result = $stmt->get_result();

$reservedData = [];

// Group by date + time slot
while ($row = $result->fetch_assoc()) {
    $key = $row['slot_date'].'_'.$row['time_slot_start'].'_'.$row['time_slot_end'];

    if (!isset($reservedData[$key])) {
        $reservedData[$key] = [
            'slot_date' => $row['slot_date'],
            'time_slot_start' => $row['time_slot_start'],
            'time_slot_end' => $row['time_slot_end'],
            'count' => 0
        ];
    }

    if ($roomId == 1) {
        // Room 1: count participants from JSON
        $participants = json_decode($row['participants'], true);
        $reservedData[$key]['count'] += count($participants);
    } else {
        // Rooms 2-4: count reservations
        $reservedData[$key]['count'] += 1;
    }

    // Determine status
    $reservedData[$key]['status'] = ($reservedData[$key]['count'] >= $maxCapacity) ? 'max_capacity' : 'available';
}

// Convert to indexed array for JSON output
$data = array_values($reservedData);

echo json_encode($data);

?>