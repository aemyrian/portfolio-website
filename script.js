// ===== VARIABLES =====
const navbar = document.getElementById('navbar');
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const navMenu = document.getElementById('nav-menu');
const typedText = document.querySelector('.typed-text');
const cursor = document.querySelector('.cursor');
const cursorDot = document.querySelector('[data-cursor-dot]');
const cursorOutline = document.querySelector('[data-cursor-outline]');

// ===== UTILITY FUNCTIONS =====

// Copy to clipboard function for crypto addresses
function copyToClipboard(text, element) {
    console.log('Attempting to copy:', text); // Debug log
    
    // Show visual feedback immediately
    function showSuccess() {
        const originalContent = element.innerHTML;
        element.innerHTML = '<i class="fas fa-check"></i> Copied!';
        element.style.background = 'rgba(0, 212, 170, 0.3)';
        element.style.color = '#ffffff';
        
        setTimeout(() => {
            element.innerHTML = originalContent;
            element.style.background = '';
            element.style.color = '';
        }, 2000);
        
        // Track the copy event
        if (typeof gtag !== 'undefined') {
            gtag('event', 'crypto_address_copied', {
                'event_category': 'support',
                'event_label': text.substring(0, 10) + '...'
            });
        }
    }
    
    function showError() {
        const originalContent = element.innerHTML;
        element.innerHTML = '<i class="fas fa-exclamation"></i> Click to select';
        element.style.background = 'rgba(255, 193, 7, 0.3)';
        element.style.color = '#ffffff';
        
        setTimeout(() => {
            element.innerHTML = originalContent;
            element.style.background = '';
            element.style.color = '';
        }, 2000);
    }
    
    // Try modern clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            console.log('Clipboard API success');
            showSuccess();
        }).catch((err) => {
            console.log('Clipboard API failed, using fallback:', err);
            fallbackCopy();
        });
    } else {
        console.log('Clipboard API not available, using fallback');
        fallbackCopy();
    }
    
    function fallbackCopy() {
        try {
            // Create temporary textarea
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            
            // Focus and select
            textArea.focus();
            textArea.select();
            
            // Try to copy
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            
            if (successful) {
                console.log('Fallback copy successful');
                showSuccess();
            } else {
                console.log('Fallback copy failed');
                showError();
            }
        } catch (err) {
            console.error('All copy methods failed:', err);
            showError();
                 }
     }
}

// Make copyToClipboard globally accessible
window.copyToClipboard = copyToClipboard;

// Initialize crypto address copy functionality
function initializeCryptoAddresses() {
    const cryptoAddresses = document.querySelectorAll('.crypto-address[data-address]');
    
    cryptoAddresses.forEach(element => {
        element.addEventListener('click', function() {
            const address = this.getAttribute('data-address');
            copyToClipboard(address, this);
        });
        
        // Add keyboard support
        element.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const address = this.getAttribute('data-address');
                copyToClipboard(address, this);
            }
        });
        
        // Make it focusable for keyboard navigation
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'button');
        element.setAttribute('aria-label', `Copy crypto address: ${this.getAttribute('data-address')}`);
    });
    
    console.log('Initialized copy functionality for', cryptoAddresses.length, 'crypto addresses');
}

// ===== CONTACT FORM FUNCTIONALITY =====

// Handle contact form submission with AJAX
function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', handleFormSubmission);
    
    // Check for URL parameters (fallback for non-AJAX submissions)
    checkURLForFormStatus();
}

function handleFormSubmission(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const submitButton = form.querySelector('button[type="submit"]');
    const buttonText = submitButton.querySelector('span');
    const buttonIcon = submitButton.querySelector('i');
    
    // Show loading state
    submitButton.disabled = true;
    buttonText.textContent = 'Sending...';
    buttonIcon.className = 'fas fa-spinner fa-spin';
    
    // Send AJAX request
    fetch('contact.php', {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest'
        }
    })
    .then(response => response.json())
    .then(data => {
        showFormMessage(data.status, data.message);
        
        if (data.status === 'success') {
            form.reset();
            
            // Track successful form submission
            if (typeof gtag !== 'undefined') {
                gtag('event', 'form_submit_success', {
                    'event_category': 'contact',
                    'event_label': 'portfolio_contact'
                });
            }
        }
    })
    .catch(error => {
        console.error('Form submission error:', error);
        showFormMessage('error', 'Sorry, there was an error sending your message. Please try again.');
    })
    .finally(() => {
        // Reset button state
        submitButton.disabled = false;
        buttonText.textContent = 'Send Message';
        buttonIcon.className = 'fas fa-paper-plane';
    });
}

