<?php
header('Content-Type: application/json');

require_once "../core/SessionManager.php";
require_once "../core/Database.php";
 // adjust path to your Database class

// Ensure user is logged in
SessionManager::start();
$user = SessionManager::getUser();

if (!$user) {
    echo json_encode([
        "status" => "redirect",
        "url" => "../../pages/login.html"
    ]);
    exit;
}

$id_number = $user->id_number; // get the logged-in user's ID number

try {
    $db = new Database();
    $conn = $db->getConnection();

    // SQL to join reservations with slots, approval, and rooms for this logged-in user
    $sql = "
    SELECT 
    r.reservation_id,
    rm.name AS room_name,
    r.id_number,
    r.date_reserved,
    r.purpose,
    r.purpose_other,
    r.participants,
    r.name_adviser,
    a.approval_status,
    a.approval_date,
    a.remarks,
    rs.date AS slot_date,
    rs.time_slot_start,
    rs.time_slot_end
    FROM reservation r
    LEFT JOIN approval a ON r.reservation_id = a.reservation_id
    LEFT JOIN reservation_slot rs ON r.reservation_id = rs.reservation_id
    LEFT JOIN rooms rm ON r.room_id = rm.room_id
    WHERE r.id_number = ?
    ORDER BY r.date_reserved DESC, rs.date DESC, rs.time_slot_start ASC
    ";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param('s', $id_number);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    // Group slots by reservation_id
    $reservations = [];
    foreach ($result as $row) {
        $resId = $row['reservation_id'];

        $participantsJson = json_decode($row['participants'], true);
        $participantsString = implode(', ', $participantsJson);

        if (!isset($reservations[$resId])) {
            $reservations[$resId] = [
                "reservation_id" => $row['reservation_id'],
                "room_name" => $row['room_name'] ?? "Unknown Lab",
                "id_number" => $row['id_number'],
                "date_reserved" => $row['date_reserved'],
                "purpose" => $row['purpose'],
                "purpose_other" => $row['purpose_other'],
                "participants" => $participantsString,
                "name_adviser" => $row['name_adviser'],
                "approval_status" => $row['approval_status'] ?? "Pending",
                "approval_date" => $row['approval_date'],
                "remarks" => $row['remarks'] ?? "N/A",
                "slots" => []
            ];
        }

        if ($row['slot_date']) {
            $reservations[$resId]['slots'][] = [
                "date" => $row['slot_date'],
                "time_slot_start" => $row['time_slot_start'],
                "time_slot_end" => $row['time_slot_end']
            ];
        }
    }

    // Convert associative array to indexed array
    $reservations = array_values($reservations);

    echo json_encode($reservations, JSON_PRETTY_PRINT);

} catch (PDOException $e) {
    echo json_encode([
        "error" => $e->getMessage()
    ]);
}

?>