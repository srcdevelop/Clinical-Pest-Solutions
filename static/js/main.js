// Main JavaScript functionality for PestGuard Pro website

// Initialize Feather Icons
document.addEventListener('DOMContentLoaded', function() {
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
    
    initializeNavigation();
    initializeTestimonials();
    initializeServices();
    initializeFAQ();
    initializeLocationFilters();
    initializeScrollAnimations();
    initializeAnalytics();
    initializeFormSubmission();

    // Set minimum date for date inputs to today
    setMinimumDates();
    
    // Mark that smooth scrolling has been initialized
    window.smoothScrollingInitialized = true;
});

// Navigation functionality
function initializeNavigation() {
    const navbar = document.querySelector('.navbar');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            const isOpen = navMenu.classList.contains('open');
            
            if (isOpen) {
                navMenu.classList.remove('open');
                navToggle.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            } else {
                navMenu.classList.add('open');
                navToggle.classList.add('open');
                navToggle.setAttribute('aria-expanded', 'true');
            }
        });
    }
    
    // Close mobile menu when clicking on links
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navToggle.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 80; // Account for fixed navbar
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                    
                    // Track navigation click
                    trackEvent('navigation', 'click', targetId);
                }
            }
        });
    });
    
    // Navbar scroll effect
    let lastScrollY = window.scrollY;
    
    window.addEventListener('scroll', function() {
        const currentScrollY = window.scrollY;
        
        if (navbar) {
            if (currentScrollY > 100) {
                navbar.style.background = 'rgba(255, 255, 255, 0.98)';
                navbar.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1)';
            } else {
                navbar.style.background = 'rgba(255, 255, 255, 0.95)';
                navbar.style.boxShadow = 'none';
            }
        }
        
        lastScrollY = currentScrollY;
    });
}

// Testimonials carousel
function initializeTestimonials() {
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.testimonial-dots .dot');
    let currentTestimonial = 0;
    
    if (testimonials.length === 0) return;
    
    function showTestimonial(index) {
        // Hide all testimonials
        testimonials.forEach(testimonial => {
            testimonial.classList.remove('active');
        });
        
        // Remove active state from all dots
        dots.forEach(dot => {
            dot.classList.remove('active');
        });
        
        // Show current testimonial
        if (testimonials[index]) {
            testimonials[index].classList.add('active');
        }
        
        if (dots[index]) {
            dots[index].classList.add('active');
        }
    }
    
    // Add click events to dots
    dots.forEach((dot, index) => {
        dot.addEventListener('click', function() {
            currentTestimonial = index;
            showTestimonial(currentTestimonial);
            
            // Track testimonial interaction
            trackEvent('testimonial', 'click', `testimonial-${index + 1}`);
        });
    });
    
    // Auto-rotate testimonials every 5 seconds
    setInterval(function() {
        currentTestimonial = (currentTestimonial + 1) % testimonials.length;
        showTestimonial(currentTestimonial);
    }, 5000);
}

// Services toggle functionality
function initializeServices() {
    const toggleButton = document.getElementById('toggle-services');
    const hiddenServices = document.querySelectorAll('.service-card-hidden');
    
    if (!toggleButton || hiddenServices.length === 0) return;
    
    let servicesExpanded = false;
    
    toggleButton.addEventListener('click', function() {
        if (servicesExpanded) {
            // Hide additional services
            hiddenServices.forEach(service => {
                service.classList.remove('show');
                setTimeout(() => {
                    service.style.display = 'none';
                }, 300);
            });
            
            toggleButton.classList.remove('expanded');
            toggleButton.querySelector('.toggle-text').textContent = 'Show More Services';
            servicesExpanded = false;
            
            // Track collapse
            trackEvent('services', 'collapse', 'services-toggle');
        } else {
            // Show additional services
            hiddenServices.forEach((service, index) => {
                service.style.display = 'block';
                setTimeout(() => {
                    service.classList.add('show');
                }, index * 100); // Stagger animations
            });
            
            toggleButton.classList.add('expanded');
            toggleButton.querySelector('.toggle-text').textContent = 'Show Less Services';
            servicesExpanded = true;
            
            // Track expansion
            trackEvent('services', 'expand', 'services-toggle');
        }
    });
    
    // Add click events to service booking buttons
    const bookingButtons = document.querySelectorAll('.service-card .btn-primary');
    bookingButtons.forEach((button, index) => {
        button.addEventListener('click', function() {
            // Scroll to contact form
            const contactForm = document.getElementById('hero-form');
            if (contactForm) {
                contactForm.scrollIntoView({ behavior: 'smooth' });
                
                // Pre-fill service type if possible
                const serviceCard = this.closest('.service-card');
                const serviceTitle = serviceCard.querySelector('h3').textContent;
                const serviceSelect = document.getElementById('serviceType');
                
                if (serviceSelect) {
                    // Map service titles to select options
                    const serviceMap = {
                        'General Pest Control': 'general-pest',
                        'Termite Treatment': 'termite',
                        'Spider Control': 'spider',
                        'Ant Control': 'ant',
                        'Cockroach Control': 'cockroach',
                        'Rodent Control': 'rodent',
                        'Wasp & Bee Removal': 'wasp',
                        'Flea Treatment': 'flea'
                    };
                    
                    const serviceValue = serviceMap[serviceTitle];
                    if (serviceValue) {
                        serviceSelect.value = serviceValue;
                    }
                }
            }
            
            // Track booking button click
            trackEvent('cta', 'click', `book-${index + 1}`);
        });
    });
}

