// Form validation functionality for PestGuard Pro website
// Handles real-time validation, ARIA live regions, and form submissions

class FormValidator {
    constructor(formSelector) {
        this.form = document.querySelector(formSelector);
        this.errors = {};
        this.isSubmitting = false;
        
        if (this.form) {
            this.init();
        }
    }
    
    init() {
        this.setupEventListeners();
        this.setupARIARegions();
    }
    
    setupEventListeners() {
        // Real-time validation on input/blur events
        const inputs = this.form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            // Validate on blur (when user leaves field)
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            // Clear errors on input (as user types)
            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
            
            // Special handling for checkboxes
            if (input.type === 'checkbox') {
                input.addEventListener('change', () => {
                    this.validateField(input);
                });
            }
        });
        
        // Form submission
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }
    
    setupARIARegions() {
        // Ensure form status has proper ARIA attributes
        const statusElement = this.form.querySelector('.form-status');
        if (statusElement && !statusElement.hasAttribute('aria-live')) {
            statusElement.setAttribute('aria-live', 'assertive');
            statusElement.setAttribute('aria-atomic', 'true');
        }
    }
    
    validateField(field) {
        const fieldName = field.name;
        const value = field.value.trim();
        const fieldType = field.type;
        const isRequired = field.hasAttribute('required');
        
        // Clear previous error
        delete this.errors[fieldName];
        
        // Required field validation
        if (isRequired && !value) {
            this.setFieldError(field, 'This field is required');
            return false;
        }
        
        // Skip further validation if field is empty and not required
        if (!value && !isRequired) {
            this.clearFieldError(field);
            return true;
        }
        
        // Specific field validations
        switch (fieldName) {
            case 'fullName':
                return this.validateName(field, value);
                
            case 'phone':
                return this.validatePhone(field, value);
                
            case 'email':
                return this.validateEmail(field, value);
                
            case 'postcode':
                return this.validatePostcode(field, value);
                
            case 'serviceType':
                return this.validateServiceType(field, value);
                
            case 'preferredDate':
                return this.validateDate(field, value);
                
            case 'consent':
                return this.validateConsent(field);
                
            default:
                this.clearFieldError(field);
                return true;
        }
    }
    
    validateName(field, value) {
        // Name should be at least 2 characters and contain only letters, spaces, hyphens, and apostrophes
        const namePattern = /^[a-zA-Z\s\-']{2,50}$/;
        
        if (value.length < 2) {
            this.setFieldError(field, 'Name must be at least 2 characters long');
            return false;
        }
        
        if (value.length > 50) {
            this.setFieldError(field, 'Name must be less than 50 characters');
            return false;
        }
        
        if (!namePattern.test(value)) {
            this.setFieldError(field, 'Name can only contain letters, spaces, hyphens, and apostrophes');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    validatePhone(field, value) {
        // Australian phone number validation
        // Remove all non-digit characters for validation
        const digitsOnly = value.replace(/\D/g, '');
        
        if (digitsOnly.length < 10) {
            this.setFieldError(field, 'Please enter a valid Australian phone number');
            return false;
        }
        
        // Australian mobile numbers start with 04 or landline with area codes
        const mobilePattern = /^04\d{8}$/;
        const landlinePattern = /^0[2378]\d{8}$/;
        const tollFreePattern = /^1[38]\d{8}$/;
        
        if (!mobilePattern.test(digitsOnly) && !landlinePattern.test(digitsOnly) && !tollFreePattern.test(digitsOnly)) {
            this.setFieldError(field, 'Please enter a valid Australian phone number');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    validateEmail(field, value) {
        // Comprehensive email validation
        const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        
        if (!emailPattern.test(value)) {
            this.setFieldError(field, 'Please enter a valid email address');
            return false;
        }
        
        if (value.length > 254) {
            this.setFieldError(field, 'Email address is too long');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    validatePostcode(field, value) {
        // Australian postcode validation (4 digits)
        const postcodePattern = /^\d{4}$/;
        
        if (!postcodePattern.test(value)) {
            this.setFieldError(field, 'Please enter a valid 4-digit Australian postcode');
            return false;
        }
        
        // Basic range check for Australian postcodes (1000-9999)
        const postcodeNum = parseInt(value);
        if (postcodeNum < 1000 || postcodeNum > 9999) {
            this.setFieldError(field, 'Please enter a valid Australian postcode');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    validateServiceType(field, value) {
        if (!value) {
            this.setFieldError(field, 'Please select a service type');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    validateDate(field, value) {
        if (!value) {
            // Date is optional, so no error if empty
            this.clearFieldError(field);
            return true;
        }
        
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            this.setFieldError(field, 'Please select a date from today onwards');
            return false;
        }
        
        // Check if date is too far in the future (e.g., more than 6 months)
        const sixMonthsFromNow = new Date();
        sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
        
        if (selectedDate > sixMonthsFromNow) {
            this.setFieldError(field, 'Please select a date within the next 6 months');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    validateConsent(field) {
        if (!field.checked) {
            this.setFieldError(field, 'You must agree to receive communications to proceed');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    setFieldError(field, message) {
        const fieldName = field.name;
        this.errors[fieldName] = message;
        
        // Add error class to field
        field.classList.add('error');
        field.classList.remove('success');
        
        // Update error message
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.setAttribute('aria-live', 'polite');
        }
        
        // Set aria-invalid
        field.setAttribute('aria-invalid', 'true');
        
        // Announce error to screen readers
        this.announceError(field, message);
    }
    
    clearFieldError(field) {
        const fieldName = field.name;
        delete this.errors[fieldName];
        
        // Remove error class from field
        field.classList.remove('error');
        
        // Clear error message
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = '';
        }
        
        // Remove aria-invalid
        field.removeAttribute('aria-invalid');
        
        // Add success class if field has value
        if (field.value.trim()) {
            field.classList.add('success');
        } else {
            field.classList.remove('success');
        }
    }
    
    announceError(field, message) {
        // Create a temporary element to announce the error
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'assertive');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = `Error in ${this.getFieldLabel(field)}: ${message}`;
        
        document.body.appendChild(announcement);
        
        // Remove after announcement
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }
    
    getFieldLabel(field) {
        const label = document.querySelector(`label[for="${field.id}"]`);
        return label ? label.textContent.replace('*', '').trim() : field.name;
    }
    
    validateForm() {
        const inputs = this.form.querySelectorAll('input, select, textarea');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    async handleSubmit() {
        if (this.isSubmitting) return;
        
        // Validate entire form
        const isValid = this.validateForm();
        
        if (!isValid) {
            this.showFormStatus('Please correct the errors above', 'error');
            
            // Focus on first error field
            const firstErrorField = this.form.querySelector('.error');
            if (firstErrorField) {
                firstErrorField.focus();
            }
            
            // Track validation error
            if (typeof trackEvent !== 'undefined') {
                trackEvent('form', 'validation-error', this.form.id);
            }
            
            return;
        }
        
        this.isSubmitting = true;
        this.showFormStatus('Sending your message...', 'loading');
        this.disableForm();
        
        try {
            const formData = this.getFormData();
            const success = await this.submitForm(formData);
            
            if (success) {
                this.showFormStatus('Thank you! We\'ll contact you within 1 business day to schedule your free inspection.', 'success');
                this.resetForm();
                
                // Track successful submission
                if (typeof trackEvent !== 'undefined') {
                    trackEvent('form', 'submit-success', this.form.id);
                }
                
                // Show success toast
                if (typeof showToast !== 'undefined') {
                    showToast('Your pest control inquiry has been sent successfully!', 'success');
                }
            } else {
                throw new Error('Submission failed');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            this.showFormStatus('Sorry, there was a problem sending your message. Please try again or call us directly.', 'error');
            
            // Track submission error
            if (typeof trackEvent !== 'undefined') {
                trackEvent('form', 'submit-error', this.form.id);
            }
        } finally {
            this.isSubmitting = false;
            this.enableForm();
        }
    }
    
    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        // Add timestamp and source
        data.timestamp = new Date().toISOString();
        data.source = 'website';
        data.formId = this.form.id;
        
        return data;
    }
    
    async submitForm(data) {
        // Simulate form submission - in production, this would send to your backend
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simulate 90% success rate
                resolve(Math.random() > 0.1);
            }, 2000);
        });
        
        // Production implementation would look like:
        /*
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            return response.ok;
        } catch (error) {
            console.error('Network error:', error);
            return false;
        }
        */
    }
    
    showFormStatus(message, type) {
        const statusElement = this.form.querySelector('.form-status');
        if (statusElement) {
            statusElement.textContent = message;
            statusElement.className = `form-status ${type}`;
            
            // Announce status change
            statusElement.setAttribute('aria-live', 'assertive');
        }
    }
    
    disableForm() {
        const inputs = this.form.querySelectorAll('input, select, textarea, button');
        inputs.forEach(input => {
            input.disabled = true;
        });
        
        // Add loading state to submit button
        const submitButton = this.form.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.classList.add('loading');
        }
    }
    
    enableForm() {
        const inputs = this.form.querySelectorAll('input, select, textarea, button');
        inputs.forEach(input => {
            input.disabled = false;
        });
        
        // Remove loading state from submit button
        const submitButton = this.form.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.classList.remove('loading');
        }
    }
    
    resetForm() {
        this.form.reset();
        this.errors = {};
        
        // Clear all field states
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.classList.remove('error', 'success');
            input.removeAttribute('aria-invalid');
            
            const errorElement = document.getElementById(`${input.id}-error`);
            if (errorElement) {
                errorElement.textContent = '';
            }
        });
        
        // Clear form status
        const statusElement = this.form.querySelector('.form-status');
        if (statusElement) {
            statusElement.textContent = '';
            statusElement.className = 'form-status';
        }
    }
}

// Enhanced phone number formatting
function formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    
    if (value.length >= 10) {
        // Australian mobile format: 04XX XXX XXX
        if (value.startsWith('04')) {
            value = value.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
        }
        // Australian landline format: 0X XXXX XXXX
        else if (value.startsWith('0') && value.length === 10) {
            value = value.replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');
        }
        // Toll-free format: 1XXX XXX XXX
        else if (value.startsWith('1') && value.length === 10) {
            value = value.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
        }
    }
    
    input.value = value;
}

// Initialize form validators when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize validators for all forms
    const heroFormValidator = new FormValidator('#hero-form');
    const contactFormValidator = new FormValidator('#contact-form');
    
    // Add phone number formatting
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            formatPhoneNumber(this);
        });
    });
    
    // Add postcode formatting
    const postcodeInputs = document.querySelectorAll('input[name="postcode"]');
    postcodeInputs.forEach(input => {
        input.addEventListener('input', function() {
            // Limit to 4 digits
            this.value = this.value.replace(/\D/g, '').substring(0, 4);
        });
    });
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FormValidator, formatPhoneNumber };
}
