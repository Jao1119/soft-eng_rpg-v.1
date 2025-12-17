<?php
session_start();

$host = "127.0.0.1";
$dbname = "labhive";
$username = "root";
$password = "";

$conn = new mysqli($host, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$id_number = $_POST['idnumber'];
$input_password = $_POST['password'];

$stmt = $conn->prepare("SELECT id_number, password, role, email FROM users WHERE id_number = ?");
$stmt->bind_param("s", $id_number);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    $stmt->bind_result($stored_id, $stored_password, $role, $email);
    $stmt->fetch();

    if ($input_password === $stored_password) {
        $_SESSION['id_number'] = $stored_id;
        $_SESSION['role'] = $role;
        $_SESSION['email'] = $email;

        // Using absolute URLs from localhost root
        if ($role === "custodian") {
            header("Location: /soft-eng_rpg-v.1/pages/custodian/home-custodian.html");
        } elseif ($role === "supervisor") {
            header("Location: /soft-eng_rpg-v.1/pages/supervisor/homepage.html");
        } elseif ($role === "student" || $role === "faculty") {
            header("Location: /soft-eng_rpg-v.1/index.html");
        } else {
            header("Location: /soft-eng_rpg-v.1/login.html?error=invalid_role");
        }
        exit();

    } else {
        header("Location: /soft-eng_rpg-v.1/login.html?error=incorrect_password");
        exit();
    }

} else {
    header("Location: /soft-eng_rpg-v.1/login.html?error=user_not_found");
    exit();
}

$stmt->close();
$conn->close();
?>