<?php
header('Content-Type: application/json');

require_once "../core/Database.php";

try{
    $db = new Database();
    $conn = $db->getConnection();

    $stmt = "SELECT * FROM `users`";
    $result = $conn->query($stmt);

    $users = [];
    foreach ($result as $row) {
        $users[] = [
            "id" => $row['id_number'],
            "email" => $row['email'] ?? "noemail@email.com",
            "role" => $row['role']
        ];
    }

    echo json_encode($users);

} catch (Exception $e){

}

?>