// Show form message with styled notification
function showFormMessage(status, message) {
    // Remove any existing messages
    const existingMessage = document.querySelector('.form-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.className = `form-message form-message-${status}`;
    messageElement.innerHTML = `
        <div class="form-message-content">
            <i class="fas ${status === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
            <span>${message}</span>
            <button class="form-message-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Insert message after the form
    const contactForm = document.getElementById('contact-form');
    contactForm.parentNode.insertBefore(messageElement, contactForm.nextSibling);
    
    // Auto-remove success messages after 5 seconds
    if (status === 'success') {
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.remove();
            }
        }, 5000);
    }
    
    // Scroll to message with mobile optimization
    if (isMobile()) {
        setTimeout(() => {
            messageElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    } else {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// Check URL parameters for form status (fallback)
function checkURLForFormStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get('status');
    const message = urlParams.get('message');
    
    if (status && message) {
        setTimeout(() => {
            showFormMessage(status, decodeURIComponent(message));
        }, 500);
        
        // Clean URL without reloading page
        const cleanUrl = window.location.href.split('?')[0] + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);
    }
}

// ===== ENHANCED MOBILE RESPONSIVENESS =====

// Enhanced responsive utilities with better mobile detection
function isMobile() {
    // Only consider it mobile based on screen width for most functionality
    return window.innerWidth <= 768;
}

function isTablet() {
    return window.innerWidth <= 1024 && window.innerWidth > 768;
}

function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
}

function isSmallMobile() {
    return window.innerWidth <= 480;
}

// Enhanced viewport height calculation for mobile browsers
function getViewportHeight() {
    return window.innerHeight || document.documentElement.clientHeight;
}

// Mobile-optimized smooth scrolling
function smoothScrollTo(element, offset = 0) {
    const targetPosition = element.offsetTop - (isMobile() ? 70 : 80) - offset;
    
    if (isMobile()) {
        // Use native smooth scrolling on mobile for better performance
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    } else {
        // Custom smooth scrolling for desktop
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        const duration = Math.min(400, Math.abs(distance) * 0.3);
        let start = null;

        function animation(currentTime) {
            if (start === null) start = currentTime;
            const timeElapsed = currentTime - start;
            const run = ease(timeElapsed, startPosition, distance, duration);
            window.scrollTo(0, run);
            if (timeElapsed < duration) requestAnimationFrame(animation);
        }

        function ease(t, b, c, d) {
            t /= d / 2;
            if (t < 1) return c / 2 * t * t + b;
            t--;
            return -c / 2 * (t * (t - 2) - 1) + b;
        }

        requestAnimationFrame(animation);
    }
}

// Enhanced navigation with mobile optimizations
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        // Skip if this is inside the mobile menu (handled separately)
        if (navMenu && navMenu.contains(this)) {
            return;
        }
        
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            smoothScrollTo(target);
            
            // Close mobile menu if open
            if (isMobile() && navMenu && navMenu.classList.contains('active')) {
                closeMobileMenu();
            }
        }
    });
});

// Enhanced mobile menu functionality
function closeMobileMenu() {
    mobileMenuToggle.classList.remove('active');
    navMenu.classList.remove('active');
    document.body.classList.remove('menu-open');
    mobileMenuToggle.setAttribute('aria-expanded', 'false');
    navMenu.setAttribute('aria-hidden', 'true');
}

function openMobileMenu() {
    mobileMenuToggle.classList.add('active');
    navMenu.classList.add('active');
    document.body.classList.add('menu-open');
    mobileMenuToggle.setAttribute('aria-expanded', 'true');
    navMenu.setAttribute('aria-hidden', 'false');
}

// Initialize mobile menu functionality
function initMobileMenu() {
    // Check if elements exist
    if (!mobileMenuToggle || !navMenu) {
        console.error('Mobile menu elements not found:', { mobileMenuToggle, navMenu });
        return;
    }

    // Mobile menu toggle functionality
    mobileMenuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        
        if (navMenu.classList.contains('active')) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });

    // Improved outside click detection for mobile menu
    document.addEventListener('click', (e) => {
        if (isMobile() && navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            closeMobileMenu();
        }
    });

    // Additional direct event listeners for each nav link in mobile menu
    navMenu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {

            const href = this.getAttribute('href');
            
            if (href && href.startsWith('#')) {
                e.preventDefault();
                e.stopPropagation();
                
                const target = document.querySelector(href);
                if (target) {
                    if (isMobile() && navMenu.classList.contains('active')) {
                        closeMobileMenu();
                        setTimeout(() => {
                            smoothScrollTo(target);
                        }, 150);
                    } else {
                        smoothScrollTo(target);
                    }
                }
            } else if (href && !href.startsWith('#')) {
                // External link - close menu and let browser handle
                if (isMobile() && navMenu.classList.contains('active')) {
                    closeMobileMenu();
                }
            }
        }, true); // Use capture phase
    });

    // Touch-specific event handling for mobile menu
    document.addEventListener('touchstart', (e) => {
        if (isMobile() && navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            closeMobileMenu();
        }
    }, { passive: true });

    // Handle mobile nav link clicks
    navMenu.addEventListener('click', (e) => {
        if (e.target.classList.contains('nav-link')) {
            e.stopPropagation();
            
            const href = e.target.getAttribute('href');

            
            // Handle external links (blog.php)
            if (href && !href.startsWith('#')) {

                // Let the browser handle external navigation normally
                if (isMobile()) {
                    closeMobileMenu();
                }
                return;
            }
            
            // Handle internal section links
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);

                if (target) {
                    // Close menu first, then navigate
                    if (isMobile()) {

                        closeMobileMenu();
                        // Add slight delay to let menu close smoothly
                        setTimeout(() => {
                            smoothScrollTo(target);
                        }, 100);
                    } else {
                        smoothScrollTo(target);
                    }
                }
            }
        }
    });

    // Keyboard accessibility
    mobileMenuToggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (navMenu.classList.contains('active')) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        }
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            closeMobileMenu();
            mobileMenuToggle.focus(); // Return focus to toggle button
        }
    });
}

// Enhanced navbar scroll effect with mobile optimizations
let ticking = false;
let lastScrollY = 0;

function updateNavbar() {
    const scrollY = window.scrollY;
    const scrollDirection = scrollY > lastScrollY ? 'down' : 'up';
    
    // Mobile-specific navbar behavior with glow effect on scroll
    if (isMobile()) {
        // Keep navbar always visible and in the same position on mobile
        navbar.style.transform = 'translateX(-50%) translateY(0)';
        
        // Add mobile-specific glow classes based on scroll position
        if (scrollY > 30) {
            navbar.classList.add('mobile-scrolled');
            navbar.classList.remove('scrolled', 'deeply-scrolled');
        } else {
            navbar.classList.remove('mobile-scrolled', 'scrolled', 'deeply-scrolled');
        }
        
        // Enhanced glow for deeper scrolling on mobile
        if (scrollY > 150) {
            navbar.classList.add('mobile-deeply-scrolled');
        } else {
            navbar.classList.remove('mobile-deeply-scrolled');
        }
    } else {
        // Desktop behavior - keep existing scroll animations
        navbar.style.transform = 'translateX(-50%) translateY(0)';
        
        // Remove mobile classes on desktop
        navbar.classList.remove('mobile-scrolled', 'mobile-deeply-scrolled');
        
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Deep scroll effects for desktop only
        const deepThreshold = 200;
        if (scrollY > deepThreshold) {
            navbar.classList.add('deeply-scrolled');
        } else {
            navbar.classList.remove('deeply-scrolled');
        }
    }
    
    lastScrollY = scrollY;
    ticking = false;
}

// Throttled scroll handler
window.addEventListener('scroll', () => {
    if (!ticking) {
        requestAnimationFrame(updateNavbar);
        ticking = true;
    }
}, { passive: true });

// Enhanced typing animation with mobile optimizations
const textArray = [
    'Full Stack Developer',
    'Mobile App Developer', 
    'UI/UX Designer',
    'SEO Specialist',
    'Digital Marketer',
    'Problem Solver'
];

let textArrayIndex = 0;
let charIndex = 0;
let isTyping = false;

function typeWriter() {
    if (!isTyping) return;
    
    if (charIndex < textArray[textArrayIndex].length) {
        typedText.textContent += textArray[textArrayIndex].charAt(charIndex);
        charIndex++;
        setTimeout(typeWriter, isMobile() ? 150 : 100);
    } else {
        setTimeout(eraseText, isMobile() ? 1500 : 2000);
    }
}

function eraseText() {
    if (!isTyping) return;
    
    if (charIndex > 0) {
        typedText.textContent = textArray[textArrayIndex].substring(0, charIndex - 1);
        charIndex--;
        setTimeout(eraseText, isMobile() ? 75 : 50);
    } else {
        textArrayIndex = (textArrayIndex + 1) % textArray.length;
        setTimeout(typeWriter, 500);
    }
}

// Enhanced particle system with mobile performance optimization
class ResponsiveParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.mousePosition = { x: 0, y: 0 };
        this.isVisible = true;
        this.animationId = null;
        this.particleCount = this.getParticleCount();
        
        this.init();
        this.animate();
        this.handleResize();
        this.handleMouseMove();
        this.handleVisibilityChange();
    }

    getParticleCount() {
        if (isSmallMobile()) return 8;
        if (isMobile()) return 12;
        if (isTablet()) return 18;
        return 25;
    }

    init() {
        this.resizeCanvas();
        this.particles = [];
        
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * (isMobile() ? 0.3 : 0.5),
                vy: (Math.random() - 0.5) * (isMobile() ? 0.3 : 0.5),
                radius: Math.random() * (isMobile() ? 1.5 : 2) + 0.5,
                opacity: Math.random() * 0.5 + 0.2
            });
        }
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    handleResize() {
        window.addEventListener('resize', () => {
            this.resizeCanvas();
            this.particleCount = this.getParticleCount();
            this.init();
        }, { passive: true });
    }

    handleMouseMove() {
        if (!isTouchDevice()) {
            window.addEventListener('mousemove', (e) => {
                this.mousePosition.x = e.clientX;
                this.mousePosition.y = e.clientY;
            }, { passive: true });
        }
    }

    handleVisibilityChange() {
        document.addEventListener('visibilitychange', () => {
            this.isVisible = !document.hidden;
            if (this.isVisible && !this.animationId) {
                this.animate();
            }
        });
    }

    update() {
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Boundary checking
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;

            // Mouse interaction (desktop only)
            if (!isTouchDevice()) {
                const dx = this.mousePosition.x - particle.x;
                const dy = this.mousePosition.y - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    const force = (100 - distance) / 100;
                    particle.vx += dx * force * 0.0001;
                    particle.vy += dy * force * 0.0001;
                }
            }
        });
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(0, 212, 170, ${particle.opacity})`;
            this.ctx.fill();
        });

        // Draw connections (reduced for mobile performance)
        if (!isMobile()) {
            this.particles.forEach((particle, i) => {
                this.particles.slice(i + 1).forEach(otherParticle => {
                    const dx = particle.x - otherParticle.x;
                    const dy = particle.y - otherParticle.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 120) {
                        this.ctx.beginPath();
                        this.ctx.moveTo(particle.x, particle.y);
                        this.ctx.lineTo(otherParticle.x, otherParticle.y);
                        this.ctx.strokeStyle = `rgba(0, 212, 170, ${0.1 * (1 - distance / 120)})`;
                        this.ctx.lineWidth = 0.5;
                        this.ctx.stroke();
                    }
                });
            });
        }
    }

    animate() {
        if (!this.isVisible) {
            this.animationId = null;
            return;
        }

        this.update();
        this.draw();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.particles = [];
    }
}

