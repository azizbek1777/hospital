/**
 * AURELIA INTERNATIONAL MEDICAL CENTER
 * Interactive Frontend Logic & UI Enhancements
 */

document.addEventListener('DOMContentLoaded', () => {
    initStickyHeader();
    initMobileMenu();
    initActiveNavLinks();
    initScrollReveal();
    initCounters();
    initAppointmentForm();
    initContactForm();
    initTestimonialsSlider();
    initFaqAccordion();
    initModalsAndQuickActions();
    initLanguageSwitcher();
    initBackToTop();
});

/* ==========================================================================
   1. STICKY HEADER
   ========================================================================== */
function initStickyHeader() {
    const header = document.getElementById('header');
    if (!header) return;

    const handleScroll = () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

/* ==========================================================================
   2. MOBILE NAVIGATION TOGGLE
   ========================================================================== */
function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!toggleBtn || !navMenu) return;

    toggleBtn.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            toggleBtn.setAttribute('aria-expanded', 'false');
        });
    });
}

/* ==========================================================================
   3. ACTIVE NAVIGATION HIGHLIGHTING ON SCROLL
   ========================================================================== */
function initActiveNavLinks() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        const scrollPosition = window.scrollY + 140;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPosition >= top && scrollPosition < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, { passive: true });
}

/* ==========================================================================
   4. SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    reveals.forEach(el => observer.observe(el));
}

/* ==========================================================================
   5. ANIMATED COUNTERS
   ========================================================================== */
function initCounters() {
    const counters = document.querySelectorAll('.counter');

    const animateCounter = (counter) => {
        const target = parseInt(counter.dataset.target, 10);
        const suffix = counter.dataset.suffix || '';
        const duration = 1800;
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const ease = 1 - Math.pow(1 - progress, 3);
            const value = Math.floor(ease * target);

            counter.textContent = `${value}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                counter.textContent = `${target}${suffix}`;
            }
        };

        requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });

    counters.forEach(counter => observer.observe(counter));
}

/* ==========================================================================
   6. TOAST NOTIFICATIONS
   ========================================================================== */
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;

    const iconClass = type === 'error'
        ? 'fa-solid fa-circle-exclamation'
        : 'fa-solid fa-circle-check';

    toast.innerHTML = `
        <i class="${iconClass}"></i>
        <div>
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(30px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4500);
}

/* ==========================================================================
   7. APPOINTMENT FORM VALIDATION & SUBMISSION
   ========================================================================== */
function initAppointmentForm() {
    const form = document.getElementById('appointment-form');
    const dateInput = document.getElementById('appointment-date');
    if (!form) return;

    // Prevent selecting past dates
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    const fields = [
        { id: 'patient-name', check: val => val.trim().length >= 3, msg: 'Please enter the patient’s full name (min 3 characters).' },
        { id: 'patient-phone', check: val => /^[+\d\s()-]{7,20}$/.test(val.trim()), msg: 'Please enter a valid contact phone number.' },
        { id: 'patient-email', check: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()), msg: 'Please enter a valid email address.' },
        { id: 'department-select', check: val => val !== '', msg: 'Please select a medical department.' },
        { id: 'doctor-select', check: val => val !== '', msg: 'Please select a preferred doctor.' },
        { id: 'appointment-date', check: val => val !== '', msg: 'Please choose an appointment date.' },
        { id: 'appointment-time', check: val => val !== '', msg: 'Please select a preferred time slot.' }
    ];

    const validateField = (fieldObj) => {
        const input = document.getElementById(fieldObj.id);
        const errorEl = document.getElementById(`error-${fieldObj.id}`);
        if (!input) return true;

        const isValid = fieldObj.check(input.value);
        if (!isValid) {
            input.classList.add('invalid');
            if (errorEl) errorEl.textContent = fieldObj.msg;
        } else {
            input.classList.remove('invalid');
            if (errorEl) errorEl.textContent = '';
        }
        return isValid;
    };

    fields.forEach(f => {
        const input = document.getElementById(f.id);
        if (input) {
            input.addEventListener('blur', () => validateField(f));
            input.addEventListener('input', () => {
                if (input.classList.contains('invalid')) validateField(f);
            });
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let allValid = true;
        fields.forEach(f => {
            if (!validateField(f)) allValid = false;
        });

        if (!allValid) {
            showToast('Validation Required', 'Please complete all highlighted fields accurately.', 'error');
            return;
        }

        const patientName = document.getElementById('patient-name').value.trim();
        const doctor = document.getElementById('doctor-select').value;
        const date = document.getElementById('appointment-date').value;
        const time = document.getElementById('appointment-time').value;

        showToast(
            'Appointment Confirmed!',
            `Thank you, ${patientName}. Your consultation with ${doctor} is scheduled for ${date} at ${time}.`
        );

        form.reset();
    });
}

/* ==========================================================================
   8. CONTACT FORM HANDLER
   ========================================================================== */
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const subject = document.getElementById('contact-subject').value.trim();
        const message = document.getElementById('contact-message').value.trim();

        if (!name || !email || !subject || !message) {
            showToast('Missing Information', 'Please fill out all fields in the contact form.', 'error');
            return;
        }

        showToast('Message Sent', `Thank you, ${name}. Our patient concierge will respond to ${email} shortly.`);
        contactForm.reset();
    });
}

