<?php
session_start();
require_once "../core/Database.php";  // adjust path if needed

$db = new Database();
$conn = $db->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $id_number = $_POST['idnumber'] ?? '';
    $fname = strtoupper($_POST['fname']) ?? '';
    $lname = strtoupper($_POST['lname']) ?? '';
    $email = $_POST['email'] ?? '';
    $role = $_POST['role'] ?? '';
    $program = $_POST['program'] ?? null;
    $year_level = $_POST['year_level'] ?? null;
    $birthdate = $_POST['birthdate'] ?? '';
    $password = $_POST['password'] ?? '';
    $password_confirm = $_POST['password_confirm'] ?? '';

    // Validate SLU ID
    if ((strlen($id_number) !== 7 || !ctype_digit($id_number)) && $role !== 'faculty') {
        die('Invalid SLU ID.' . $role);
    }

    if ($password !== $password_confirm) {
        die('Passwords do not match.');
    }

    // Role check
    if ($role === 'faculty') {
        $program = null;
        $year_level = null;
    } else {
        if (empty($fname) || empty($lname)) {
            die('First Name and Last Name not fetched.');
        }
        if (empty($program) || empty($year_level)) {
            die('Program and Year Level are required for students.');
        }
    }

    // Encrypt password
    // $password_hash = password_hash($password, PASSWORD_DEFAULT);

    try {
        // Insert user
        $stmt = $conn->prepare("
        INSERT INTO `users`(`id_number`, `fname`, `lname`, `email`, `password`,`role`, `program`, `year_level`, `birthdate`)
         VALUES (?,?,?,?,?,?,?,?,?)
        ");

        $stmt->execute([
            $id_number,
            $fname,
            $lname,
            $email,
            $password,
            $role,
            $program,
            $year_level,
            $birthdate
        ]);

        header("Location: /soft-eng_rpg-v.1/pages/login.html");

    } catch (PDOException $e) {
        if ($e->errorInfo[1] == 1062) {
            echo "User with this SLU ID already exists.";
        } else {
            error_log("Signup error: " . $e->getMessage());
            echo "Database error occurred.";
        }
    }
}
?>
