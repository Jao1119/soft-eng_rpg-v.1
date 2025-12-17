<?php
header("Content-Type: application/json");
require_once "../core/Database.php";
require_once "../core/SessionManager.php";

// Start session
SessionManager::start();
$user = SessionManager::getUser();

if (!$user) {
    echo json_encode([
        "status" => "error",
        "message" => "Please login to access your reservations"
    ]);
    exit;
}

try {
    $db = new Database();
    $conn = $db->getConnection();

    // Get user's approved reservations 
    $sql = "SELECT 
                r.reservation_id,
                r.room_id,
                rm.name as room_name,
                r.date_reserved,
                r.purpose,
                r.purpose_other,
                r.name_adviser,
                GROUP_CONCAT(DISTINCT rs.date ORDER BY rs.date) as reservation_dates,
                MIN(rs.time_slot_start) as start_time,
                MAX(rs.time_slot_end) as end_time,
                a.approval_date,
                f.feedback_id
            FROM reservation r
            INNER JOIN rooms rm ON r.room_id = rm.room_id
            INNER JOIN reservation_slot rs ON r.reservation_id = rs.reservation_id
            INNER JOIN approval a ON r.reservation_id = a.reservation_id
            LEFT JOIN feedback f ON r.reservation_id = f.reservation_id
            WHERE r.id_number = ?
            AND a.approval_status = 'Approved'
            AND r.date_reserved <= CURDATE() 
            GROUP BY r.reservation_id
            HAVING f.feedback_id IS NULL 
            ORDER BY r.date_reserved DESC
            LIMIT 20"; 

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $user->id_number);
    $stmt->execute();
    $result = $stmt->get_result();

    $reservations = [];
    
    while ($row = $result->fetch_assoc()) {
        // Parse dates
        $dates = explode(',', $row['reservation_dates']);
        $formattedDates = array_map(function($date) {
            return date('M d, Y', strtotime($date));
        }, $dates);
        
        $reservations[] = [
            'reservation_id' => $row['reservation_id'],
            'room_id' => $row['room_id'],
            'room_name' => $row['room_name'],
            'date_reserved' => date('M d, Y', strtotime($row['date_reserved'])),
            'reservation_dates' => $formattedDates,
            'time_slot' => date('g:i A', strtotime($row['start_time'])) . ' - ' . date('g:i A', strtotime($row['end_time'])),
            'purpose' => $row['purpose'],
            'purpose_other' => $row['purpose_other'] ?: '',
            'adviser' => $row['name_adviser'] ?: 'Not specified',
            'approval_date' => date('M d, Y', strtotime($row['approval_date']))
        ];
    }

    $response = [
        'status' => 'success',
        'data' => [
            'reservations' => $reservations,
            'total' => count($reservations),
            'user' => [
                'id_number' => $user->id_number,
                'name' => $user->fname . ' ' . $user->lname
            ]
        ]
    ];

    echo json_encode($response, JSON_PRETTY_PRINT);

    $stmt->close();
    
} catch (Exception $e) {
    error_log("Reservations fetch error: " . $e->getMessage());
    echo json_encode([
        "status" => "error",
        "message" => "Failed to fetch your reservations. Please try again."
    ]);
}
?>