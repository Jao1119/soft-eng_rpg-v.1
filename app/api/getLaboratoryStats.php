<?php
header('Content-Type: application/json');
require_once "../core/Database.php";

try {
    $db = new Database();
    $conn = $db->getConnection();
    
    // Get parameters
    $lab_id = $_GET['lab_id'] ?? 'all';
    $month = $_GET['month'] ?? null;
    $year = $_GET['year'] ?? null;
    $all_time = isset($_GET['all_time']) && $_GET['all_time'] == 'true';
    
    if ($all_time || ($month === null && $year === null)) {
        if ($lab_id === 'all') {
            // Overall statistics for all labs - count ALL approved
            $query = "SELECT 
                        r.name as lab_name, 
                        COUNT(DISTINCT res.reservation_id) as count
                      FROM reservation res
                      JOIN rooms r ON res.room_id = r.room_id
                      JOIN approval a ON res.reservation_id = a.reservation_id
                      WHERE a.approval_status = 'Approved'
                      GROUP BY r.room_id, r.name
                      ORDER BY r.room_id";
            
            $stmt = $conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();
            
        } else {
            // Specific lab - weekly breakdown for all time (by year)
            $labMapping = [
                'open-lab' => 1,
                'fusion-lab' => 2,
                'photo-lab' => 3,
                'sound-lab' => 4
            ];
            
            $room_id = $labMapping[$lab_id] ?? 1;
            
            $query = "SELECT 
                        YEAR(res.date_reserved) as year,
                        COUNT(DISTINCT res.reservation_id) as count
                      FROM reservation res
                      JOIN approval a ON res.reservation_id = a.reservation_id
                      WHERE res.room_id = ? 
                        AND a.approval_status = 'Approved'
                      GROUP BY YEAR(res.date_reserved)
                      ORDER BY YEAR(res.date_reserved)";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $room_id);
            $stmt->execute();
            $result = $stmt->get_result();
        }
    } else {
        // Monthly view
        $year = (int)$year;
        
        if ($lab_id === 'all') {
            // Handle "All Months" or specific month
            if ($month !== null && $month !== 'all' && is_numeric($month)) {
                // Specific month
                $month_int = (int)$month;
                $query = "SELECT 
                            r.name as lab_name, 
                            COUNT(DISTINCT res.reservation_id) as count
                          FROM reservation res
                          JOIN rooms r ON res.room_id = r.room_id
                          JOIN approval a ON res.reservation_id = a.reservation_id
                          WHERE a.approval_status = 'Approved'
                            AND MONTH(res.date_reserved) = ?
                            AND YEAR(res.date_reserved) = ?
                          GROUP BY r.room_id, r.name
                          ORDER BY r.room_id";
                
                $stmt = $conn->prepare($query);
                $stmt->bind_param("ii", $month_int, $year);
            } else {
                // All Months - get yearly total for each lab
                $query = "SELECT 
                            r.name as lab_name, 
                            COUNT(DISTINCT res.reservation_id) as count
                          FROM reservation res
                          JOIN rooms r ON res.room_id = r.room_id
                          JOIN approval a ON res.reservation_id = a.reservation_id
                          WHERE a.approval_status = 'Approved'
                            AND YEAR(res.date_reserved) = ?
                          GROUP BY r.room_id, r.name
                          ORDER BY r.room_id";
                
                $stmt = $conn->prepare($query);
                $stmt->bind_param("i", $year);
            }
            $stmt->execute();
            $result = $stmt->get_result();
            
        } else {
            $labMapping = [
                'open-lab' => 1,
                'fusion-lab' => 2,
                'photo-lab' => 3,
                'sound-lab' => 4
            ];
            
            $room_id = $labMapping[$lab_id] ?? 1;
            
            if ($month !== null && $month !== 'all' && is_numeric($month)) {
                // Specific month - weekly breakdown
                $month_int = (int)$month;
                $query = "SELECT 
                            WEEK(res.date_reserved, 1) - WEEK(DATE_SUB(res.date_reserved, INTERVAL DAYOFMONTH(res.date_reserved)-1 DAY), 1) + 1 as week_number,
                            COUNT(DISTINCT res.reservation_id) as count
                          FROM reservation res
                          JOIN approval a ON res.reservation_id = a.reservation_id
                          WHERE res.room_id = ? 
                            AND MONTH(res.date_reserved) = ?
                            AND YEAR(res.date_reserved) = ?
                            AND a.approval_status = 'Approved'
                          GROUP BY WEEK(res.date_reserved, 1)
                          ORDER BY WEEK(res.date_reserved, 1)";
                
                $stmt = $conn->prepare($query);
                $stmt->bind_param("iii", $room_id, $month_int, $year);
                $stmt->execute();
                $result = $stmt->get_result();
                
                // Weekly breakdown logic (existing code)
                $weekData = array_fill(1, 4, 0);
                $weekLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
                
                while ($row = $result->fetch_assoc()) {
                    $weekNumber = (int)$row['week_number'];
                    if ($weekNumber >= 1 && $weekNumber <= 4) {
                        $weekData[$weekNumber] = (int)$row['count'];
                    }
                }
                
                $labels = $weekLabels;
                $data = array_values($weekData);
                $total = array_sum($weekData);
            } else {
                // All Months - get monthly breakdown for the year
                $query = "SELECT 
                            MONTH(res.date_reserved) as month,
                            COUNT(DISTINCT res.reservation_id) as count
                          FROM reservation res
                          JOIN approval a ON res.reservation_id = a.reservation_id
                          WHERE res.room_id = ? 
                            AND YEAR(res.date_reserved) = ?
                            AND a.approval_status = 'Approved'
                          GROUP BY MONTH(res.date_reserved)
                          ORDER BY MONTH(res.date_reserved)";
                
                $stmt = $conn->prepare($query);
                $stmt->bind_param("ii", $room_id, $year);
                $stmt->execute();
                $result = $stmt->get_result();
                
                // Initialize all 12 months with 0
                $monthData = array_fill(1, 12, 0);
                $monthLabels = ['January', 'February', 'March', 'April', 'May', 'June', 
                               'July', 'August', 'September', 'October', 'November', 'December'];
                
                while ($row = $result->fetch_assoc()) {
                    $monthNum = (int)$row['month'];
                    if ($monthNum >= 1 && $monthNum <= 12) {
                        $monthData[$monthNum] = (int)$row['count'];
                    }
                }
                
                $labels = $monthLabels;
                $data = array_values($monthData);
                $total = array_sum($monthData);
            }
        }
    }
    
    // Process results
    if ($lab_id === 'all') {
        // Default lab names in order
        $labOrder = ['Open/BYOD', 'Fusion Lab', 'Photo Lab', 'Sound Lab'];
        $labData = array_fill_keys($labOrder, 0);
        $total = 0;
        
        while ($row = $result->fetch_assoc()) {
            $labName = $row['lab_name'];
            if (in_array($labName, $labOrder)) {
                $labData[$labName] = (int)$row['count'];
                $total += (int)$row['count'];
            }
        }
        
        $response = [
            'type' => 'overall',
            'labels' => array_keys($labData),
            'data' => array_values($labData),
            'total' => $total
        ];
        
    } else {
        // For specific lab
        if ($all_time || ($month === null && $year === null)) {
            // Yearly data
            $labels = [];
            $data = [];
            $total = 0;
            
            while ($row = $result->fetch_assoc()) {
                $labels[] = 'Year ' . $row['year'];
                $data[] = (int)$row['count'];
                $total += (int)$row['count'];
            }
        }
        
        // Get lab name
        $labNameQuery = "SELECT name FROM rooms WHERE room_id = ?";
        $room_id = $labMapping[$lab_id] ?? 1;
        $stmt = $conn->prepare($labNameQuery);
        $stmt->bind_param("i", $room_id);
        $stmt->execute();
        $labResult = $stmt->get_result();
        $labRow = $labResult->fetch_assoc();
        $labName = $labRow['name'] ?? 'Unknown Lab';
        
        $response = [
            'type' => 'specific',
            'lab_name' => $labName,
            'labels' => $labels,
            'data' => $data,
            'total' => $total
        ];
    }
    
    echo json_encode($response);
    
} catch (Exception $e) {
    error_log("Error in getLaboratoryStats.php: " . $e->getMessage());
    echo json_encode([
        'error' => $e->getMessage(),
        'labels' => ['Open/BYOD', 'Fusion Lab', 'Photo Lab', 'Sound Lab'],
        'data' => [0, 0, 0, 0],
        'total' => 0
    ]);
}
?>