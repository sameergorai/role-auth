<?php
// ===============================
// LOCAL APACHE REGISTER API
// ===============================

// -------------------------------
// CORS CONFIGURATION (LOCAL)
// -------------------------------
$allowed_origin = "http://localhost:3000";  // Match your Next.js URL

header("Access-Control-Allow-Origin: $allowed_origin");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// -------------------------------
// DATABASE CONFIG (LOCAL XAMPP)
// -------------------------------
$host = "localhost";
$db_name = "test";   // Change to your actual DB name
$username = "root";
$password_db = "";

// -------------------------------
// ALLOW ONLY POST
// -------------------------------
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method."]);
    exit;
}

// -------------------------------
// READ JSON INPUT
// -------------------------------
$input = json_decode(file_get_contents("php://input"), true);

$full_name = trim($input['full_name'] ?? '');
$email     = trim(strtolower($input['email'] ?? ''));
$phone     = trim($input['phone'] ?? '');
$password  = trim($input['password'] ?? '');
$role      = trim($input['role'] ?? 'student'); // Default to student

if (empty($full_name) || empty($phone) || empty($password)) {
    echo json_encode(["success" => false, "message" => "Name, Phone, and Password are required."]);
    exit;
}

// -------------------------------
// DATABASE CONNECTION & INSERTION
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

    // 1. Check if Phone Number already exists
    $checkStmt = $pdo->prepare("SELECT id FROM paidstudent WHERE phone = ? LIMIT 1");
    $checkStmt->execute([$phone]);
    
    if ($checkStmt->fetch()) {
        echo json_encode(["success" => false, "message" => "This phone number is already registered."]);
        exit;
    }

    // 2. Hash the Password 
    // Uses the strongest available algorithm (bcrypt by default)
    // This perfectly matches your login script's password_verify()
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);

    // 3. Insert new user into paidstudent table
    // approval_status is set to 'pending' by default based on your previous structures
    $insertStmt = $pdo->prepare("
        INSERT INTO paidstudent (full_name, email, phone, password, user_type, approval_status) 
        VALUES (:full_name, :email, :phone, :password, :user_type, 'pending')
    ");

    $insertStmt->execute([
        ':full_name' => $full_name,
        ':email'     => $email,
        ':phone'     => $phone,
        ':password'  => $hashed_password,
        ':user_type' => $role
    ]);

    // 4. Success Response
    echo json_encode([
        "success" => true,
        "message" => "Account created successfully."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false, 
        "message" => "Database error: " . $e->getMessage() 
    ]);
}
?>