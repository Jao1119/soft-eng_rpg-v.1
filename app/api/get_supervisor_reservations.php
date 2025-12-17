<?php
header('Content-Type: application/json');

$host = 'localhost';
$user = 'root';
$pass = '';
$db   = 'labhive';

$room_id = isset($_GET['room_id']) ? (int)$_GET['room_id'] : 0;
$year    = isset($_GET['year']) ? (int)$_GET['year'] : (int)date('Y');
$month   = isset($_GET['month']) ? (int)$_GET['month'] : (int)date('m');

if ($room_id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid room_id']);
    exit;
}

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'DB connection failed']);
    exit;
}

$conn->set_charset('utf8mb4');

/*
   Pull reservations + slots for a room in a month.

   Tables:
     reservation (reservation_id, room_id, id_number, date_reserved, purpose, purpose_other, participants, name_adviser)
     reservation_slot (reservation_id, date, time_slot_start, time_slot_end)
     users (id_number, fname, lname)
     rooms (room_id, name)
     approval (reservation_id, approval_status)
*/

$sql = "
SELECT
    rs.reservation_id,
    rs.date AS slot_date,
    DATE_FORMAT(rs.time_slot_start, '%H:%i') AS time_slot_start,
    DATE_FORMAT(rs.time_slot_end, '%H:%i') AS time_slot_end,
    r.id_number,
    CONCAT(u.fname, ' ', u.lname) AS student_name,
    r.purpose,
    r.purpose_other,
    r.participants,
    r.name_adviser,
    rm.name AS room_name,
    COALESCE(a.approval_status, 'Pending') AS approval_status
FROM reservation_slot rs
JOIN reservation r ON rs.reservation_id = r.reservation_id
LEFT JOIN users u ON r.id_number = u.id_number
LEFT JOIN rooms rm ON r.room_id = rm.room_id
LEFT JOIN approval a ON r.reservation_id = a.reservation_id
WHERE r.room_id = ?
  AND YEAR(rs.date) = ?
  AND MONTH(rs.date) = ?
ORDER BY rs.date, rs.time_slot_start, r.reservation_id
";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare failed: '.$conn->error]);
    exit;
}

$stmt->bind_param('iii', $room_id, $year, $month);
$stmt->execute();
$result = $stmt->get_result();

$reservations = [];
while ($row = $result->fetch_assoc()) {
    $reservations[] = [
        'reservation_id'   => (int)$row['reservation_id'],
        'date'             => $row['slot_date'],
        'time_slot_start'  => $row['time_slot_start'],
        'time_slot_end'    => $row['time_slot_end'],
        'id_number'        => $row['id_number'],
        'student_name'     => $row['student_name'],
        'purpose'          => $row['purpose'],
        'purpose_other'    => $row['purpose_other'],
        'participants'     => $row['participants'],
        'name_adviser'     => $row['name_adviser'],
        'room_name'        => $row['room_name'],
        'approval_status'  => $row['approval_status'],
    ];
}

echo json_encode([
    'success' => true,
    'reservations' => $reservations
]);

$stmt->close();
$conn->close();
