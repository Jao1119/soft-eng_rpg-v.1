<?php
header('Content-Type: application/json');
require_once "../core/SessionManager.php";
require_once "../core/Database.php";

SessionManager::start();
$user = SessionManager::getUser();

// $id_number = $user->id_number;

if (!$user) {
    echo json_encode([
        "success" => false,
        "message" => "Not logged in"
    ]);
    exit();
}

try{
    $db = new Database();
    $conn = $db->getConnection();
    
    $data = json_decode(file_get_contents("php://input"), true);
    $form = $data['form'] ?? [];
    $dates = $data['dates'] ?? [];
    
    $id_number = $user->id_number;
    $purpose      = $form["purpose"] ?? '';
    $purposeOther = $form["otherPurpose"] ?? '';
    $participants = isset($form["participant[]"]) 
    ? array_merge([$id_number], array_filter((array)$form["participant[]"], fn($v) => $v !== '')) 
    : [$id_number];
    $participantsJson = json_encode($participants);
    $adviser      = $form["adviser"] ?? null;
    $room_id = $form["room_id"] ?? '';
    $currentDate = date("Y-m-d");
    
    $sql = "INSERT INTO `reservation`(`room_id`, `id_number`, `date_reserved`, `purpose`, `purpose_other`, `participants`, `name_adviser`) 
    VALUES (?,?,?,?,?,?,?)";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("issssss", $room_id, $id_number, $currentDate, $purpose, $purposeOther, $participantsJson, $adviser);
    
    if (!$stmt->execute()) {
        echo json_encode(["success" => false, "message" => "Failed inserting reservation"]);
        exit;
    }
    
    $reservation_id = $stmt->insert_id;
    $selectedDates = $dates["selectedDates"] ?? [];
    
    $slotSQL = "INSERT INTO reservation_slot (reservation_id, date, time_slot_start, time_slot_end)
                VALUES (?, ?, ?, ?)";
    $slotStmt = $conn->prepare($slotSQL);
    
    foreach ($selectedDates as $date => $slots) {
        foreach ($slots as $slot) {
            list($start, $end) = explode(" - ", $slot);
            $start24 = date("H:i:s", strtotime($start));
            $end24 = date("H:i:s", strtotime($end));

            $slotStmt->bind_param("isss", $reservation_id, $date, $start24, $end24);
            $slotStmt->execute();
        }
    }

    // Check if the user is a faculty or a user
    $role = $user->role;

    $approvalSQL = "INSERT INTO `approval`(`reservation_id`, `approval_status`, `remarks`) 
    VALUES (?,?,?)";
    $approvalStmt = $conn->prepare($approvalSQL);

    if($role === "faculty"){
        $approval_status = "Approved";
        $remarks = "Automatically Approved (Faculty Member)";
    } else {
        $approval_status = "Pending";
        $remarks = "";
    }

    $approvalStmt->bind_param("iss", $reservation_id, $approval_status, $remarks);
    $approvalStmt->execute();

    // $conn->commit();
    
    // Include email logic 
    // Make sure sendEmailToParticipants.php uses $participants and $dates
    // include 'sendEmailToParticipants.php';
    
    echo json_encode([
        "success" => true,
        "message" => "Reservation saved and emails sent"
    ]);

    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();  // front-end gets response immediately
    }

    if($role === "faculty"){
        include 'automatedMessage.php';
    } else {
        include 'sendEmailToParticipants.php';
    }
    

} catch (Exception $e){
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
    exit();

}