// Force mobile orbit animations
// Simplified orbit animation function - let CSS handle responsive styles
function initOrbitAnimation() {
    const techOrbit = document.querySelector('.tech-orbit');
    const orbitItems = document.querySelectorAll('.orbit-item');
    
    if (techOrbit && orbitItems.length > 0) {
        // Ensure animations are active
        techOrbit.style.animationPlayState = 'running';
        orbitItems.forEach(item => {
            item.style.animationPlayState = 'running';
        });
        
        console.log('Orbit animation initialized with', orbitItems.length, 'items');
    }
}

// Enhanced initialization with mobile-specific logic
document.addEventListener('DOMContentLoaded', () => {
    // Start typing animation
    isTyping = true;
    setTimeout(typeWriter, 1000);
    
    // Initialize particle system only if not on mobile or performance allows
    if (!isMobile() || (window.devicePixelRatio <= 2 && !isSmallMobile())) {
        const particleCanvas = document.getElementById('particles');
        if (particleCanvas) {
            new ResponsiveParticleSystem(particleCanvas);
        }
    }
    
    // Initialize cursor only on non-touch devices
    if (!isTouchDevice()) {
        initializeCursor();
    }
    
    // Initialize other systems
    animateCounters();
    initSkillsAnimation();
    revealElements();
    initializeProjects();
    initializeCryptoAddresses();
    
    // Initialize enhanced mobile features
    initMobileDeviceDetection();
    initMobileViewportHandling();
    initMobileSkillsSection();
    
    // Initialize orbit animation
    initOrbitAnimation();
    
    // Mobile-specific optimizations
    if (isMobile()) {
        // Disable hover effects
        document.body.classList.add('touch-device');
        
        // Optimize viewport meta tag
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) {
            viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover');
        }
        
        // Add mobile-specific class
        document.body.classList.add('mobile-device');
        
        // Prevent zoom on input focus (iOS Safari)
        document.querySelectorAll('input, textarea').forEach(input => {
            input.addEventListener('focus', () => {
                if (viewport) {
                    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
                }
            });
            
            input.addEventListener('blur', () => {
                if (viewport) {
                    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes');
                }
            });
        });
    }
    
    // Handle orientation changes
    window.addEventListener('orientationchange', () => {
        setTimeout(() => {
            // Recalculate layout after orientation change
            updateNavbar();
            
            // Close mobile menu on orientation change
            if (isMobile() && navMenu.classList.contains('active')) {
                closeMobileMenu();
            }
        }, 100);
    }, { passive: true });
    
    // Enhanced resize handler
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Close mobile menu on significant resize
            if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
                closeMobileMenu();
            }
            
            // Update mobile state
            if (isMobile()) {
                document.body.classList.add('mobile-device');
            } else {
                document.body.classList.remove('mobile-device');
            }
            
            // Reinitialize orbit animation
            initOrbitAnimation();
            
            // Update navbar for new screen size
            updateNavbar();
        }, 250);
    }, { passive: true });
});

