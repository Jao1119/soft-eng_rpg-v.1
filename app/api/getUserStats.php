<?php
header('Content-Type: application/json');
require_once "../core/Database.php";

try {
    $db = new Database();
    $conn = $db->getConnection();
    
    // Get user ID from request
    $id_number = $_GET['id'] ?? null;
    
    if (!$id_number) {
        echo json_encode(["error" => "User ID is required"]);
        exit;
    }
    
    // Get filter parameters
    $time_filter = $_GET['time_filter'] ?? 'academic_year';
    $year = $_GET['year'] ?? date('Y');
    $month = $_GET['month'] ?? date('n');
    $academic_year = $_GET['academic_year'] ?? null;
    
    // 1. Get basic user info
    $userQuery = "SELECT id_number, CONCAT(fname, ' ', lname) as name, email, role, program, year_level 
                  FROM users WHERE id_number = ?";
    $stmt = $conn->prepare($userQuery);
    $stmt->bind_param("s", $id_number);
    $stmt->execute();
    $userResult = $stmt->get_result();
    
    if ($userResult->num_rows === 0) {
        echo json_encode(["error" => "User not found"]);
        exit;
    }
    
    $user = $userResult->fetch_assoc();
    
    // 2. Build date range based on filter
    $date_condition = "";
    $date_params = [];
    $date_types = "";
    
    if ($time_filter === 'academic_year') {
        // Academic year: August 1 to July 31
        $academic_start = $academic_year ?: (date('n') >= 8 ? date('Y') : date('Y') - 1);
        $academic_end = $academic_start + 1;
        
        $date_condition = "AND rs.date >= ? AND rs.date <= ?";
        $date_params = [$academic_start . '-08-01', $academic_end . '-07-31'];
        $date_types = "ss";
        
    } elseif ($time_filter === 'yearly') {
        // Yearly: January 1 to December 31
        $date_condition = "AND YEAR(rs.date) = ?";
        $date_params = [$year];
        $date_types = "i";
        
    } elseif ($time_filter === 'monthly') {
        // Monthly: specific month and year
        $date_condition = "AND YEAR(rs.date) = ? AND MONTH(rs.date) = ?";
        $date_params = [$year, $month];
        $date_types = "ii";
    }
    
    // 3. Get last approved reservation with date filter
    $lastResQuery = "SELECT r.name as room_name, rs.date, rs.time_slot_start, rs.time_slot_end
                     FROM reservation res
                     JOIN reservation_slot rs ON res.reservation_id = rs.reservation_id
                     JOIN rooms r ON res.room_id = r.room_id
                     JOIN approval a ON res.reservation_id = a.reservation_id
                     WHERE res.id_number = ? 
                       AND a.approval_status = 'Approved' 
                       $date_condition
                     ORDER BY rs.date DESC, rs.time_slot_start DESC
                     LIMIT 1";
    
    $stmt = $conn->prepare($lastResQuery);
    if ($date_params) {
        $stmt->bind_param("s" . $date_types, $id_number, ...$date_params);
    } else {
        $stmt->bind_param("s", $id_number);
    }
    $stmt->execute();
    $lastResResult = $stmt->get_result();
    $lastReservation = "No reservations yet";
    
    if ($lastResResult->num_rows > 0) {
        $lastRes = $lastResResult->fetch_assoc();
        $date = new DateTime($lastRes['date']);
        $formattedDate = $date->format('j F Y');
        $startTime = date('H:i', strtotime($lastRes['time_slot_start']));
        $endTime = date('H:i', strtotime($lastRes['time_slot_end']));
        $lastReservation = "{$lastRes['room_name']}: {$formattedDate}, {$startTime}-{$endTime}";
    }
    
    // 4. Get reservation status counts with date filter
    $statusQuery = "SELECT 
                      SUM(CASE WHEN a.approval_status = 'Approved' THEN 1 ELSE 0 END) as approved,
                      SUM(CASE WHEN a.approval_status = 'Denied' THEN 1 ELSE 0 END) as declined,
                      SUM(CASE WHEN a.approval_status = 'Pending' THEN 1 ELSE 0 END) as pending
                    FROM reservation res
                    JOIN approval a ON res.reservation_id = a.reservation_id
                    JOIN reservation_slot rs ON res.reservation_id = rs.reservation_id
                    WHERE res.id_number = ? 
                      $date_condition";
    
    $stmt = $conn->prepare($statusQuery);
    if ($date_params) {
        $stmt->bind_param("s" . $date_types, $id_number, ...$date_params);
    } else {
        $stmt->bind_param("s", $id_number);
    }
    $stmt->execute();
    $statusResult = $stmt->get_result();
    $status = $statusResult->fetch_assoc();
    
    // 5. Get approved reservations per lab for chart with date filter
    $statsQuery = "SELECT r.name as lab_name, COUNT(DISTINCT res.reservation_id) as count
                   FROM reservation res
                   JOIN rooms r ON res.room_id = r.room_id
                   JOIN approval a ON res.reservation_id = a.reservation_id
                   JOIN reservation_slot rs ON res.reservation_id = rs.reservation_id
                   WHERE res.id_number = ? 
                     AND a.approval_status = 'Approved'
                     $date_condition
                   GROUP BY r.room_id
                   ORDER BY r.room_id";
    
    $stmt = $conn->prepare($statsQuery);
    if ($date_params) {
        $stmt->bind_param("s" . $date_types, $id_number, ...$date_params);
    } else {
        $stmt->bind_param("s", $id_number);
    }
    $stmt->execute();
    $statsResult = $stmt->get_result();
    
    $labels = [];
    $data = [];
    $total = 0;
    
    // Define lab order
    $labOrder = ['Open/BYOD', 'Fusion Lab', 'Photo Lab', 'Sound Lab'];
    $stats = array_fill_keys($labOrder, 0);
    
    while ($row = $statsResult->fetch_assoc()) {
        $stats[$row['lab_name']] = (int)$row['count'];
        $total += (int)$row['count'];
    }
    
    foreach ($labOrder as $lab) {
        $labels[] = $lab;
        $data[] = $stats[$lab];
    }
    
    // Prepare response
    $response = [
        'id' => $user['id_number'],
        'name' => $user['name'],
        'role' => ucfirst($user['role']),
        'details' => $user['program'] ? ($user['year_level'] ? "Year {$user['year_level']} {$user['program']}" : $user['program']) : 'No details available',
        'email' => $user['email'],
        'lastReservation' => $lastReservation,
        'status' => [
            'approved' => (int)$status['approved'] ?? 0,
            'declined' => (int)$status['declined'] ?? 0,
            'pending' => (int)$status['pending'] ?? 0
        ],
        'stats' => [
            'labels' => $labels,
            'data' => $data,
            'total' => $total
        ]
    ];
    
    echo json_encode($response);
    
} catch (Exception $e) {
    error_log("Error in getUserStats.php: " . $e->getMessage());
    echo json_encode(["error" => $e->getMessage()]);
}
?>