<?php
/**
 * PestGuard Pro - Email Handler
 * Secure email handler for contact form using PHPMailer on shared hosting
 * PHP 8.1+ compatible
 */

// Security headers
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

// Disable error display in production
if (!defined('DEVELOPMENT')) {
    ini_set('display_errors', 0);
    error_reporting(0);
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
    exit;
}

// Rate limiting check
if (!checkRateLimit()) {
    http_response_code(429);
    echo json_encode([
        'status' => 'error', 
        'message' => 'Too many requests. Please wait a moment before trying again.'
    ]);
    logRequest('RATE_LIMITED', 'Rate limit exceeded');
    exit;
}

// CSRF protection (basic origin/referer check)
if (!validateOrigin()) {
    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'Request not allowed']);
    logRequest('CSRF_BLOCKED', 'Invalid origin/referer');
    exit;
}

// Load PHPMailer
require_once 'phpmailer/src/Exception.php';
require_once 'phpmailer/src/PHPMailer.php';
require_once 'phpmailer/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

// Load configuration
$config = loadConfiguration();

// Validate and sanitize input
$validationResult = validateInput($_POST);
if (!$validationResult['valid']) {
    http_response_code(422);
    echo json_encode([
        'status' => 'error', 
        'message' => $validationResult['message']
    ]);
    logRequest('VALIDATION_FAILED', $validationResult['message']);
    exit;
}

$formData = $validationResult['data'];

// Send email
try {
    $emailSent = sendEmail($config, $formData);
    
    if ($emailSent) {
        http_response_code(200);
        echo json_encode(['status' => 'success']);
        logRequest('SUCCESS', 'Email sent successfully');
    } else {
        throw new Exception('Email sending failed');
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error', 
        'message' => 'We could not send your message right now. Please call us.'
    ]);
    logRequest('EMAIL_FAILED', 'PHPMailer error: ' . $e->getMessage());
}

/**
 * Load SMTP configuration from environment or config file
 */
function loadConfiguration() {
    $config = [];
    
    // Try environment variables first
    $envVars = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'FROM_EMAIL', 'FROM_NAME', 'TO_EMAIL'];
    $hasEnvConfig = true;
    
    foreach ($envVars as $var) {
        $value = getenv($var);
        if ($value === false) {
            $hasEnvConfig = false;
            break;
        }
        $config[strtolower($var)] = $value;
    }
    
    // Fall back to config file if environment variables not set
    if (!$hasEnvConfig && file_exists('config.php')) {
        include 'config.php';
        $config = [
            'smtp_host' => $smtpHost ?? 'smtp.hostinger.com',
            'smtp_port' => $smtpPort ?? 465,
            'smtp_user' => $smtpUser ?? '',
            'smtp_pass' => $smtpPass ?? '',
            'from_email' => $fromEmail ?? '',
            'from_name' => $fromName ?? 'PestGuard Pro',
            'to_email' => $toEmail ?? ''
        ];
    }
    
    return $config;
}

/**
 * Validate and sanitize form input
 */
function validateInput($post) {
    $required = ['fullName', 'email', 'postcode', 'serviceType', 'message', 'consent'];
    $errors = [];
    $data = [];
    
    // Check required fields
    foreach ($required as $field) {
        if (!isset($post[$field]) || trim($post[$field]) === '') {
            $errors[] = ucfirst(str_replace(['_', 'Name'], [' ', ' name'], $field)) . ' is required';
        }
    }
    
    if (!empty($errors)) {
        return [
            'valid' => false,
            'message' => 'Please fill in all required fields: ' . implode(', ', $errors)
        ];
    }
    
    // Sanitize and validate specific fields
    $data['fullName'] = htmlspecialchars(trim($post['fullName']), ENT_QUOTES, 'UTF-8');
    $data['email'] = filter_var(trim($post['email']), FILTER_VALIDATE_EMAIL);
    $data['phone'] = isset($post['phone']) ? htmlspecialchars(trim($post['phone']), ENT_QUOTES, 'UTF-8') : '';
    $data['postcode'] = htmlspecialchars(trim($post['postcode']), ENT_QUOTES, 'UTF-8');
    $data['serviceType'] = htmlspecialchars(trim($post['serviceType']), ENT_QUOTES, 'UTF-8');
    $data['preferredDate'] = isset($post['preferredDate']) ? htmlspecialchars(trim($post['preferredDate']), ENT_QUOTES, 'UTF-8') : '';
    $data['message'] = htmlspecialchars(trim($post['message']), ENT_QUOTES, 'UTF-8');
    $data['consent'] = $post['consent'];
    
    // Validate email format
    if (!$data['email']) {
        return [
            'valid' => false,
            'message' => 'Please enter a valid email address'
        ];
    }
    
    // Validate postcode (Australian format)
    if (!preg_match('/^\d{4}$/', $data['postcode'])) {
        return [
            'valid' => false,
            'message' => 'Please enter a valid 4-digit postcode'
        ];
    }
    
    // Validate consent
    if (!in_array($data['consent'], ['on', 'true', '1'])) {
        return [
            'valid' => false,
            'message' => 'Please agree to our terms and privacy policy'
        ];
    }
    
    return [
        'valid' => true,
        'data' => $data
    ];
}