// Enhanced touch handling for better mobile UX
if (isTouchDevice()) {
    // Prevent default touch behaviors on certain elements
    document.querySelectorAll('.btn, .nav-link, .project-card').forEach(element => {
        element.addEventListener('touchstart', (e) => {
            element.classList.add('touching');
        }, { passive: true });
        
        element.addEventListener('touchend', () => {
            setTimeout(() => {
                element.classList.remove('touching');
            }, 150);
        }, { passive: true });
        
        element.addEventListener('touchcancel', () => {
            element.classList.remove('touching');
        }, { passive: true });
    });
}

// Enhanced performance monitoring for mobile
if (isMobile()) {
    let performanceWarned = false;
    
    function checkPerformance() {
        if (performanceWarned) return;
        
        const navigation = performance.getEntriesByType('navigation')[0];
        if (navigation && navigation.loadEventEnd - navigation.loadEventStart > 3000) {
            console.warn('Slow loading detected on mobile device');
            performanceWarned = true;
            
            // Disable additional animations if loading is slow
            document.body.classList.add('performance-mode');
        }
    }
    
    window.addEventListener('load', () => {
        setTimeout(checkPerformance, 1000);
    });
}

// ===== RESPONSIVE CURSOR SYSTEM =====
function initializeCursor() {
    if (isTouchDevice() || !cursorDot || !cursorOutline) return;
    
    let mouseX = 0;
    let mouseY = 0;
    let outlineX = 0;
    let outlineY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
        cursorDot.style.opacity = '1';
        cursorOutline.style.opacity = '1';
    });

    const animateOutline = () => {
        outlineX += (mouseX - outlineX) * 0.15;
        outlineY += (mouseY - outlineY) * 0.15;
        
        cursorOutline.style.left = outlineX + 'px';
        cursorOutline.style.top = outlineY + 'px';
        
        requestAnimationFrame(animateOutline);
    };
    
    animateOutline();

    // Cursor interactions
    document.querySelectorAll('a, button, .project-card, .skill-tag').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.style.transform = 'translate(-50%, -50%) scale(2)';
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(2)';
        });
        
        el.addEventListener('mouseleave', () => {
            cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
        });
    });
}

