<?php
require_once "../core/Database.php";
require_once "../core/SessionManager.php";

SessionManager::start();

$db = new Database();
$conn = $db->getConnection();

$id_number = $_POST['idnumber'] ?? '';
$input_password = $_POST['password'] ?? '';

if (empty($id_number) || empty($input_password)) {
    echo json_encode([
        "status" => "error",
        "message" => "Missing Credentials."
    ]);
    exit;
}

try {

    // Prepare query (MySQLi)
    $stmt = $conn->prepare("SELECT * FROM users WHERE id_number = ?");
    $stmt->bind_param("s", $id_number);
    $stmt->execute();

    $result = $stmt->get_result();
    $user = $result->fetch_assoc();   // <-- MySQLi correct fetch

    if (!$user) {
        echo json_encode([
            "status" => "error",
            "message" => "Invalid SLU ID or password."
        ]);
        exit;
    }
    
    if ($input_password !== $user['password']) {
        echo json_encode([
            "status" => "error",
            "message" => "Invalid SLU ID or password."
        ]);
        exit;
    }

    // Remove password before storing in session
    unset($user['password']);

    // Store user in session
    SessionManager::setUser($user);

    // Redirect based on role
    echo json_encode([
        "status" => "success",
        "role" => $user['role']
    ]);
    exit;

} catch (Exception $e) {
    if ($input_password !== $user['password']) {
        echo json_encode([
            "status" => "error",
            "message" => $e->getMessage()
        ]);
        exit;
    }
}
?>