/**
 * Send email using PHPMailer
 */
function sendEmail($config, $formData) {
    $mail = new PHPMailer(true);
    
    try {
        // SMTP configuration
        $mail->isSMTP();
        $mail->Host = $config['smtp_host'];
        $mail->SMTPAuth = true;
        $mail->Username = $config['smtp_user'];
        $mail->Password = $config['smtp_pass'];
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port = (int)$config['smtp_port'];
        
        // Email settings
        $mail->setFrom($config['from_email'], $config['from_name']);
        $mail->addAddress($config['to_email']);
        $mail->addReplyTo($formData['email'], $formData['fullName']);
        
        // Content
        $mail->isHTML(true);
        $mail->Subject = 'New enquiry from website';
        $mail->Body = generateHtmlBody($formData);
        $mail->AltBody = generateTextBody($formData);
        
        $mail->send();
        return true;
        
    } catch (Exception $e) {
        error_log('PHPMailer Error: ' . $mail->ErrorInfo);
        throw $e;
    }
}

/**
 * Generate HTML email body
 */
function generateHtmlBody($data) {
    $serviceTypes = [
        'general-pest' => 'General Pest Control',
        'termite' => 'Termite Treatment', 
        'spider' => 'Spider Control',
        'ant' => 'Ant Control',
        'cockroach' => 'Cockroach Control',
        'rodent' => 'Rodent Control',
        'wasp' => 'Wasp & Bee Removal',
        'flea' => 'Flea Treatment'
    ];
    
    $serviceDisplay = $serviceTypes[$data['serviceType']] ?? ucfirst(str_replace('-', ' ', $data['serviceType']));
    
    return '
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; background: #f9f9f9; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: white; }
            .field-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .field-table td { padding: 10px; border-bottom: 1px solid #eee; }
            .field-table td:first-child { font-weight: bold; width: 150px; color: #555; }
            .message-box { background: #f8f9fa; padding: 15px; border-left: 4px solid #2563eb; margin: 20px 0; }
            .footer { background: #374151; color: #d1d5db; padding: 15px; text-align: center; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>New Service Inquiry</h1>
                <p>PestGuard Pro - Professional Pest Control</p>
            </div>
            
            <div class="content">
                <h2>Customer Details</h2>
                <table class="field-table">
                    <tr><td>Full Name:</td><td>' . $data['fullName'] . '</td></tr>
                    <tr><td>Email:</td><td><a href="mailto:' . $data['email'] . '">' . $data['email'] . '</a></td></tr>
                    <tr><td>Phone:</td><td>' . ($data['phone'] ?: 'Not provided') . '</td></tr>
                    <tr><td>Postcode:</td><td>' . $data['postcode'] . '</td></tr>
                    <tr><td>Service Type:</td><td><strong>' . $serviceDisplay . '</strong></td></tr>
                    <tr><td>Preferred Date:</td><td>' . ($data['preferredDate'] ?: 'Not specified') . '</td></tr>
                </table>
                
                ' . ($data['message'] ? '<div class="message-box">
                    <h3>Customer Message:</h3>
                    <p>' . nl2br($data['message']) . '</p>
                </div>' : '') . '
                
                <p><strong>Next Steps:</strong></p>
                <ul>
                    <li>Contact customer within 2 hours during business hours</li>
                    <li>Confirm service details and location accessibility</li>
                    <li>Schedule inspection or treatment</li>
                    <li>Send quote if required</li>
                </ul>
            </div>
            
            <div class="footer">
                <p><strong>PestGuard Pro</strong> - Professional Pest Control Services</p>
                <p>Inquiry submitted: ' . date('l, F j, Y \a\t g:i A') . '</p>
            </div>
        </div>
    </body>
    </html>';
}

/**
 * Generate plain text email body
 */
function generateTextBody($data) {
    $serviceTypes = [
        'general-pest' => 'General Pest Control',
        'termite' => 'Termite Treatment', 
        'spider' => 'Spider Control',
        'ant' => 'Ant Control',
        'cockroach' => 'Cockroach Control',
        'rodent' => 'Rodent Control',
        'wasp' => 'Wasp & Bee Removal',
        'flea' => 'Flea Treatment'
    ];
    
    $serviceDisplay = $serviceTypes[$data['serviceType']] ?? ucfirst(str_replace('-', ' ', $data['serviceType']));
    
    $text = "NEW SERVICE INQUIRY - PESTGUARD PRO\n\n";
    $text .= "Customer Details:\n";
    $text .= "- Full Name: " . $data['fullName'] . "\n";
    $text .= "- Email: " . $data['email'] . "\n";
    $text .= "- Phone: " . ($data['phone'] ?: 'Not provided') . "\n";
    $text .= "- Postcode: " . $data['postcode'] . "\n";
    $text .= "- Service Type: " . $serviceDisplay . "\n";
    $text .= "- Preferred Date: " . ($data['preferredDate'] ?: 'Not specified') . "\n\n";
    
    if ($data['message']) {
        $text .= "Customer Message:\n" . $data['message'] . "\n\n";
    }
    
    $text .= "Next Steps:\n";
    $text .= "- Contact customer within 2 hours during business hours\n";
    $text .= "- Confirm service details and location accessibility\n";
    $text .= "- Schedule inspection or treatment\n";
    $text .= "- Send quote if required\n\n";
    
    $text .= "Inquiry submitted: " . date('l, F j, Y \a\t g:i A') . "\n";
    $text .= "PestGuard Pro - Professional Pest Control Services";
    
    return $text;
}

/**
 * Simple file-based rate limiting
 */
function checkRateLimit() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $rateFile = 'logs/rate_' . md5($ip) . '.txt';
    $maxRequests = 5;
    $timeWindow = 60; // seconds
    
    // Ensure logs directory exists
    if (!is_dir('logs')) {
        @mkdir('logs', 0755, true);
    }
    
    $now = time();
    $requests = [];
    
    // Read existing requests
    if (file_exists($rateFile)) {
        $content = file_get_contents($rateFile);
        if ($content) {
            $requests = json_decode($content, true) ?: [];
        }
    }
    
    // Filter out old requests
    $requests = array_filter($requests, function($timestamp) use ($now, $timeWindow) {
        return ($now - $timestamp) < $timeWindow;
    });
    
    // Check if limit exceeded
    if (count($requests) >= $maxRequests) {
        return false;
    }
    
    // Add current request
    $requests[] = $now;
    
    // Save updated requests
    @file_put_contents($rateFile, json_encode($requests));
    
    return true;
}

/**
 * Basic CSRF protection via origin/referer check
 */
function validateOrigin() {
    $allowedHosts = [
        $_SERVER['HTTP_HOST'] ?? '',
        'idkwhatisyourname.com',
        'www.idkwhatisyourname.com',
        'localhost',
        '127.0.0.1',
        '0.0.0.0'
    ];
    
    // Get origin or referer
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    
    if (!$origin && !$referer) {
        return true; // Allow requests without origin/referer
    }
    
    $checkUrl = $origin ?: $referer;
    $parsedUrl = parse_url($checkUrl);
    $host = $parsedUrl['host'] ?? '';
    
    // Check if host is allowed
    foreach ($allowedHosts as $allowedHost) {
        if ($host === $allowedHost || str_ends_with($host, '.' . $allowedHost)) {
            return true;
        }
    }
    
    return false;
}

/**
 * Log requests to file
 */
function logRequest($status, $details = '') {
    $logDir = 'logs';
    if (!is_dir($logDir)) {
        @mkdir($logDir, 0755, true);
    }
    
    $logFile = $logDir . '/requests.log';
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $timestamp = date('Y-m-d H:i:s');
    $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
    
    $logEntry = sprintf(
        "[%s] IP: %s | Status: %s | Details: %s | UA: %s\n",
        $timestamp,
        $ip,
        $status,
        $details,
        substr($userAgent, 0, 100)
    );
    
    @file_put_contents($logFile, $logEntry, FILE_APPEND | LOCK_EX);
}
?>