// ===== ENHANCED COUNTER ANIMATION =====
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-count'));
                const duration = isMobile() ? 1500 : 2000;
                const increment = target / (duration / 16);
                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current >= target) {
                        counter.textContent = target + '+';
                    } else {
                        counter.textContent = Math.floor(current) + '+';
                        requestAnimationFrame(updateCounter);
                    }
                };

                updateCounter();
            }
        });
    }, observerOptions);

    counters.forEach(counter => observer.observe(counter));
}

// ===== RESPONSIVE SKILLS ANIMATION =====
function initSkillsAnimation() {
    const skillTags = document.querySelectorAll('.skill-tag');
    
    const observerOptions = {
        threshold: isMobile() ? 0.3 : 0.5,
        rootMargin: isMobile() ? '0px 0px -30px 0px' : '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    
                    // Animate progress bar if exists
                    const progressBar = entry.target.querySelector('.skill-progress-bar');
                    const skillLevel = entry.target.getAttribute('data-skill');
                    
                    if (progressBar && skillLevel) {
                        setTimeout(() => {
                            progressBar.style.width = skillLevel + '%';
                        }, 300);
                    }
                }, index * (isMobile() ? 100 : 150));
            }
        });
    }, observerOptions);

    skillTags.forEach(tag => {
        tag.style.opacity = '0';
        tag.style.transform = 'translateY(20px)';
        tag.style.transition = 'all 0.6s ease';
        observer.observe(tag);
    });
}

