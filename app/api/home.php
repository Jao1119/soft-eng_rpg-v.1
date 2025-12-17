<?php
session_start();

// Redirect if not logged in
if (!isset($_SESSION['id_number'])) {
    header('Location: ../user/login.html');
    exit();
}

$host = "127.0.0.1";
$dbname = "labhive";
$username = "root";
$password = "";

$conn = new mysqli($host, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$id_number = $_SESSION['id_number'];

$stmt = $conn->prepare("SELECT is_logged_in FROM users WHERE id_number = ?");
$stmt->bind_param("s", $id_number);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows === 1) {
    $stmt->bind_result($is_logged_in);
    $stmt->fetch();
    if ($is_logged_in != 1) {
        session_unset();
        session_destroy();
        header('Location: ../user/login.html');
        exit();
    }
} else {
    session_unset();
    session_destroy();
    header('Location: ../user/login.html');
    exit();
}

$stmt->close();
$conn->close();

// If login is valid, include HTML layout
include 'home_layout.html';
