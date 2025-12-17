<?php
session_start();

if (isset($_SESSION['id_number'])) {
    $id_number = $_SESSION['id_number'];

    $host = "127.0.0.1";
    $dbname = "labhive";
    $username = "root";
    $password = "";

    $conn = new mysqli($host, $username, $password, $dbname);
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }

    $stmt = $conn->prepare("UPDATE users SET is_logged_in = 0 WHERE id_number = ?");
    $stmt->bind_param("s", $id_number);
    $stmt->execute();
    $stmt->close();
    $conn->close();

    session_unset();
    session_destroy();

    setcookie(session_name(), '', time() - 3600, '/');
}

header("Location: /soft-eng_rpg-v.1/pages/login.html");
exit();
?>