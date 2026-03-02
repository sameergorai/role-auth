<?php

session_set_cookie_params([
    'lifetime' => 86400,      // 24 hours
    'path' => '/',
    'domain' => '',
    'secure' => false,       
    'httponly' => true,       
    'samesite' => 'Lax'
]);

session_start();

// -------------------------------
// CORS CONFIGURATION
// -------------------------------
$allowed_origin = "http://localhost:3000"; // Change to your frontend URL in production

header("Access-Control-Allow-Origin: $allowed_origin");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// -------------------------------
// ALLOW ONLY POST METHOD
// -------------------------------
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method."]);
    exit;
}

// -------------------------------
// DATABASE CONFIGURATION
// -------------------------------
$host = "localhost";
$db_name = "test";
$username = "root";
$password_db = "";

// -------------------------------
// READ & SANITIZE INPUT
// -------------------------------
$input = json_decode(file_get_contents("php://input"), true);

$phone    = trim($input['phone'] ?? '');
$password = trim($input['password'] ?? '');
$role     = trim($input['role'] ?? '');

if (empty($phone) || empty($password) || empty($role)) {
    echo json_encode(["success" => false, "message" => "Phone, Password, and Role are required."]);
    exit;
}

// -------------------------------
// PROCESS LOGIN
// -------------------------------
try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$db_name;charset=utf8mb4",
        $username,
        $password_db,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );

    // Fetch user by phone number
    $stmt = $pdo->prepare("
        SELECT id, full_name, email, phone, password, course_name, user_type, approval_status 
        FROM paidstudent 
        WHERE phone = ? 
        LIMIT 1
    ");
    $stmt->execute([$phone]);
    $user = $stmt->fetch();

    // 1. Check if user exists
    if (!$user) {
        echo json_encode(["success" => false, "message" => "Mobile number not registered."]);
        exit;
    }

    // 2. Verify the hashed password
    if (!password_verify($password, $user['password'])) {
        echo json_encode(["success" => false, "message" => "Incorrect password."]);
        exit;
    }

    // 3. Verify the role matches
    if ($user['user_type'] !== $role) {
        echo json_encode(["success" => false, "message" => "Incorrect role selected. You are registered as a " . ucfirst($user['user_type']) . "."]);
        exit;
    }

    // 4. Verify account approval status
    if ($user['approval_status'] !== 'approved') {
        echo json_encode(["success" => false, "message" => "Your account is pending admin approval."]);
        exit;
    }

    // 5. Establish secure session
    $_SESSION['user_id']   = $user['id'];
    $_SESSION['role']      = $user['user_type'];
    $_SESSION['logged_in'] = true;

    // Optional frontend hint cookie (Not for secure auth, just for UI checks)
    setcookie("user_logged", "true", time() + 86400, "/", "", false, false);

    // 6. Return success response with safe user data (Exclude password)
    echo json_encode([
        "success" => true,
        "message" => "Login successful.",
        "user" => [
            "id" => $user['id'],
            "name" => $user['full_name'],
            "email" => $user['email'],
            "phone" => $user['phone'],
            "course" => $user['course_name'],
            "role" => $user['user_type']
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    error_log("Login Error: " . $e->getMessage()); // Log error internally
    echo json_encode(["success" => false, "message" => "Server error. Please try again later."]);
}
?>