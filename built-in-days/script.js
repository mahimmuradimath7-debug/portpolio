// Year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu toggle
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');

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

// Contact form -> opens the visitor's email client, pre-filled
const form = document.getElementById('contactForm');
const note = document.getElementById('cf-note');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('cf-name').value.trim();
  const email = document.getElementById('cf-email').value.trim();
  const message = document.getElementById('cf-message').value.trim();

  const subject = encodeURIComponent(`New project enquiry — ${name}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\n\n${message}`
  );

  window.location.href = `mailto:mahimmuradimath7@gmail.com?subject=${subject}&body=${body}`;

  note.textContent = 'Your email app should be opening now — thanks for reaching out!';
});
