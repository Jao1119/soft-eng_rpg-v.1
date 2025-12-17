<?php
session_start();


$host = '127.0.0.1';
$dbname = 'labhive';
$user = 'root';
$pass = '';

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id_number = $_POST['idnumber'] ?? '';
    $role = $_POST['role'] ?? '';
    $program = $_POST['program'] ?? null;
    $year_level = $_POST['year_level'] ?? null;
    $birthdate = $_POST['birthdate'] ?? '';
    $password = $_POST['password'] ?? '';
    $password_confirm = $_POST['password_confirm'] ?? '';


    if (strlen($id_number) !== 7 || !ctype_digit($id_number)) {
        die('Invalid SLU ID.');
    }

    if ($password !== $password_confirm) {
        die('Passwords do not match.');
    }

    if ($role === 'faculty') {
        $program = null;
        $year_level = null;
    } else {
        if (empty($program) || empty($year_level)) {
            die('Program and Year Level are required for students.');
        }
    }

    $password_hash = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $conn->prepare("INSERT INTO USERS (id_number, password, role, program, year_level, birthdate) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssis", $id_number, $password_hash, $role, $program, $year_level, $birthdate);

        if ($stmt->execute()) {
            echo "Signup successful! You can now <a href='../user/login.html'>login</a>.";
        } else {
            if ($conn->errno === 1062) {
                echo "User with this SLU ID already exists.";
            } else {
                echo "Database error: " . $conn->error;
            }
        }
    $stmt->close();
}

$conn->close();
?>
