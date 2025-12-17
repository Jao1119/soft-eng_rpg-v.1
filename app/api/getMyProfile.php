<?php
header('Content-Type: application/json');

require_once "../core/SessionManager.php";
require_once "../core/Database.php";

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

$id_number = $user->id_number;


try{
    $db = new Database();
    $conn = $db->getConnection();

    $stmt = "SELECT `fname`, `lname`, `email`,`program`, `year_level`, `birthdate` FROM `users` WHERE id_number = ?";

    $stmt = $conn->prepare($stmt);
    $stmt->bind_param('s', $id_number);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $user;

    foreach ($result as $row) {
        $fullname = $row['fname'] . " " .$row['lname'];
        $user = [
            "name" => $fullname,
            "email" => $row['email'] ?? "noemail@email.com",
            "program" => $row['program'] ?? "Faculty",
            "year_level" => $row['year_level'] ?? "",
            "birthdate" => $row['birthdate']
        ];
    }

    echo json_encode($user);

} catch (Exception $e){

}

?>