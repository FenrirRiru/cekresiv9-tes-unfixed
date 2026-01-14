<?php
$host = "localhost";
$db = "cekresi";
$user = "root";
$pass = "";

try {
    $conn = new PDO("mysql:host=$host;dbname=$db", $user, $pass);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die(json_encode(["status" => 500, "pesan" => "koneksi database gagal: " . $e->getMessage()]));
}