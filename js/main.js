document.documentElement.classList.add('js');
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

$('#year').textContent = new Date().getFullYear();

// Theme toggle (follows the device setting until the visitor chooses)
const themeBtn = $('#theme-toggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const isDark = () => {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : systemDark.matches;
};
const labelTheme = () => themeBtn.setAttribute('aria-label', `Switch to ${isDark() ? 'light' : 'dark'} theme`);
themeBtn.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
  labelTheme();
});
systemDark.addEventListener('change', labelTheme);
labelTheme();

// Mobile menu
const menuBtn = $('#menu-toggle');
const nav = $('#nav');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
};
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

// Project filter
const filterBtns = $$('[data-filter]');
filterBtns.forEach((btn) => btn.addEventListener('click', () => {
  filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  const filter = btn.dataset.filter;
  $$('.project').forEach((p) => { p.hidden = filter !== 'all' && p.dataset.category !== filter; });
}));

// Dialogs: close button and click on the backdrop
$$('dialog').forEach((dialog) => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
});

// Certificate viewer
const certModal = $('#cert-modal');
const certLinks = [...$$('.cert')];
const fullImage = $('#full-image');
let certIndex = 0;
const showCert = (index) => {
  certIndex = (index + certLinks.length) % certLinks.length;
  const link = certLinks[certIndex];
  fullImage.src = link.href;
  fullImage.alt = `Certificate: ${link.dataset.title}`;
  $('#cert-modal-title').textContent = link.dataset.title;
};
certLinks.forEach((link, i) => link.addEventListener('click', (e) => {
  e.preventDefault();
  showCert(i);
  certModal.showModal();
}));
$('#cert-prev').addEventListener('click', () => showCert(certIndex - 1));
$('#cert-next').addEventListener('click', () => showCert(certIndex + 1));
certModal.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') showCert(certIndex - 1);
  if (e.key === 'ArrowRight') showCert(certIndex + 1);
});

// CV password gate.
// Note: this only hides the button. The file itself is public in the repository.
const CV_HASH = '5e33d0628e93297a7a51c727038e11a3e5c94d0c7540670868f0290196881c62';
const cvModal = $('#cv-modal');
const passwordInput = $('#cv-password');
const submitBtn = $('#submit-password');
const errorMsg = $('#error-msg');
const contactMsg = $('#contact-owner-msg');
let failCount = 0;

async function hashPassword(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

$('#view-cv-btn').addEventListener('click', () => {
  failCount = 0;
  passwordInput.value = '';
  errorMsg.textContent = '';
  contactMsg.hidden = true;
  submitBtn.disabled = false;
  submitBtn.textContent = 'Unlock CV';
  cvModal.showModal();
  passwordInput.focus();
});

$('#cv-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (await hashPassword(passwordInput.value.trim()) === CV_HASH) {
    const link = document.createElement('a');
    link.href = 'assets/CV-ALMARIO.docx';
    link.download = 'CV-ALMARIO.docx';
    link.click();
    cvModal.close();
    return;
  }
  failCount += 1;
  if (failCount >= 3) {
    errorMsg.textContent = 'Too many incorrect attempts.';
    contactMsg.hidden = false;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Locked';
  } else {
    errorMsg.textContent = `Incorrect password. Attempt ${failCount} of 3.`;
    passwordInput.select();
  }
});
