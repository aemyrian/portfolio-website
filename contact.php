<?php
// Contact Form Handler for Ahmed Ayan Portfolio
// This script processes the contact form and sends emails to contact@ahmedayan.com

// Start output buffering to prevent header issues
ob_start();

// Modern PHP sanitization function
function sanitize_string($input) {
    return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
}

// Check if form was submitted via POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Sanitize and validate input data using modern methods
    $name = sanitize_string($_POST["name"] ?? '');
    $email = filter_var(trim($_POST["email"] ?? ''), FILTER_SANITIZE_EMAIL);
    $subject = sanitize_string($_POST["subject"] ?? '');
    $message = sanitize_string($_POST["message"] ?? '');
    
    // Validate required fields
    $errors = [];
    
    if (empty($name)) {
        $errors[] = "Name is required.";
    }
    
    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = "A valid email address is required.";
    }
    
    if (empty($subject)) {
        $errors[] = "Subject is required.";
    }
    
    if (empty($message)) {
        $errors[] = "Message is required.";
    }
    
    // Basic spam protection
    if (!empty($_POST['honeypot'])) {
        $errors[] = "Spam detected.";
    }
    
    // If no errors, proceed with sending email
    if (empty($errors)) {
        
        // Email configuration
        $to = "contact@ahmedayan.com";
        $email_subject = "Portfolio Contact Form: " . $subject;
        
        // Create email body
        $email_body = "You have received a new message from your portfolio contact form.\n\n";
        $email_body .= "Here are the details:\n\n";
        $email_body .= "Name: " . $name . "\n";
        $email_body .= "Email: " . $email . "\n";
        $email_body .= "Subject: " . $subject . "\n\n";
        $email_body .= "Message:\n" . $message . "\n\n";
        $email_body .= "---\n";
        $email_body .= "This message was sent from your portfolio website.\n";
        $email_body .= "Date: " . date('Y-m-d H:i:s') . "\n";
        $email_body .= "IP Address: " . ($_SERVER['REMOTE_ADDR'] ?? 'Unknown') . "\n";
        
        // Email headers
        $headers = "From: Portfolio Form <noreply@ahmedayan.com>\r\n";
        $headers .= "Reply-To: " . $name . " <" . $email . ">\r\n";
        $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $headers .= "X-Mailer: Ahmed Ayan Portfolio\r\n";
        $headers .= "X-Priority: 3\r\n";
        
        // Send email
        try {
            if (mail($to, $email_subject, $email_body, $headers)) {
                // Success response
                $response = [
                    'status' => 'success',
                    'message' => 'Thank you! Your message has been sent successfully. I will get back to you soon.'
                ];
            } else {
                // Email sending failed
                $response = [
                    'status' => 'error',
                    'message' => 'Sorry, there was an error sending your message. Please try again or contact me directly at contact@ahmedayan.com'
                ];
            }
        } catch (Exception $e) {
            $response = [
                'status' => 'error',
                'message' => 'Sorry, there was an error sending your message. Please try again later.'
            ];
        }
        
    } else {
        // Validation errors
        $response = [
            'status' => 'error',
            'message' => 'Please fix the following errors: ' . implode(' ', $errors)
        ];
    }
    
} else {
    // Not a POST request
    $response = [
        'status' => 'error',
        'message' => 'Invalid request method.'
    ];
}

// Clear any output buffer content
ob_clean();

// Return JSON response for AJAX requests
if (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest') {
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}

// For regular form submissions, redirect back with message
$message = urlencode($response['message']);
$status = $response['status'];

// Redirect back to the contact section with status
header("Location: index.html#contact?status=$status&message=$message");
exit;
?> 