// FAQ accordion functionality
function initializeFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const faqAnswer = faqItem.querySelector('.faq-answer');
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            
            // Close all other FAQ items
            faqQuestions.forEach(otherQuestion => {
                if (otherQuestion !== this) {
                    otherQuestion.setAttribute('aria-expanded', 'false');
                    const otherAnswer = otherQuestion.parentElement.querySelector('.faq-answer');
                    otherAnswer.classList.remove('open');
                }
            });
            
            // Toggle current FAQ item
            if (isExpanded) {
                this.setAttribute('aria-expanded', 'false');
                faqAnswer.classList.remove('open');
            } else {
                this.setAttribute('aria-expanded', 'true');
                faqAnswer.classList.add('open');
                
                // Track FAQ interaction
                const questionText = this.querySelector('span').textContent;
                trackEvent('faq', 'open', questionText);
            }
        });
    });
}

// Location filters functionality
function initializeLocationFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const locationCards = document.querySelectorAll('.location-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active filter button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter location cards
            locationCards.forEach(card => {
                const region = card.getAttribute('data-region');
                
                if (filter === 'all' || region === filter) {
                    card.classList.remove('hidden');
                    card.style.display = 'block';
                } else {
                    card.classList.add('hidden');
                    card.style.display = 'none';
                }
            });
            
            // Track filter usage
            trackEvent('location-filter', 'click', filter);
        });
    });
}

// Scroll animations
function initializeScrollAnimations() {
    // Skip animations if user prefers reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, observerOptions);
    
    // Add scroll reveal to various elements
    const revealElements = document.querySelectorAll(`
        .about-card,
        .service-card,
        .blog-card,
        .location-card,
        .plan-card,
        .contact-info-card
    `);
    
    revealElements.forEach(element => {
        element.classList.add('scroll-reveal');
        observer.observe(element);
    });
}

// Set minimum dates for date inputs
function setMinimumDates() {
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    
    dateInputs.forEach(input => {
        input.setAttribute('min', today);
    });
}

// Analytics tracking
function initializeAnalytics() {
    // Track page view
    trackEvent('page', 'view', 'home');
    
    // Track scroll depth
    let maxScrollPercentage = 0;
    
    window.addEventListener('scroll', function() {
        const scrollPercentage = Math.round((window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100);
        
        if (scrollPercentage > maxScrollPercentage) {
            maxScrollPercentage = scrollPercentage;
            
            // Track scroll milestones
            if (maxScrollPercentage >= 25 && maxScrollPercentage < 50) {
                trackEvent('scroll', 'depth', '25');
            } else if (maxScrollPercentage >= 50 && maxScrollPercentage < 75) {
                trackEvent('scroll', 'depth', '50');
            } else if (maxScrollPercentage >= 75 && maxScrollPercentage < 90) {
                trackEvent('scroll', 'depth', '75');
            } else if (maxScrollPercentage >= 90) {
                trackEvent('scroll', 'depth', '90');
            }
        }
    });
    
    // Track external link clicks
    const externalLinks = document.querySelectorAll('a[href^="http"], a[href^="mailto:"], a[href^="tel:"]');
    
    externalLinks.forEach(link => {
        link.addEventListener('click', function() {
            const href = this.getAttribute('href');
            
            if (href.startsWith('mailto:')) {
                trackEvent('contact', 'email-click', href);
            } else if (href.startsWith('tel:')) {
                trackEvent('contact', 'phone-click', href);
            } else {
                trackEvent('external-link', 'click', href);
            }
        });
    });
    
    // Track CTA button clicks
    const ctaButtons = document.querySelectorAll('.btn-primary');
    
    ctaButtons.forEach((button, index) => {
        button.addEventListener('click', function() {
            const buttonText = this.textContent.trim();
            trackEvent('cta', 'click', buttonText);
        });
    });
}

// Handle contact form submission
async function initializeFormSubmission() {
    const form = document.getElementById('hero-form');
    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form)
            });
            const data = await response.json();

            if (response.ok && data.status === 'success') {
                form.reset();
                if (typeof showToast === 'function') {
                    showToast('Your pest control inquiry has been sent successfully!', 'success');
                }
                trackEvent('form', 'submit', 'success');
            } else {
                const message = data.message || 'An error occurred while sending your message.';
                throw new Error(message);
            }
        } catch (error) {
            if (typeof showToast === 'function') {
                showToast(error.message || 'We could not send your message right now. Please call us.', 'error');
            }
            trackEvent('form', 'submit', 'error');
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
}

