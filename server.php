<?php
/**
 * Simple PHP server for PestGuard Pro
 * Serves the HTML file and handles routing
 */

// Get the requested URI
$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Handle different routes
switch ($request_uri) {
    case '/':
    case '/index.html':
        // Serve the main HTML file
        readfile('index.html');
        break;
    
    case '/send-email':
        // Handle form submissions
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            include 'send-email.php';
        } else {
            http_response_code(405);
            echo 'Method Not Allowed';
        }
        break;
    
    default:
        // Check if it's a static file
        $file_path = ltrim($request_uri, '/');
        
        if (file_exists($file_path) && is_file($file_path)) {
            // Set appropriate content type
            $ext = pathinfo($file_path, PATHINFO_EXTENSION);
            switch ($ext) {
                case 'css':
                    header('Content-Type: text/css');
                    break;
                case 'js':
                    header('Content-Type: application/javascript');
                    break;
                case 'png':
                    header('Content-Type: image/png');
                    break;
                case 'jpg':
                case 'jpeg':
                    header('Content-Type: image/jpeg');
                    break;
                case 'svg':
                    header('Content-Type: image/svg+xml');
                    break;
                case 'ico':
                    header('Content-Type: image/x-icon');
                    break;
                default:
                    header('Content-Type: text/plain');
            }
            
            readfile($file_path);
        } else {
            // 404 - File not found
            http_response_code(404);
            echo '404 - Not Found';
        }
        break;
}
?>