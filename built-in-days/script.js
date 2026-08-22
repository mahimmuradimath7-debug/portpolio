// Year in footer
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Mobile menu toggle
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');

if (burger && mobileMenu) {
  burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
}

// Contact form handling (Netlify Forms with instant UI feedback and graceful fallback)
const form = document.getElementById('contactForm');
const note = document.getElementById('cf-note');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : 'Send message';

    const formData = new FormData(form);
    const name = document.getElementById('cf-name').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const message = document.getElementById('cf-message').value.trim();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Transmitting...';
    }

    try {
      // Post to Netlify Form handler
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString()
      });

      if (response.ok) {
        if (note) {
          note.innerHTML = '<span style="color:var(--cyan); font-weight:600;">✓ Message sent! I\'ll be in touch with you shortly.</span>';
        }
        form.reset();
        if (submitBtn) {
          submitBtn.textContent = 'Transmitted ✓';
          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }, 3500);
        }
      } else {
        throw new Error('Form submission response not ok');
      }
    } catch (err) {
      // Fallback to mailto if running locally or if server handler is unavailable
      const subject = encodeURIComponent(`New project enquiry — ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:mahimmuradimath7@gmail.com?subject=${subject}&body=${body}`;
      
      if (note) {
        note.textContent = 'Opening your email client to complete transmission...';
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}
