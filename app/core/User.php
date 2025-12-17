<?php

    class User{
    public $id_number;
    public $email;
    public $role;
    public $program;
    public $year_level;
    public $birthdate;
    public $is_logged_in;

    public function __construct($data = []) {
        $this->id_number   = $data['id_number']   ?? null;
        $this->email       = $data['email']       ?? null;
        $this->role        = $data['role']        ?? null;
        $this->program     = $data['program']     ?? null;
        $this->year_level  = $data['year_level']  ?? null;
        $this->birthdate   = $data['birthdate']   ?? null;
        $this->is_logged_in = $data['is_logged_in'] ?? 0;
    }
    
    }

?>