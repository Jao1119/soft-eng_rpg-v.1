<?php
require_once __DIR__ . "/User.php";

class SessionManager {

    public static function start() {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
    }

    public static function setUser($userData) {
        self::start();
        $_SESSION['user'] = $userData;
    }

    public static function getUser() {
        self::start();

        if (!isset($_SESSION['user'])) {
            return null;
        }

        return new User($_SESSION['user']);
    }

    public static function isLoggedIn() {
        self::start();
        return isset($_SESSION['user']) && $_SESSION['user']['is_logged_in'] == 1;
    }

    public static function requireLogin($redirectPath = '../') { // TODO: redirect to login page
        self::start();
        $user = self::getUser();

        if (!$user || !isset($user->id_number)) {
            header("Location: $redirectPath");
            exit();
        }

        return $user;
    }

    public static function logout() {
        self::start();
        session_unset();
        session_destroy();
    }
}

?>