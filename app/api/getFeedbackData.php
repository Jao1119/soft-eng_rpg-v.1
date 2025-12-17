<?php
header("Content-Type: application/json");
error_reporting(0); // Turn off error reporting to prevent HTML output

// Simple database connection without requiring complex classes
$host = "127.0.0.1:3306";
$username = "root"; // Change if needed
$password = ""; // Change if needed
$database = "labhive";

// Create connection
$conn = new mysqli($host, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    echo json_encode([
        "status" => "error",
        "message" => "Database connection failed: " . $conn->connect_error
    ]);
    exit;
}

try {
    // Filters
    $lab_filter = isset($_GET['lab']) ? $_GET['lab'] : 'all';
    $month_filter = isset($_GET['month']) ? strtolower($_GET['month']) : null;
    $year_filter = isset($_GET['year']) ? $_GET['year'] : null;
    $academic_year_filter = isset($_GET['academic_year']) ? $_GET['academic_year'] : null;

    // Maps
    $roomMap = [
        'all' => null,
        'open-lab' => 1, 'fusion-lab' => 2, 'photo-lab' => 3,
        'sound-lab' => 4
    ];

    $monthMap = [
        'january' => 1, 'february' => 2, 'march' => 3, 'april' => 4,
        'may' => 5, 'june' => 6, 'july' => 7, 'august' => 8,
        'september' => 9, 'october' => 10, 'november' => 11, 'december' => 12
    ];

    $monthNames = [
        1 => 'january', 2 => 'february', 3 => 'march', 4 => 'april',
        5 => 'may', 6 => 'june', 7 => 'july', 8 => 'august',
        9 => 'september', 10 => 'october', 11 => 'november', 12 => 'december'
    ];

    $roomKeys = [
        1 => "open-lab", 
        2 => "fusion-lab", 
        3 => "photo-lab",
        4 => "sound-lab"
    ];

    // Base SQL - SIMPLIFIED VERSION
    $sql = "
        SELECT f.feedback_id, f.room_id, r.name AS room_name,
               f.rating, f.feedback_title, f.feedback_text,
               DATE(f.feedback_date) AS feedback_date,
               MONTH(f.feedback_date) AS feedback_month,
               YEAR(f.feedback_date) AS feedback_year,
               f.id_number,
               u.fname, u.lname
        FROM feedback f
        INNER JOIN rooms r ON f.room_id = r.room_id
        INNER JOIN users u ON f.id_number = u.id_number
        WHERE 1=1
    ";

    $params = [];
    $types = "";

    // Lab filter
    if ($lab_filter !== 'all' && isset($roomMap[$lab_filter])) {
        $sql .= " AND f.room_id = ?";
        $params[] = $roomMap[$lab_filter];
        $types .= "i";
    }

    // Academic year filter (August to July)
    if ($academic_year_filter && $academic_year_filter !== 'all') {
        $years = explode('-', $academic_year_filter);
        if (count($years) == 2) {
            $startYear = intval($years[0]);
            $endYear = intval($years[1]);
            
            $sql .= " AND (
                (YEAR(f.feedback_date) = ? AND MONTH(f.feedback_date) >= 8)
                OR
                (YEAR(f.feedback_date) = ? AND MONTH(f.feedback_date) <= 7)
            )";
            $params[] = $startYear;
            $params[] = $endYear;
            $types .= "ii";
        }
    } 
    // Regular year filter (for monthly view when year is specified)
    else if ($year_filter && $year_filter !== 'all') {
        $sql .= " AND YEAR(f.feedback_date) = ?";
        $params[] = intval($year_filter);
        $types .= "i";
    }

    // Month filter
    if ($month_filter && $month_filter !== 'all' && isset($monthMap[$month_filter])) {
        $sql .= " AND MONTH(f.feedback_date) = ?";
        $params[] = $monthMap[$month_filter];
        $types .= "i";
    }

    $sql .= " ORDER BY f.feedback_date DESC";

    // Prepare and execute statement
    if ($params) {
        $stmt = $conn->prepare($sql);
        if ($stmt === false) {
            throw new Exception("SQL prepare error: " . $conn->error);
        }
        
        // Bind parameters
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("SQL query error: " . $conn->error);
        }
    }

    // Initialize data structure
    $data = [];

    // Initialize all rooms if 'all' is selected
    if ($lab_filter === 'all') {
        foreach ($roomKeys as $roomId => $roomKey) {
            $data[$roomKey] = [
                "monthly" => [],
                "overall" => [
                    "ratings" => [0, 0, 0, 0, 0],
                    "average" => 0,
                    "percent" => 0,
                    "total" => 0,
                    "comments" => []
                ]
            ];

            // Initialize monthly data for all months
            foreach ($monthNames as $monthNum => $monthName) {
                $data[$roomKey]["monthly"][$monthName] = [
                    "ratings" => [0, 0, 0, 0, 0],
                    "average" => 0,
                    "percent" => 0,
                    "total" => 0,
                    "comments" => []
                ];
            }
        }
    } else {
        // Initialize only the selected lab
        $data[$lab_filter] = [
            "monthly" => [],
            "overall" => [
                "ratings" => [0, 0, 0, 0, 0],
                "average" => 0,
                "percent" => 0,
                "total" => 0,
                "comments" => []
            ]
        ];

        // Initialize monthly data for all months
        foreach ($monthNames as $monthNum => $monthName) {
            $data[$lab_filter]["monthly"][$monthName] = [
                "ratings" => [0, 0, 0, 0, 0],
                "average" => 0,
                "percent" => 0,
                "total" => 0,
                "comments" => []
            ];
        }
    }

    // Process results
    $totalFeedbacks = 0;
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $totalFeedbacks++;
            $roomKey = $roomKeys[$row["room_id"]] ?? null;
            if (!$roomKey) continue;

            // Skip if not the selected lab (when lab_filter is not 'all')
            if ($lab_filter !== 'all' && $lab_filter !== $roomKey) continue;

            $rating = intval($row["rating"]);
            $monthNum = intval($row["feedback_month"]);
            $monthName = $monthNames[$monthNum] ?? 'unknown';

            // Update overall data
            if ($rating >= 1 && $rating <= 5) {
                $data[$roomKey]["overall"]["ratings"][$rating - 1]++;
                $data[$roomKey]["overall"]["total"]++;
                
                $data[$roomKey]["monthly"][$monthName]["ratings"][$rating - 1]++;
                $data[$roomKey]["monthly"][$monthName]["total"]++;
            }

            // Add comment to overall
            $data[$roomKey]["overall"]["comments"][] = [
                "rating" => $rating,
                "title" => $row["feedback_title"] ?? "",
                "text" => $row["feedback_text"] ?? "",
                "user" => $row["fname"] . " " . $row["lname"] . " (" . $row["id_number"] . ")",
                "date" => $row["feedback_date"]
            ];

            // Add comment to monthly
            $data[$roomKey]["monthly"][$monthName]["comments"][] = [
                "rating" => $rating,
                "title" => $row["feedback_title"] ?? "",
                "text" => $row["feedback_text"] ?? "",
                "user" => $row["fname"] . " " . $row["lname"] . " (" . $row["id_number"] . ")",
                "date" => $row["feedback_date"]
            ];
        }
    }

    // Compute averages
    foreach ($data as &$roomData) {
        // Compute overall averages
        $overall = &$roomData["overall"];
        if ($overall["total"] > 0) {
            $sum = 0;
            for ($i = 0; $i < 5; $i++) {
                $sum += ($i + 1) * $overall["ratings"][$i];
            }
            $overall["average"] = round($sum / $overall["total"], 2);
            $overall["percent"] = round(($overall["average"] / 5) * 100, 2);
        }

        // Compute monthly averages
        foreach ($roomData["monthly"] as &$monthData) {
            if ($monthData["total"] > 0) {
                $sum = 0;
                for ($i = 0; $i < 5; $i++) {
                    $sum += ($i + 1) * $monthData["ratings"][$i];
                }
                $monthData["average"] = round($sum / $monthData["total"], 2);
                $monthData["percent"] = round(($monthData["average"] / 5) * 100, 2);
            }
        }
    }

    // If specific lab filter, return only that lab's data
    $responseData = ($lab_filter !== 'all') ? $data[$lab_filter] : $data;

    echo json_encode([
        "status" => "success",
        "data" => $responseData,
        "metadata" => [
            "filters" => [
                "lab" => $lab_filter,
                "month" => $month_filter,
                "year" => $year_filter,
                "academic_year" => $academic_year_filter
            ],
            "timestamp" => date("Y-m-d H:i:s"),
            "total_feedbacks" => $totalFeedbacks
        ]
    ]);

    // Clean up
    if (isset($stmt)) {
        $stmt->close();
    }
    $conn->close();

} catch (Exception $e) {
    // Clean JSON error response
    echo json_encode([
        "status" => "error",
        "message" => "Failed to fetch feedback data.",
        "error" => $e->getMessage()
    ]);
}