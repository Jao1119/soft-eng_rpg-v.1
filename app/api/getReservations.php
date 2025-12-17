<?php

header('Content-Type: application/json');

require_once "../core/Database.php";

try {
    $db = new Database();
    $conn = $db->getConnection();

    // Query reservations with slots and rooms
    $sql = "SELECT r.id_number,
    r.reservation_id,
    r.room_id,
    r.purpose,
    r.name_adviser,
    rm.name AS room_name,
    rs.date AS slot_date,
    rs.time_slot_start,
    rs.time_slot_end,
    ap.approval_status
FROM reservation r
LEFT JOIN reservation_slot rs ON r.reservation_id = rs.reservation_id
LEFT JOIN rooms rm ON r.room_id = rm.room_id
LEFT JOIN approval ap ON ap.reservation_id = rs.reservation_id
WHERE ap.approval_status = 'Pending'
ORDER BY rs.date, rs.time_slot_start";

    $result = $conn->query($sql);

    $roomKeys = [
        1 => 'open-lab',
        2 => 'fusion-lab',
        3 => 'photo-lab',
        4 => 'sound-lab'
    ];

    $labs = [
        'open-lab' => [],
        'sound-lab' => [],
        'fusion-lab' => [],
        'photo-lab' => []
    ];

    while ($row = $result->fetch_assoc()) {
        if (!$row['slot_date']) continue;
    
        $roomKey = $roomKeys[$row['room_id']] ?? strtolower(str_replace(' ', '-', $row['room_name']));
    
        // Format date and time
        $dateFormatted = date("d F Y", strtotime($row['slot_date']));
        $timeRange = date("H:i", strtotime($row['time_slot_start'])) . '-' . date("H:i", strtotime($row['time_slot_end']));
    
        // Check if reservation already exists
        $found = false;
        foreach ($labs[$roomKey] as &$entry) {
            if ($entry['reservation_id'] == $row['reservation_id']) {
                // Add the time range under the proper date
                if (!isset($entry['dates'][$dateFormatted])) {
                    $entry['dates'][$dateFormatted] = [];
                }
                $entry['dates'][$dateFormatted][] = $timeRange;
                $found = true;
                break;
            }
        }
        unset($entry);
    
        if (!$found) {
            $labs[$roomKey][] = [
                'id' => $row['id_number'],
                'reservation_id' => $row['reservation_id'],
                'purpose' => $row['purpose'],
                'adviser' => $row['name_adviser'],
                'dates' => [
                    $dateFormatted => [$timeRange]
                ]
            ];
        }
    }
    
    // Combine dates and times into schedules
    foreach ($labs as $room => &$entries) {
        foreach ($entries as &$entry) {
            $entry['schedules'] = [];
            foreach ($entry['dates'] as $date => $times) {
                $entry['schedules'][] = $date . ', ' . implode(', ', $times);
            }
            unset($entry['dates']); // remove the raw 'dates' array if you only want 'schedules'
        }
    }
    unset($entries);

    echo json_encode($labs);

} catch (Exception $e){
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