// ===== ENHANCED SCROLL REVEAL =====
function revealElements() {
    const elements = document.querySelectorAll('.fade-in');
    
    const observerOptions = {
        threshold: isMobile() ? 0.2 : 0.3,
        rootMargin: isMobile() ? '0px 0px -20px 0px' : '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    elements.forEach(el => observer.observe(el));
}

// ===== RESPONSIVE NAVIGATION HIGHLIGHTING =====
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    const offset = isMobile() ? 100 : 120;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - offset;
        const sectionHeight = section.clientHeight;
        
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// ===== OPTIMIZED PARALLAX EFFECT =====
function parallaxEffect() {
    if (isMobile()) return; // Disable parallax on mobile for performance
    
    const scrolled = window.pageYOffset;
    const elements = document.querySelectorAll('.parallax-element');
    
    elements.forEach(element => {
        const speed = element.dataset.speed || 0.5;
        const yPos = -(scrolled * speed);
        element.style.transform = `translateY(${yPos}px)`;
    });
}

// ===== PERFORMANCE THROTTLING =====
function throttle(func, wait) {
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

// ===== RESPONSIVE EVENT LISTENERS =====
window.addEventListener('scroll', throttle(() => {
    updateActiveNavLink();
    if (!isMobile()) {
        parallaxEffect();
    }
}, isMobile() ? 10 : 16));

window.addEventListener('resize', throttle(() => {
    // Close mobile menu on resize
    if (!isMobile() && navMenu.classList.contains('active')) {
        mobileMenuToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.classList.remove('menu-open');
    }
}, 100));

// ===== ENHANCED PROJECT INITIALIZATION =====
function initializeProjects() {
    const showMoreBtn = document.getElementById('show-more-btn');
    const hiddenProjects = document.querySelectorAll('.hidden-project');
    const mobileHiddenProjects = document.querySelectorAll('.mobile-hidden-project');
    let projectsVisible = false;

    if (showMoreBtn) {
        showMoreBtn.addEventListener('click', () => {
            if (!projectsVisible) {
                // On mobile: show mobile-hidden projects first, then regular hidden projects
                if (isMobile()) {
                    const allProjectsToShow = [...mobileHiddenProjects, ...hiddenProjects];
                    allProjectsToShow.forEach((project, index) => {
                        setTimeout(() => {
                            project.classList.add('show');
                        }, index * 100);
                    });
                } else {
                    // On desktop: only show hidden projects (mobile-hidden are already visible)
                    hiddenProjects.forEach((project, index) => {
                        setTimeout(() => {
                            project.classList.add('show');
                        }, index * 150);
                    });
                }
                
                showMoreBtn.innerHTML = `
                    <span>Show Less</span>
                    <i class="fas fa-chevron-up"></i>
                `;
                projectsVisible = true;
            } else {
                // Hide all expandable projects
                if (isMobile()) {
                    const allProjectsToHide = [...mobileHiddenProjects, ...hiddenProjects];
                    allProjectsToHide.forEach(project => {
                        project.classList.remove('show');
                    });
                } else {
                    hiddenProjects.forEach(project => {
                        project.classList.remove('show');
                    });
                }
                
                showMoreBtn.innerHTML = `
                    <span>Show More Projects</span>
                    <i class="fas fa-chevron-down"></i>
                `;
                projectsVisible = false;
                
                // Scroll back to projects section
                document.getElementById('projects').scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
        
        // Update button text based on screen size when page loads or resizes
        function updateShowMoreButton() {
            if (isMobile()) {
                const mobileProjectCount = mobileHiddenProjects.length + hiddenProjects.length;
                if (!projectsVisible) {
                    showMoreBtn.querySelector('span').textContent = `Show ${mobileProjectCount} More Projects`;
                }
            } else {
                const desktopProjectCount = hiddenProjects.length;
                if (!projectsVisible) {
                    showMoreBtn.querySelector('span').textContent = `Show ${desktopProjectCount} More Projects`;
                }
            }
        }
        
        // Initialize button text
        updateShowMoreButton();
        
        // Update button text on resize
        window.addEventListener('resize', () => {
            setTimeout(updateShowMoreButton, 100);
        });
    }

    // Enhanced image modal with touch support and scrolling for long images
    const projectCards = document.querySelectorAll('.project-card');
    const imageModal = document.getElementById('image-modal');
    const modalImage = document.getElementById('modal-image');
    const modalTitle = document.getElementById('modal-title');
    const modalClose = document.getElementById('image-modal-close');

    function openModal(imageSrc, title) {
        if (modalImage && modalTitle && imageModal) {
            modalImage.src = imageSrc;
            modalTitle.textContent = title;
            imageModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Reset scroll position
            modalImage.scrollTop = 0;
            
            // Focus management for accessibility
            modalClose.focus();
            
            // Preload image and check if it's long/vertical
            const img = new Image();
            img.onload = function() {
                const aspectRatio = this.width / this.height;
                const modalContainer = document.querySelector('.image-modal-container');
                
                if (aspectRatio < 0.75) { // Vertical/long image
                    modalContainer.classList.add('scrollable-image');
                    // Add scroll indicator for long images
                    if (!modalContainer.querySelector('.scroll-indicator-modal')) {
                        const scrollIndicator = document.createElement('div');
                        scrollIndicator.className = 'scroll-indicator-modal';
                        scrollIndicator.innerHTML = '<i class="fas fa-arrows-alt-v"></i> Scroll to view full image';
                        modalContainer.appendChild(scrollIndicator);
                        
                        // Hide scroll indicator after a few seconds
                        setTimeout(() => {
                            scrollIndicator.style.opacity = '0';
                            setTimeout(() => {
                                if (scrollIndicator.parentNode) {
                                    scrollIndicator.remove();
                                }
                            }, 300);
                        }, 3000);
                    }
                } else {
                    modalContainer.classList.remove('scrollable-image');
                }
            };
            img.src = imageSrc;
        }
    }

    function closeModal() {
        if (imageModal) {
            imageModal.classList.remove('active');
            document.body.style.overflow = '';
            
            // Clean up any scroll indicators
            const scrollIndicators = document.querySelectorAll('.scroll-indicator-modal');
            scrollIndicators.forEach(indicator => indicator.remove());
        }
    }

    // Ensure project cards exist before adding event listeners
    if (projectCards.length > 0) {
        projectCards.forEach(card => {
            const previewBtn = card.querySelector('.project-preview');
            const imageSrc = card.getAttribute('data-image');
            const titleElement = card.querySelector('.project-title');
            
            if (previewBtn && imageSrc && titleElement) {
                const title = titleElement.textContent;
                
                previewBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openModal(imageSrc, title);
                });
                
                // Also add click to the entire project card for easier access
                card.addEventListener('click', (e) => {
                    // Only trigger if clicking on the card itself, not on links
                    if (!e.target.closest('.project-link') && !e.target.closest('a')) {
                        e.preventDefault();
                        openModal(imageSrc, title);
                    }
                });
            }
        });
    }

    // Modal close events
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (imageModal) {
        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal || e.target.classList.contains('image-modal-overlay')) {
                closeModal();
            }
        });
        
        // Enhanced touch events for mobile with scroll support
        let startY = 0;
        let startX = 0;
        let isScrolling = false;
        
        imageModal.addEventListener('touchstart', (e) => {
            startY = e.touches[0].clientY;
            startX = e.touches[0].clientX;
            isScrolling = false;
        }, { passive: true });
        
        imageModal.addEventListener('touchmove', (e) => {
            if (isMobile()) {
                const currentY = e.touches[0].clientY;
                const currentX = e.touches[0].clientX;
                const diffY = Math.abs(startY - currentY);
                const diffX = Math.abs(startX - currentX);
                
                // Determine if user is scrolling vertically on the image
                if (diffY > diffX && diffY > 10) {
                    const modalContainer = document.querySelector('.image-modal-container');
                    if (modalContainer && modalContainer.classList.contains('scrollable-image')) {
                        isScrolling = true;
                        // Allow native scroll behavior for long images
                        return;
                    }
                }
                
                // If not scrolling a long image, check for swipe to close
                if (!isScrolling && diffY > 50 && diffY > diffX) {
                    const swipeDirection = startY - currentY;
                    if (Math.abs(swipeDirection) > 50) { // Swipe up or down to close
                        closeModal();
                    }
                }
            }
        }, { passive: true });
        
        imageModal.addEventListener('touchend', () => {
            isScrolling = false;
        }, { passive: true });
    }

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && imageModal && imageModal.classList.contains('active')) {
            closeModal();
        }
        
        // Arrow keys for image navigation (if needed in future)
        if (imageModal && imageModal.classList.contains('active')) {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                // Future: Add navigation between project images
                e.preventDefault();
            }
        }
    });
}

