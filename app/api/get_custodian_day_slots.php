<?php
header('Content-Type: application/json');

$host = 'localhost';
$user = 'root';
$pass = '';
$db   = 'labhive';

$room_id = isset($_GET['room_id']) ? (int)$_GET['room_id'] : 0;
$date    = isset($_GET['date']) ? $_GET['date'] : '';

if ($room_id <= 0 || !$date) {
    echo json_encode(['success' => false, 'message' => 'Missing room_id or date']);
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
  For a given room + date, get all slots that are used.

  reservation_slot (reservation_id, date, time_slot_start, time_slot_end)
  reservation (reservation_id, room_id)
*/

$sql = "
SELECT 
    rs.time_slot_start,
    rs.time_slot_end,
    COUNT(DISTINCT rs.reservation_id) AS reservations_count
FROM reservation_slot rs
JOIN reservation r ON rs.reservation_id = r.reservation_id
WHERE r.room_id = ?
  AND rs.date = ?
GROUP BY rs.time_slot_start, rs.time_slot_end
";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare failed: '.$conn->error]);
    exit;
}

$stmt->bind_param('is', $room_id, $date);
$stmt->execute();
$result = $stmt->get_result();

$slots = [];
while ($row = $result->fetch_assoc()) {
    $slots[] = [
        'time_slot_start' => substr($row['time_slot_start'], 0, 5), // HH:MM
        'time_slot_end'   => substr($row['time_slot_end'], 0, 5),
        'count'           => (int)$row['reservations_count'],
    ];
}

echo json_encode([
    'success' => true,
    'slots'   => $slots
]);

$stmt->close();
$conn->close();
