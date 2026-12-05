/* TCasa Construction — Interactive Website Controls */
(function () {
  'use strict';

  // 1. Sticky Header Scroll Elevation
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Mobile Menu Toggle
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Service Cards & Area Chips -> Pre-fill Quote Form & Scroll
  const serviceSelect = document.getElementById('serviceNeeded');
  const addressInput = document.getElementById('projectAddress');
  const quoteSection = document.getElementById('quote');
  const quoteFormContainer = document.getElementById('quoteFormContainer');
  const quoteSuccess = document.getElementById('quoteSuccess');

  const focusQuoteForm = () => {
    if (quoteSuccess && quoteSuccess.classList.contains('is-visible')) {
      quoteSuccess.classList.remove('is-visible');
      if (quoteFormContainer) quoteFormContainer.style.display = 'block';
    }
    if (quoteSection) {
      quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const svc = btn.getAttribute('data-select-service');
      if (serviceSelect && svc) {
        serviceSelect.value = svc;
        serviceSelect.closest('.form-field')?.classList.remove('has-error');
      }
      focusQuoteForm();
      setTimeout(() => document.getElementById('clientName')?.focus({ preventScroll: true }), 450);
    });
  });

  document.querySelectorAll('[data-select-area]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const area = chip.getAttribute('data-select-area');
      if (addressInput && area) {
        addressInput.value = area;
        addressInput.closest('.form-field')?.classList.remove('has-error');
      }
      focusQuoteForm();
      setTimeout(() => document.getElementById('clientName')?.focus({ preventScroll: true }), 450);
    });
  });

  // 4. Client Reviews Interactive Highlight Switcher
  const reviewCards = Array.from(document.querySelectorAll('.review-card'));
  const prevReviewBtn = document.getElementById('prevReviewBtn');
  const nextReviewBtn = document.getElementById('nextReviewBtn');
  let activeReview = 0;

  const setActiveReview = (index) => {
    if (!reviewCards.length) return;
    activeReview = (index + reviewCards.length) % reviewCards.length;
    reviewCards.forEach((card, i) => {
      card.classList.toggle('is-highlighted', i === activeReview);
    });
  };

  prevReviewBtn?.addEventListener('click', () => setActiveReview(activeReview - 1));
  nextReviewBtn?.addEventListener('click', () => setActiveReview(activeReview + 1));

  // 5. Phone Formatting & Interactive Quote Form Validation
  const phoneInput = document.getElementById('clientPhone');
  phoneInput?.addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    if (digits.length > 6) {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length > 3) {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    } else {
      e.target.value = digits;
    }
  });

  const quoteForm = document.getElementById('quoteForm');
  const quoteSummary = document.getElementById('quoteSummary');
  const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');
  const sendEmailBtn = document.getElementById('sendEmailBtn');
  const resetQuoteBtn = document.getElementById('resetQuoteBtn');

  if (quoteForm) {
    const fields = [
      {
        el: document.getElementById('clientName'),
        validate: (v) => v.trim().length >= 2,
      },
      {
        el: document.getElementById('clientPhone'),
        validate: (v) => v.replace(/\D/g, '').length >= 10,
      },
      {
        el: document.getElementById('serviceNeeded'),
        validate: (v) => v.trim().length > 0,
      },
      {
        el: document.getElementById('projectAddress'),
        validate: (v) => v.trim().length >= 3,
      },
      {
        el: document.getElementById('projectDetails'),
        validate: (v) => v.trim().length >= 8,
      },
    ];

    fields.forEach(({ el, validate }) => {
      el?.addEventListener('input', () => {
        if (validate(el.value)) {
          el.closest('.form-field')?.classList.remove('has-error');
        }
      });
      el?.addEventListener('change', () => {
        if (validate(el.value)) {
          el.closest('.form-field')?.classList.remove('has-error');
        }
      });
    });

    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;
      let firstInvalid = null;

      fields.forEach(({ el, validate }) => {
        if (!el) return;
        const ok = validate(el.value);
        el.closest('.form-field')?.classList.toggle('has-error', !ok);
        if (!ok) {
          isValid = false;
          if (!firstInvalid) firstInvalid = el;
        }
      });

      if (!isValid) {
        firstInvalid?.focus();
        return;
      }

      const name = document.getElementById('clientName').value.trim();
      const phone = document.getElementById('clientPhone').value.trim();
      const service = document.getElementById('serviceNeeded').value.trim();
      const address = document.getElementById('projectAddress').value.trim();
      const details = document.getElementById('projectDetails').value.trim();

      const escapeHtml = (str) =>
        str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

      if (quoteSummary) {
        quoteSummary.innerHTML = `
          <div><strong>Name:</strong> ${escapeHtml(name)}</div>
          <div><strong>Phone:</strong> ${escapeHtml(phone)}</div>
          <div><strong>Service Needed:</strong> ${escapeHtml(service)}</div>
          <div><strong>Address / Area:</strong> ${escapeHtml(address)}</div>
          <div><strong>Project Details:</strong> ${escapeHtml(details)}</div>
        `;
      }

      const messageText =
        `Hello TCasa Construction, I would like a free estimate:\n` +
        `Name: ${name}\n` +
        `Phone: ${phone}\n` +
        `Service: ${service}\n` +
        `Address/Area: ${address}\n` +
        `Details: ${details}`;

      if (sendWhatsappBtn) {
        sendWhatsappBtn.href = `https://wa.me/13478633813?text=${encodeURIComponent(messageText)}`;
      }

      if (sendEmailBtn) {
        const subject = `Free Quote Request — ${service} (${name})`;
        sendEmailBtn.href = `mailto:tcasaconstruction@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(messageText)}`;
      }

      if (quoteFormContainer) quoteFormContainer.style.display = 'none';
      quoteSuccess?.classList.add('is-visible');
    });
  }

  resetQuoteBtn?.addEventListener('click', () => {
    quoteSuccess?.classList.remove('is-visible');
    if (quoteFormContainer) quoteFormContainer.style.display = 'block';
  });
})();