// ===== ENHANCED MOBILE SKILLS INTERACTIONS =====

function initMobileSkillsEnhancements() {
    const skillTags = document.querySelectorAll('.skill-tag');
    
    skillTags.forEach((skillTag, index) => {
        // Enhanced keyboard navigation
        skillTag.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                animateSkillTag(skillTag);
            }
            
            // Arrow key navigation
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                const nextSkill = skillTags[index + 1] || skillTags[0];
                nextSkill.focus();
            }
            
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                const prevSkill = skillTags[index - 1] || skillTags[skillTags.length - 1];
                prevSkill.focus();
            }
        });
        
        // Enhanced touch interactions for mobile
        if (isTouchDevice()) {
            let touchStartTime = 0;
            
            skillTag.addEventListener('touchstart', (e) => {
                touchStartTime = Date.now();
                skillTag.style.transform = 'scale(0.98)';
            }, { passive: true });
            
            skillTag.addEventListener('touchend', (e) => {
                const touchDuration = Date.now() - touchStartTime;
                
                // Reset scale
                setTimeout(() => {
                    skillTag.style.transform = '';
                }, 100);
                
                // Only trigger animation for quick taps (not scrolling)
                if (touchDuration < 200) {
                    animateSkillTag(skillTag);
                }
            }, { passive: true });
            
            // Cancel touch interaction if user scrolls
            skillTag.addEventListener('touchmove', (e) => {
                skillTag.style.transform = '';
            }, { passive: true });
        }
        
        // Click interaction for non-touch devices
        if (!isTouchDevice()) {
            skillTag.addEventListener('click', () => {
                animateSkillTag(skillTag);
            });
        }
    });
}

function animateSkillTag(skillTag) {
    const progressBar = skillTag.querySelector('.skill-progress-bar');
    const skillPercentage = parseInt(skillTag.getAttribute('data-skill'));
    
    // Reset progress bar
    progressBar.style.width = '0%';
    
    // Add glow effect
    skillTag.classList.add('skill-active');
    
    // Animate progress bar
    setTimeout(() => {
        progressBar.style.width = skillPercentage + '%';
    }, 100);
    
    // Create floating particles effect for mobile
    if (isMobile()) {
        createSkillParticles(skillTag);
    }
    
    // Remove glow effect after animation
    setTimeout(() => {
        skillTag.classList.remove('skill-active');
    }, 1500);
}

