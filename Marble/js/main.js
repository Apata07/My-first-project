// frontend/js/main.js - Main Application Logic
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Initialize all modules
    initNavigation();
    initMobileMenu();
    initScrollEffects();
    initReservationForm();
    initContactForm();
    initNewsletterForm();
    loadFeaturedMenu();
    initAnimations();
});

// Navigation Module
function initNavigation() {
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            navbar.classList.add('bg-brand-dark/95', 'backdrop-blur-md', 'shadow-lg');
            navbar.classList.remove('bg-transparent', 'py-4');
            navbar.classList.add('py-2');
        } else {
            navbar.classList.remove('bg-brand-dark/95', 'backdrop-blur-md', 'shadow-lg', 'py-2');
            navbar.classList.add('bg-transparent', 'py-4');
        }
        
        lastScroll = currentScroll;
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Mobile Menu Module
function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const closeMenuBtn = document.getElementById('close-menu');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.add('open');
        });
    }

    if (closeMenuBtn) {
        closeMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
        });
    }

    // Close mobile menu when clicking on links
    if (mobileMenu) {
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
            });
        });
    }
}

// Scroll Reveal Effects
function initScrollEffects() {
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
}

// Load Featured Menu from API
async function loadFeaturedMenu() {
    const menuContainer = document.getElementById('featured-menu-container');
    if (!menuContainer) return;

    const items = await AfricanCuisineAPI.getFeaturedMenu();
    
    if (items.length === 0) {
        menuContainer.innerHTML = '<p class="text-center text-gray-600">Unable to load menu items.</p>';
        return;
    }

    menuContainer.innerHTML = items.map(item => createMenuCard(item)).join('');
    
    // Re-initialize icons for new content
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function createMenuCard(item) {
    const chefBadge = item.is_chef_choice 
        ? '<span class="text-xs text-brand-terracotta font-medium bg-brand-orange/10 px-3 py-1 rounded-full">Chef\'s Choice</span>'
        : `<span class="text-xs text-brand-terracotta font-medium bg-brand-orange/10 px-3 py-1 rounded-full">${item.category}</span>`;

    return `
        <div class="menu-item-card bg-white rounded-2xl overflow-hidden shadow-lg group reveal">
            <div class="relative h-64 overflow-hidden">
                <img src="${item.image_url}" alt="${item.name}" class="menu-image w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/400x300?text=${encodeURIComponent(item.name)}'">
                <div class="absolute top-4 right-4 bg-brand-orange text-white px-3 py-1 rounded-full text-sm font-bold">$${item.price}</div>
                <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onclick="addToOrder(${item.id})" class="bg-white text-brand-dark px-6 py-2 rounded-full font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform">Add to Order</button>
                </div>
            </div>
            <div class="p-6">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="font-serif text-xl font-bold text-brand-dark">${item.name}</h3>
                    <div class="flex text-brand-orange">
                        <i data-lucide="star" class="w-4 h-4 fill-current"></i>
                        <span class="text-sm ml-1 text-gray-600">${item.rating}</span>
                    </div>
                </div>
                <p class="text-gray-600 text-sm mb-4">${item.description}</p>
                <div class="flex items-center justify-between">
                    ${chefBadge}
                    <button onclick="toggleFavorite(${item.id})" class="text-brand-orange hover:text-brand-dark transition-colors">
                        <i data-lucide="heart" class="w-5 h-5"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Reservation Form Handler
function initReservationForm() {
    const form = document.getElementById('reservation-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            name: form.querySelector('input[type="text"]').value,
            email: form.querySelector('input[type="email"]').value,
            date: form.querySelector('input[type="date"]').value,
            time: form.querySelector('select').value,
            guests: form.querySelectorAll('select')[1].value,
            requests: form.querySelector('textarea').value
        };

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Processing...';
        submitBtn.disabled = true;
        if (typeof lucide !== 'undefined') lucide.createIcons();

        const result = await AfricanCuisineAPI.createReservation(formData);

        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        if (typeof lucide !== 'undefined') lucide.createIcons();

        if (result.success) {
            showModal('success-modal');
            form.reset();
        } else {
            showNotification('Error: ' + result.message, 'error');
        }
    });
}

// Contact Form Handler
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            name: form.querySelector('input[name="name"]').value,
            email: form.querySelector('input[type="email"]').value,
            subject: form.querySelector('input[name="subject"]').value,
            message: form.querySelector('textarea').value
        };

        const result = await AfricanCuisineAPI.submitContact(formData);

        if (result.success) {
            showNotification('Message sent successfully!', 'success');
            form.reset();
        } else {
            showNotification('Error: ' + result.message, 'error');
        }
    });
}

// Newsletter Form Handler
function initNewsletterForm() {
    const form = document.getElementById('newsletter-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = form.querySelector('input[type="email"]').value;
        const result = await AfricanCuisineAPI.subscribe(email);

        if (result.success) {
            showNotification('Subscribed successfully!', 'success');
            form.reset();
        } else {
            showNotification(result.message, 'error');
        }
    });
}

// Modal Functions
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        setTimeout(() => {
            modal.querySelector('div').classList.remove('scale-95');
            modal.querySelector('div').classList.add('scale-100');
        }, 10);
    }
}

function closeModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.querySelector('div').classList.remove('scale-100');
        modal.querySelector('div').classList.add('scale-95');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }, 200);
    }
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' : 
        type === 'error' ? 'bg-red-500 text-white' : 
        'bg-brand-orange text-white'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Order Functions
function addToOrder(itemId) {
    showNotification('Item added to order!', 'success');
    // In a full app, this would add to a cart state
}

function toggleFavorite(itemId) {
    showNotification('Added to favorites!', 'success');
}

// GSAP Animations
function initAnimations() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Parallax effect for hero
        gsap.to('#home img', {
            yPercent: 50,
            ease: 'none',
            scrollTrigger: {
                trigger: '#home',
                start: 'top top',
                end: 'bottom top',
                scrub: true
            }
        });
    }
}

// Make functions globally available
window.closeModal = closeModal;
window.addToOrder = addToOrder;
window.toggleFavorite = toggleFavorite;