// Generic event tracking function
function trackEvent(category, action, label) {
    // This would integrate with your analytics platform
    console.log('Analytics Event:', { category, action, label });
    
    // Example Google Analytics 4 integration:
    if (typeof gtag !== 'undefined') {
        gtag('event', action, {
            event_category: category,
            event_label: label
        });
    }
    
    // Example Facebook Pixel integration:
    if (typeof fbq !== 'undefined') {
        fbq('track', 'CustomEvent', {
            category: category,
            action: action,
            label: label
        });
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Show toast notification
function showToast(message, type = 'success', duration = 5000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    toast.innerHTML = `
        <div class="toast-header">
            <h4 class="toast-title">${type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Notice'}</h4>
            <button class="toast-close" aria-label="Close notification">
                <i data-feather="x"></i>
            </button>
        </div>
        <p class="toast-body">${message}</p>
    `;
    
    document.body.appendChild(toast);
    
    // Replace feather icons in toast
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Add close event
    const closeButton = toast.querySelector('.toast-close');
    closeButton.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => document.body.removeChild(toast), 300);
    });
    
    // Auto-hide after duration
    setTimeout(() => {
        if (document.body.contains(toast)) {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }
    }, duration);
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    trackEvent('error', 'javascript', e.error.message);
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    trackEvent('error', 'promise-rejection', e.reason.toString());
});

function toggleMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    
    navToggle.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('active');
    document.body.classList.toggle('nav-open');
}

function closeMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.classList.remove('nav-open');
    }
}

function updateNavbarBackground() {
    const navbar = document.querySelector('.navbar');
    const scrolled = window.scrollY > 50;
    
    navbar.classList.toggle('scrolled', scrolled);
}

// Smooth scrolling for anchor links
function initializeSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(event) {
            const href = this.getAttribute('href');
            
            // Skip if it's just "#"
            if (href === '#') {
                event.preventDefault();
                return;
            }
            
            const target = document.querySelector(href);
            
            if (target) {
                event.preventDefault();
                closeMobileMenu(); // Close mobile menu if open
                
                // Get navbar height dynamically
                const navbar = document.querySelector('.navbar');
                const navbarHeight = navbar ? navbar.offsetHeight : 70;
                
                // Calculate target position with proper offset
                const targetPosition = target.offsetTop - navbarHeight - 30;
                
                console.log(`Scrolling to ${href}, target found at position: ${target.offsetTop}, navbar height: ${navbarHeight}, final position: ${targetPosition}`);
                
                // Smooth scroll to target
                window.scrollTo({
                    top: Math.max(0, targetPosition),
                    behavior: 'smooth'
                });
                
                // Update URL hash after scrolling
                setTimeout(() => {
                    if (href !== '#home') {
                        history.pushState(null, null, href);
                    }
                }, 1000);
            } else {
                console.log(`Target not found for ${href}`);
            }
        });
    });
    
    // Handle direct hash navigation (e.g., URL with #section)
    if (window.location.hash) {
        setTimeout(() => {
            const target = document.querySelector(window.location.hash);
            if (target) {
                const navbar = document.querySelector('.navbar');
                const navbarHeight = navbar ? navbar.offsetHeight : 70;
                const targetPosition = target.offsetTop - navbarHeight - 30;
                
                window.scrollTo({
                    top: Math.max(0, targetPosition),
                    behavior: 'smooth'
                });
            }
        }, 100);
    }
}

// Scroll reveal animation
function initializeScrollReveal() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements that should animate in
    const animateElements = document.querySelectorAll('.scroll-reveal');
    animateElements.forEach(element => {
        observer.observe(element);
    });
    
    // Add scroll-reveal class to service cards, blog cards, etc.
    const autoRevealSelectors = [
        '.service-card',
        '.blog-card',
        '.trust-point',
        '.stat-item',
        '.location-region'
    ];
    
    autoRevealSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((element, index) => {
            element.classList.add('scroll-reveal');
            element.style.transitionDelay = `${index * 0.1}s`;
            observer.observe(element);
        });
    });
}

// Scroll effects
function initializeScrollEffects() {
    let ticking = false;
    
    window.addEventListener('scroll', function() {
        if (!ticking) {
            requestAnimationFrame(function() {
                handleScrollEffects();
                ticking = false;
            });
            ticking = true;
        }
    });
}

function handleScrollEffects() {
    const scrolled = window.scrollY;
    
    // Parallax effect for hero section
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
        const parallaxSpeed = 0.5;
        heroSection.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
    }
    
    // Update active navigation link
    updateActiveNavLink();
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// Initialize Feather icons
function initializeFeatherIcons() {
    if (window.feather) {
        feather.replace();
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Date picker minimum date (today)
function setMinimumDates() {
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    
    dateInputs.forEach(input => {
        input.setAttribute('min', today);
    });
}

// Initialize minimum dates when DOM is ready
document.addEventListener('DOMContentLoaded', setMinimumDates);

// Export for use in other modules
window.App = {
    toggleMobileMenu,
    closeMobileMenu,
    updateNavbarBackground,
    initializeFeatherIcons
};