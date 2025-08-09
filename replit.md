# PestGuard Pro - Professional Pest Control Website

## Overview

PestGuard Pro is a professional pest control business website serving the Sydney Metro area. This is a modern, responsive one-page application with PHP backend using PHPMailer for email functionality and vanilla HTML, CSS, and JavaScript frontend. The website features a comprehensive contact form with email notifications, location-based service area checking, and local SEO optimization for Australian pest control services.

The application is designed as a single-page website with smooth scrolling navigation between sections: Home, About, Services, Blogs, Locations, and Contact. It emphasizes local SEO with structured data and targets specific Sydney Metro postcodes and suburbs.

## Recent Changes (August 2025)

- **Complete System Integration**: All fixes integrated into main files - form-validation.js updated with comprehensive debugging
- **Email System Deployment Fix**: Fixed CSRF origin validation by adding idkwhatisyourname.com to allowed hosts
- **Enhanced JavaScript**: Added detailed console logging, better error handling, and user feedback improvements
- **File Cleanup**: Removed temporary files, consolidated all fixes into main project files
- **Comprehensive Testing**: Created complete test suite confirming backend works, JavaScript file mismatch identified as deployment issue
- **Complete Website Redesign**: Integrated new professional HTML template with modern design
- **CSS Framework**: Connected custom styles.css and components.css with design tokens
- **Advanced JavaScript Implementation**: Complete overhaul with professional features including:
  - Enhanced navigation with smooth scrolling and mobile menu functionality
  - Testimonials carousel with auto-rotation and dot navigation
  - Services toggle functionality with show/hide animations
  - FAQ accordion with proper accessibility attributes
  - Location filters for Sydney Metro regions
  - Scroll animations with intersection observer
  - Analytics tracking system for user interactions
  - Toast notification system for user feedback
  - Error handling and promise rejection management
  - Utility functions (debounce, throttle) for performance optimization
- **Enhanced Location Checker**: Professional postcode validation system featuring:
  - Comprehensive Sydney Metro postcode database with 8 service regions
  - Real-time postcode validation with auto-formatting
  - Service area detection with appointment availability display
  - Location card highlighting and smooth scrolling to matching areas
  - Animated location filtering with staggered fade-in effects
  - Analytics tracking for postcode checks and filter usage
  - Accessibility support with ARIA live regions
  - Utility methods for service area lookup and nearest location finding
- **Email System**: Confirmed working PHP backend with PHPMailer on live hosting (idkwhatisyourname.com)
- **File Structure**: Organized all assets in static/ folder with proper paths
- **Form Functionality**: Real-time validation, success feedback, and postcode area checking
- **Responsive Design**: Mobile-first approach with hero section, services, and contact forms
- **Icon System**: Implemented Feather Icons with proper initialization
- **Performance Optimization**: Added scroll depth tracking, external link monitoring, and CTA button analytics
- **Accessibility**: Enhanced with proper ARIA attributes and keyboard navigation support
- **Testing Complete**: Frontend and backend fully tested and verified working
- **File Cleanup**: Removed all unnecessary test files and temporary assets

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture
- **Framework**: PHP backend with PHPMailer for shared hosting compatibility
- **Development Server**: PHP built-in server with custom routing (server.php) for local development
- **Email Service**: PHPMailer with SMTP integration for reliable email delivery on Hostinger
- **Form Handling**: Server-side validation, sanitization, and comprehensive error handling
- **Security**: Rate limiting, CSRF protection, input validation, and secure headers
- **Configuration**: Environment variables with config.php fallback for SMTP settings

### Frontend Architecture
- **Technology Stack**: Vanilla HTML5, CSS3, and JavaScript (ES6+)
- **Design System**: Custom CSS with design tokens for consistent theming using CSS custom properties
- **Responsive Design**: Mobile-first approach with CSS Grid and Flexbox
- **Component Structure**: Modular CSS components for forms, cards, and UI elements
- **Icon System**: Feather Icons library for consistent iconography

### Contact Form System
- **Two-Column Layout**: Split between contact form (left) and business information (right) on desktop
- **Comprehensive Fields**: Full name, phone, email, suburb/postcode, service type dropdown, preferred date, message, and consent checkbox
- **Real-Time Validation**: Client-side validation with ARIA live regions for accessibility
- **Server-Side Processing**: Flask route handling form submission with validation and email notifications
- **Location Validation**: Australian postcode validation and service area verification

### Email Notification System
- **SMTP Configuration**: Hostinger SMTP integration for reliable email delivery
- **HTML Email Templates**: Styled email notifications with customer details
- **Template Structure**: Jinja2 templating for email content generation
- **Error Handling**: Comprehensive logging and error management for email failures

### Location Management
- **Service Areas**: Comprehensive mapping of Sydney Metro postcodes organized by regions
- **Postcode Database**: Eastern Suburbs, North Shore, Inner West, Western Sydney, Northern Beaches, Southern Sydney
- **Region-Based Organization**: Logical grouping of postcodes with availability indicators
- **Client-Side Checking**: JavaScript-based postcode validation and service area display

### SEO and Local Search Optimization
- **Structured Data**: JSON-LD schema markup for local business with geographic coordinates
- **Open Graph Tags**: Social media optimization with dynamic URL generation
- **Meta Descriptions**: Search engine optimization targeting pest control keywords
- **Local SEO**: Geographic targeting for Sydney Metro area with specific suburb mentions

### Security and Configuration
- **Environment Variables**: Secure handling of SMTP credentials and session secrets
- **Session Management**: Flask session configuration with configurable secret keys
- **Input Validation**: Both client-side and server-side form validation
- **Error Logging**: Comprehensive logging system for debugging and monitoring

## External Dependencies

### Email Services
- **SMTP Provider**: Hostinger email hosting (smtp.hostinger.com)
- **Flask-Mail**: Python email library for Flask integration
- **Email Templates**: HTML-based email notifications with responsive design

### Frontend Libraries
- **Feather Icons**: Lightweight SVG icon library for UI elements
- **Google Fonts**: Inter font family for consistent typography
- **CSS Framework**: Custom design system with no external CSS frameworks

### Development Tools
- **Python Flask**: Web framework for backend development
- **Jinja2**: Template engine for HTML rendering and email templates
- **Environment Configuration**: Python-dotenv for local development configuration

### Hosting and Deployment
- **Static Assets**: CSS, JavaScript, and image files served via Flask static file handling
- **Template System**: Flask's built-in Jinja2 templating for HTML generation
- **Port Configuration**: Configurable for deployment (default port 5000)