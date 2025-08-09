
<?php
/**
 * Test script to verify email functionality
 */

// Simulate a POST request to test email sending
$_SERVER['REQUEST_METHOD'] = 'POST';
$_SERVER['HTTP_HOST'] = 'localhost:5000';

// Test form data
$_POST = [
    'fullName' => 'Test User',
    'email' => 'test@example.com',
    'phone' => '0412345678',
    'postcode' => '2000',
    'serviceType' => 'general-pest',
    'preferredDate' => '2025-08-15',
    'message' => 'This is a test message to verify email functionality.',
    'consent' => 'on'
];

echo "Testing email functionality...\n\n";
echo "Form data:\n";
print_r($_POST);
echo "\n";

// Include the email handler
ob_start();
include 'send-email.php';
$output = ob_get_clean();

echo "Email handler response:\n";
echo $output . "\n";

// Check if logs were created
if (file_exists('logs/requests.log')) {
    echo "\nLatest log entries:\n";
    $logs = file_get_contents('logs/requests.log');
    $logLines = explode("\n", trim($logs));
    $recentLogs = array_slice($logLines, -3);
    foreach ($recentLogs as $log) {
        if (!empty($log)) {
            echo $log . "\n";
        }
    }
}
?>