/* ==========================================================================
   9. TESTIMONIALS SLIDER
   ========================================================================== */
function initTestimonialsSlider() {
    const track = document.getElementById('testimonial-track');
    const prevBtn = document.getElementById('prev-slide');
    const nextBtn = document.getElementById('next-slide');
    const dots = document.querySelectorAll('.dot');

    if (!track || dots.length === 0) return;

    let currentIndex = 0;
    const totalSlides = dots.length;

    const goToSlide = (index) => {
        currentIndex = (index + totalSlides) % totalSlides;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === currentIndex);
        });
    };

    prevBtn?.addEventListener('click', () => goToSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => goToSlide(currentIndex + 1));

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const idx = parseInt(dot.dataset.index, 10);
            goToSlide(idx);
        });
    });

    // Auto-advance every 7 seconds
    setInterval(() => goToSlide(currentIndex + 1), 7000);
}

/* ==========================================================================
   10. FAQ ACCORDION
   ========================================================================== */
function initFaqAccordion() {
    const items = document.querySelectorAll('.accordion-item');

    items.forEach(item => {
        const header = item.querySelector('.accordion-header');
        header?.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            items.forEach(other => {
                other.classList.remove('active');
                other.querySelector('.accordion-header')?.setAttribute('aria-expanded', 'false');
            });

            if (!isActive) {
                item.classList.add('active');
                header.setAttribute('aria-expanded', 'true');
            }
        });
    });
}

/* ==========================================================================
   11. MODALS (DOCTOR PROFILES & BLOG ARTICLES) + SMART PRE-FILL
   ========================================================================== */
function initModalsAndQuickActions() {
    const modal = document.getElementById('info-modal');
    const closeBtn = document.getElementById('modal-close');
    const modalTag = document.getElementById('modal-tag');
    const modalTitle = document.getElementById('modal-title');
    const modalSub = document.getElementById('modal-sub');
    const modalBody = document.getElementById('modal-body');
    const modalCta = document.getElementById('modal-cta');

    const openModal = ({ tag, title, sub, body, showCta = true }) => {
        if (!modal) return;
        modalTag.textContent = tag;
        modalTitle.textContent = title;
        modalSub.textContent = sub;
        modalBody.textContent = body;
        modalCta.style.display = showCta ? 'inline-flex' : 'none';
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    };

    const closeModal = () => {
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    };

    closeBtn?.addEventListener('click', closeModal);
    modalCta?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // Doctor Profile Buttons
    document.querySelectorAll('.view-profile-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            openModal({
                tag: btn.dataset.exp,
                title: btn.dataset.name,
                sub: `${btn.dataset.spec} • ${btn.dataset.edu}`,
                body: btn.dataset.bio,
                showCta: true
            });
        });
    });

    // Blog Read More Buttons
    document.querySelectorAll('.read-article-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            openModal({
                tag: 'Aurelia Medical Journal',
                title: btn.dataset.title,
                sub: btn.dataset.cat,
                body: btn.dataset.content,
                showCta: false
            });
        });
    });

    // Smart Pre-fill Appointment Form from Department or Doctor cards
    const deptSelect = document.getElementById('department-select');
    const docSelect = document.getElementById('doctor-select');

    document.querySelectorAll('.dept-link[data-dept]').forEach(link => {
        link.addEventListener('click', () => {
            if (deptSelect) deptSelect.value = link.dataset.dept;
        });
    });

    document.querySelectorAll('.book-doc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (deptSelect && btn.dataset.dept) deptSelect.value = btn.dataset.dept;
            if (docSelect && btn.dataset.doctor) docSelect.value = btn.dataset.doctor;
        });
    });
}

/* ==========================================================================
   12. LANGUAGE SELECTOR FEEDBACK
   ========================================================================== */
function initLanguageSwitcher() {
    const langSelect = document.getElementById('language-select');
    if (!langSelect) return;

    const labels = {
        en: 'English (International)',
        fr: 'Français (Genève)',
        de: 'Deutsch (Zürich)',
        es: 'Español (Internacional)'
    };

    langSelect.addEventListener('change', (e) => {
        const code = e.target.value;
        showToast('Language Updated', `Interface language set to ${labels[code] || code.toUpperCase()}.`);
    });
}

/* ==========================================================================
   13. BACK TO TOP BUTTON
   ========================================================================== */
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}