function createSkillParticles(skillTag) {
    const rect = skillTag.getBoundingClientRect();
    const particles = [];
    
    // Create 5 small particles
    for (let i = 0; i < 5; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.width = '4px';
        particle.style.height = '4px';
        particle.style.background = 'var(--primary-color)';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';
        particle.style.left = (rect.left + rect.width / 2) + 'px';
        particle.style.top = (rect.top + rect.height / 2) + 'px';
        particle.style.boxShadow = '0 0 6px var(--primary-color)';
        
        document.body.appendChild(particle);
        particles.push(particle);
        
        // Animate particle
        const angle = (Math.PI * 2 * i) / 5;
        const distance = 30 + Math.random() * 20;
        const targetX = Math.cos(angle) * distance;
        const targetY = Math.sin(angle) * distance;
        
        particle.animate([
            {
                transform: 'translate(0, 0) scale(1)',
                opacity: 1
            },
            {
                transform: `translate(${targetX}px, ${targetY}px) scale(0)`,
                opacity: 0
            }
        ], {
            duration: 800,
            easing: 'ease-out'
        }).onfinish = () => {
            particle.remove();
        };
    }
}

// Enhanced mobile skills section initialization
function initMobileSkillsSection() {
    // Add CSS class for skill animation
    const style = document.createElement('style');
    style.textContent = `
        .skill-tag.skill-active {
            box-shadow: 0 0 20px rgba(0, 212, 170, 0.4) !important;
            border-color: var(--primary-color) !important;
            background: rgba(0, 212, 170, 0.1) !important;
        }
        
        .skill-tag.skill-active .skill-progress-bar {
            box-shadow: 0 0 10px var(--primary-color) !important;
        }
        
        @media (max-width: 768px) {
            .skill-tag:focus {
                outline: 2px solid var(--primary-color);
                outline-offset: 2px;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Initialize mobile interactions
    initMobileSkillsEnhancements();
    
    // Enhanced intersection observer for mobile
    if ('IntersectionObserver' in window) {
        const skillsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const skillTags = entry.target.querySelectorAll('.skill-tag');
                    
                    skillTags.forEach((tag, index) => {
                        setTimeout(() => {
                            // Animate progress bars on mobile when skills come into view
                            if (isMobile()) {
                                const progressBar = tag.querySelector('.skill-progress-bar');
                                const skillPercentage = parseInt(tag.getAttribute('data-skill'));
                                progressBar.style.width = skillPercentage + '%';
                            }
                        }, index * 100);
                    });
                }
            });
        }, {
            threshold: isMobile() ? 0.3 : 0.5,
            rootMargin: isMobile() ? '0px 0px -50px 0px' : '0px'
        });
        
        const skillsSection = document.querySelector('.skills');
        if (skillsSection) {
            skillsObserver.observe(skillsSection);
        }
    }
}

// Enhanced viewport management for mobile
function initMobileViewportHandling() {
    // Handle mobile viewport height changes (address bar hiding/showing)
    if (isMobile()) {
        const setViewportHeight = () => {
            const vh = getViewportHeight() * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        };
        
        setViewportHeight();
        
        // Update on resize and orientation change
        window.addEventListener('resize', setViewportHeight);
        window.addEventListener('orientationchange', () => {
            setTimeout(setViewportHeight, 100);
        });
    }
}

// Enhanced device detection and mobile class assignment
function initMobileDeviceDetection() {
    const html = document.documentElement;
    
    if (isTouchDevice()) {
        html.classList.add('touch-device');
    }
    
    if (isMobile()) {
        html.classList.add('mobile-device');
    }
    
    if (isTablet()) {
        html.classList.add('tablet-device');
    }
    
    if (isSmallMobile()) {
        html.classList.add('small-mobile-device');
    }
    
    // Update classes on resize
    window.addEventListener('resize', () => {
        html.classList.toggle('mobile-device', isMobile());
        html.classList.toggle('tablet-device', isTablet());
        html.classList.toggle('small-mobile-device', isSmallMobile());
    });
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize mobile menu first
    initMobileMenu();
    
    // Initialize other mobile features
    initMobileDeviceDetection();
    initMobileViewportHandling();
    initMobileSkillsSection();
    
    // Initialize contact form functionality
    initializeContactForm();
    
    // Initialize crypto address copy functionality
    initializeCryptoAddresses();
    
    // Initialize other features
    if (typeof initializeProjects === 'function') {
        initializeProjects();
    }
    
    // Initialize typing animation
    if (typedText) {
        isTyping = true;
        typeWriter();
    }
    
    // Initialize particle system
    const particlesCanvas = document.getElementById('particles');
    if (particlesCanvas) {
        new ResponsiveParticleSystem(particlesCanvas);
    }
    
    // Initialize other animations
    if (!isMobile()) {
        initializeCursor();
    }
    
    setTimeout(() => {
        revealElements();
        animateCounters();
        initSkillsAnimation();
        initOrbitAnimation();
    }, 500);
    
    console.log('🚀 Ahmed Ayan Portfolio loaded successfully!');
    console.log('💼 Ready to create amazing digital experiences!');
    console.log('📱 Mobile menu initialized:', { mobileMenuToggle: !!mobileMenuToggle, navMenu: !!navMenu });
}); 