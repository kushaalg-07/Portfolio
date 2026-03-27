// ============================================================
// app.js — Frontend JavaScript for Portfolio
// ============================================================
// This file handles:
//   1. Navbar scroll effect & mobile menu
//   2. Hero typing animation
//   3. Particle background
//   4. Scroll reveal animations
//   5. Skill bar animations
//   6. Contact form submission

// ─── 1. NAVBAR ───────────────────────────────────────────────
const navbar    = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
const allNavLinks = document.querySelectorAll('.nav-link');

// Add "scrolled" class to navbar when page is scrolled
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  updateActiveNavLink();
});

// Mobile menu toggle
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('open');
});

// Close mobile menu when a link is clicked
allNavLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
  });
});

// Highlight active nav link based on scroll position
function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY = window.scrollY + 100;

  sections.forEach(section => {
    const sectionTop    = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const sectionId     = section.getAttribute('id');
    const navLink       = document.querySelector(`.nav-link[href="#${sectionId}"]`);

    if (navLink) {
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        allNavLinks.forEach(l => l.classList.remove('active'));
        navLink.classList.add('active');
      }
    }
  });
}

// ─── 2. PARTICLE BACKGROUND ──────────────────────────────────
function createParticles() {
  const container = document.getElementById('particlesBg');
  if (!container) return;

  const colors = ['#00f5a0', '#2563eb', '#8b5cf6', '#60a5fa', '#a78bfa'];
  const count  = 40;

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');

    const size  = Math.random() * 4 + 1;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const delay = Math.random() * 15;
    const dur   = Math.random() * 20 + 10;
    const left  = Math.random() * 100;

    particle.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${left}%;
      bottom: -10px;
      animation-delay: ${delay}s;
      animation-duration: ${dur}s;
      opacity: 0;
      box-shadow: 0 0 ${size * 2}px ${color};
    `;

    container.appendChild(particle);
  }
}

createParticles();

// ─── 3. TYPING ANIMATION ──────────────────────────────────────
const titles  = [
  'BCA Student',
  'Indie Game Developer',
  'Web Developer',
  'Tech Enthusiast',
  'Creative Coder',
];

let titleIndex  = 0;
let charIndex   = 0;
let isDeleting  = false;
const typingEl  = document.getElementById('dynamicTitle');

function typeTitle() {
  if (!typingEl) return;

  const currentTitle = titles[titleIndex];

  if (isDeleting) {
    // Remove one character
    typingEl.textContent = currentTitle.substring(0, charIndex - 1);
    charIndex--;
  } else {
    // Add one character
    typingEl.textContent = currentTitle.substring(0, charIndex + 1);
    charIndex++;
  }

  let typeSpeed = isDeleting ? 60 : 110;

  if (!isDeleting && charIndex === currentTitle.length) {
    // Pause at end of word
    typeSpeed = 2000;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    // Move to next title
    isDeleting  = false;
    titleIndex  = (titleIndex + 1) % titles.length;
    typeSpeed   = 400;
  }

  setTimeout(typeTitle, typeSpeed);
}

// Start typing animation after a short delay
setTimeout(typeTitle, 1000);

// ─── 4. SCROLL REVEAL ANIMATIONS ─────────────────────────────
// We add a "reveal" class to elements we want to animate
// when they scroll into view.

function setupScrollReveal() {
  // Add reveal class to these elements
  const revealTargets = document.querySelectorAll(
    '.skill-card, .info-card, .about-paragraph, .highlight-tag, ' +
    '.contact-detail-item, .contact-form-wrapper, .contact-info, ' +
    '.about-visual, .about-text, .section-header'
  );

  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger delay for grid items
    if (el.classList.contains('skill-card') || el.classList.contains('info-card')) {
      el.style.transitionDelay = `${(i % 6) * 0.08}s`;
    }
  });
}

function checkReveal() {
  const reveals  = document.querySelectorAll('.reveal');
  const windowH  = window.innerHeight;

  reveals.forEach(el => {
    const elTop = el.getBoundingClientRect().top;
    if (elTop < windowH - 80) {
      el.classList.add('visible');
    }
  });
}

setupScrollReveal();
window.addEventListener('scroll', checkReveal, { passive: true });
// Check on load too
setTimeout(checkReveal, 100);

// ─── 5. SKILL BAR ANIMATIONS ─────────────────────────────────
// Animate the skill bars when they scroll into view
function animateSkillBars() {
  const skillBars = document.querySelectorAll('.skill-bar');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar   = entry.target;
        const level = bar.getAttribute('data-level');
        const fill  = bar.querySelector('.skill-fill');

        if (fill) {
          fill.style.setProperty('--w', `${level}%`);
          setTimeout(() => {
            fill.style.width = `${level}%`;
          }, 200);
        }
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  skillBars.forEach(bar => observer.observe(bar));
}

animateSkillBars();

// ─── 6. CONTACT FORM SUBMISSION ──────────────────────────────
const contactForm    = document.getElementById('contactForm');
const submitBtn      = document.getElementById('submitBtn');
const submitBtnText  = document.getElementById('submitBtnText');
const submitBtnLoader= document.getElementById('submitBtnLoader');
const formSuccess    = document.getElementById('formSuccess');
const formErrorEl    = document.getElementById('formError');
const formErrorText  = document.getElementById('formErrorText');

// Field references
const usernameInput  = document.getElementById('username');
const emailInput     = document.getElementById('email');
const messageInput   = document.getElementById('message');

// Error elements
const usernameError  = document.getElementById('usernameError');
const emailError     = document.getElementById('emailError');
const messageError   = document.getElementById('messageError');

// Simple email validator
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate form fields — returns true if all fields are valid
function validateForm() {
  let isValid = true;

  // Clear previous errors
  usernameError.textContent = '';
  emailError.textContent    = '';
  messageError.textContent  = '';

  if (!usernameInput.value.trim()) {
    usernameError.textContent = 'Please enter your name.';
    isValid = false;
  }

  if (!emailInput.value.trim()) {
    emailError.textContent = 'Please enter your email address.';
    isValid = false;
  } else if (!isValidEmail(emailInput.value.trim())) {
    emailError.textContent = 'Please enter a valid email (e.g. you@example.com).';
    isValid = false;
  }

  if (!messageInput.value.trim()) {
    messageError.textContent = 'Please write a message.';
    isValid = false;
  } else if (messageInput.value.trim().length < 10) {
    messageError.textContent = 'Message must be at least 10 characters.';
    isValid = false;
  }

  return isValid;
}

// Set submit button loading state
function setLoading(loading) {
  submitBtn.disabled = loading;
  submitBtnText.classList.toggle('hidden', loading);
  submitBtnLoader.classList.toggle('hidden', !loading);
}

// Handle form submission
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent page reload

    // Clear previous alerts
    formSuccess.classList.add('hidden');
    formErrorEl.classList.add('hidden');

    if (!validateForm()) return;

    setLoading(true);

    try {
      // Send data to the backend API
      const response = await fetch('/api/contact/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput.value.trim(),
          email:    emailInput.value.trim(),
          message:  messageInput.value.trim(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Show success message
        formSuccess.classList.remove('hidden');
        contactForm.reset(); // Clear the form fields
      } else {
        // Show error message from server
        formErrorText.textContent = data.message || 'Something went wrong.';
        formErrorEl.classList.remove('hidden');
      }
    } catch (error) {
      // Network or unexpected error
      formErrorText.textContent = 'Cannot connect to the server. Please try again later.';
      formErrorEl.classList.remove('hidden');
    } finally {
      setLoading(false);
    }
  });
}

// ─── Real-time field validation feedback ─────────────────────
usernameInput && usernameInput.addEventListener('input', () => {
  if (usernameInput.value.trim()) usernameError.textContent = '';
});

emailInput && emailInput.addEventListener('input', () => {
  if (isValidEmail(emailInput.value.trim())) emailError.textContent = '';
});

messageInput && messageInput.addEventListener('input', () => {
  if (messageInput.value.trim().length >= 10) messageError.textContent = '';
});
