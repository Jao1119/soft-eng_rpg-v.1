<?php
require_once "../core/Database.php";
require "../vendor/autoload.php";

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;

if (!isset($reservation_id) || !isset($participants) || !isset($dates)) {
    // Make sure variables exist from process-reservation.php
    error_log("Missing required data to send emails.");
    return;
}

$db = new Database();
$conn = $db->getConnection();

// Prepare statement to fetch participant emails
$placeholders = implode(',', array_fill(0, count($participants), '?'));
$sql = "SELECT id_number, email FROM users WHERE id_number IN ($placeholders)";
$stmt = $conn->prepare($sql);

if ($stmt) {
    $types = str_repeat('s', count($participants));
    $stmt->bind_param($types, ...$participants);
    $stmt->execute();
    $result = $stmt->get_result();
    $emails = [];
    while ($row = $result->fetch_assoc()) {
        $emails[$row['id_number']] = $row['email'];
    }
    $stmt->close();
} else {
    error_log("Failed to prepare email query: " . $conn->error);
    return;
}

if (empty($emails)) {
    error_log("No valid participant emails found.");
    return;
}

$selectedDates = $dates["selectedDates"] ?? [];

$datesText = "";
foreach ($selectedDates as $date => $slots) {
    $datesText .= "<li>" . htmlspecialchars($date) . ": " . htmlspecialchars(implode(", ", $slots)) . "</li>";
}

$imgPath = __DIR__ . '/../../public/assets/img/labhive.png';

$headers = "MIME-Version: 1.0" . "\r\n";
$headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
$headers .= "From: casteristic12@gmail.com" . "\r\n";

$mail = new PHPMailer(true);

foreach ($emails as $id_number => $email) {

    try{
        $mail->isSMTP();
        $mail->Host = "smtp.gmail.com";
        $mail->SMTPAuth = true;
        $mail->Username = "casteristic12@gmail.com"; // Sender Email
        $mail->Password = "ebxc iduv qzag ypau"; // Sender App Password
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = 587;

        $emailHtml = "
        <html>
        <head>
            <meta charset='UTF-8'>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
                .container { max-width: 600px; margin: 20px auto; background: #fff; padding: 20px; border-radius: 8px; }
                h1 { color: #333; display: flex; align-items: center; gap: 10px; }
                p { color: #555; font-size: 16px; }
                .button { display: inline-block; padding: 10px 20px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 15px; }
                .img-container img {width: 150px; height: auto; display:block; margin:auto;}
                .img-container{background: white;}
                </style>
        </head>
        <body>
            <div class='container'>
                <div class='img-container'><img src='cid:labhive_logo' alt='Lab Hive Logo'></div>
                <h1>Reservation Status Update!</h1>
                <p>Good Day!</p>
                <p>Your reservation has been approved by the TRIL supervisor.</p>
                <p>Your Reservation Details:</p>
                <ul>
                    <li>Reservation ID: " . htmlspecialchars($reservation_id) . "</li>
                    <li>Dates booked:
                        <ul>$datesText</ul>
                    </li>
                </ul>
                <p>Thank you for booking with us!</p>
            </div>
        </body>
        </html>
        ";
        
        $mail->isHTML(true);
        $mail->Subject = "Reservation Status Update - Success";
        $mail->Body = $emailHtml;
        $mail->addEmbeddedImage($imgPath, 'labhive_logo');
        
        $mail->setFrom("casteristic@gmail.com", "Lab Hive Reservations");
        $mail->addAddress($email); // Receiver's Mail
        
        $mail->send();
    } catch (Exception $e){
        error_log("Failed to send email to $email: {$mail->ErrorInfo}");
        $failedEmails[] = $email;
    }

}

?>