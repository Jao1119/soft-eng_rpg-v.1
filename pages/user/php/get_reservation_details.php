<?php
header('Content-Type: application/json');
require_once '../includes/auth.php';
require_once '../includes/reservations.php';

// Check if user is logged in
if (!isLoggedIn()) {
    echo json_encode([
        'success' => false,
        'message' => 'User not logged in'
    ]);
    exit();
}

$reservation_id = $_GET['reservation_id'] ?? null;

if (!$reservation_id) {
    echo json_encode([
        'success' => false,
        'message' => 'Reservation ID is required'
    ]);
    exit();
}

$reservation = getReservationDetails($reservation_id);

if ($reservation) {
    // Check if user owns this reservation or is admin
    if ($reservation['user_id'] == $_SESSION['user_id'] || isAdmin()) {
        echo json_encode([
            'success' => true,
            'reservation' => $reservation
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Unauthorized access'
        ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Reservation not found'
    ]);
}
?>