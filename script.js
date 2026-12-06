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

  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

  const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const submitToWeb3Forms = async (formEl) => {
    const formData = new FormData(formEl);
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Unable to send your request right now.');
    }
    return data;
  };

  const quoteForm = document.getElementById('quoteForm');
  const quoteSummary = document.getElementById('quoteSummary');
  const quoteError = document.getElementById('quoteError');
  const quoteSubmitBtn = document.getElementById('quoteSubmitBtn');
  const quoteSubject = document.getElementById('quoteSubject');
  const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');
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
        el: document.getElementById('clientEmail'),
        validate: (v) => v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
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

    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (quoteError) {
        quoteError.textContent = '';
        quoteError.classList.remove('is-visible');
      }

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
      const email = document.getElementById('clientEmail').value.trim();
      const preferredContact = document.getElementById('preferredContact')?.value || 'Call or Text';
      const service = document.getElementById('serviceNeeded').value.trim();
      const address = document.getElementById('projectAddress').value.trim();
      const details = document.getElementById('projectDetails').value.trim();

      if (quoteSubject) {
        quoteSubject.value = `New Free Quote Request — ${service} (${name})`;
      }

      const originalBtnHtml = quoteSubmitBtn ? quoteSubmitBtn.innerHTML : '';
      if (quoteSubmitBtn) {
        quoteSubmitBtn.disabled = true;
        quoteSubmitBtn.textContent = 'Sending Request...';
      }

      try {
        await submitToWeb3Forms(quoteForm);

        if (quoteSummary) {
          quoteSummary.innerHTML = `
            <div><strong>Name:</strong> ${escapeHtml(name)}</div>
            <div><strong>Phone:</strong> ${escapeHtml(phone)}</div>
            ${email ? `<div><strong>Email:</strong> ${escapeHtml(email)}</div>` : ''}
            <div><strong>Preferred Contact:</strong> ${escapeHtml(preferredContact)}</div>
            <div><strong>Service Needed:</strong> ${escapeHtml(service)}</div>
            <div><strong>Address / Area:</strong> ${escapeHtml(address)}</div>
            <div><strong>Project Details:</strong> ${escapeHtml(details)}</div>
          `;
        }

        const messageText =
          `Hello TCasa Construction, I just submitted a free estimate request:\n` +
          `Name: ${name}\n` +
          `Phone: ${phone}\n` +
          (email ? `Email: ${email}\n` : '') +
          `Service: ${service}\n` +
          `Address/Area: ${address}\n` +
          `Details: ${details}`;

        if (sendWhatsappBtn) {
          sendWhatsappBtn.href = `https://wa.me/13478633813?text=${encodeURIComponent(messageText)}`;
        }

        quoteForm.reset();
        if (quoteFormContainer) quoteFormContainer.style.display = 'none';
        quoteSuccess?.classList.add('is-visible');
      } catch (err) {
        if (quoteError) {
          quoteError.textContent =
            'We could not submit the form right now. Please try again, or call/text (516) 400-3940 or WhatsApp (347) 863-3813.';
          quoteError.classList.add('is-visible');
        }
      } finally {
        if (quoteSubmitBtn) {
          quoteSubmitBtn.disabled = false;
          quoteSubmitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  resetQuoteBtn?.addEventListener('click', () => {
    quoteSuccess?.classList.remove('is-visible');
    if (quoteFormContainer) quoteFormContainer.style.display = 'block';
  });

  // 6. Handyman Visit Booking Modal (Powered by Web3Forms)
  const handymanModal = document.getElementById('handymanModal');
  const openHandymanModalBtn = document.getElementById('openHandymanModalBtn');
  const closeHandymanModalBtn = document.getElementById('closeHandymanModalBtn');
  const handymanForm = document.getElementById('handymanForm');
  const handymanFormContainer = document.getElementById('handymanFormContainer');
  const handymanSuccess = document.getElementById('handymanSuccess');
  const handymanSummary = document.getElementById('handymanSummary');
  const handymanError = document.getElementById('handymanError');
  const hmSubmitBtn = document.getElementById('hmSubmitBtn');
  const hmSubject = document.getElementById('hmSubject');
  const hmWhatsappBtn = document.getElementById('hmWhatsappBtn');
  const hmResetBtn = document.getElementById('hmResetBtn');
  const hmPhoneInput = document.getElementById('hmPhone');

  const openHandymanModal = () => {
    if (!handymanModal) return;
    handymanModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('hmName')?.focus(), 50);
  };

  const closeHandymanModal = () => {
    if (!handymanModal) return;
    handymanModal.hidden = true;
    document.body.style.overflow = '';
  };

  openHandymanModalBtn?.addEventListener('click', openHandymanModal);
  closeHandymanModalBtn?.addEventListener('click', closeHandymanModal);

  handymanModal?.addEventListener('click', (e) => {
    if (e.target === handymanModal) closeHandymanModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && handymanModal && !handymanModal.hidden) {
      closeHandymanModal();
    }
  });

  hmPhoneInput?.addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    if (digits.length > 6) {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length > 3) {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    } else {
      e.target.value = digits;
    }
  });

  if (handymanForm) {
    const hmFields = [
      { el: document.getElementById('hmName'), validate: (v) => v.trim().length >= 2 },
      { el: document.getElementById('hmPhone'), validate: (v) => v.replace(/\D/g, '').length >= 10 },
      { el: document.getElementById('hmEmail'), validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
      { el: document.getElementById('hmArea'), validate: (v) => v.trim().length > 0 },
      { el: document.getElementById('hmTasks'), validate: (v) => v.trim().length >= 6 },
    ];

    hmFields.forEach(({ el, validate }) => {
      el?.addEventListener('input', () => {
        if (validate(el.value)) el.closest('.form-field')?.classList.remove('has-error');
      });
      el?.addEventListener('change', () => {
        if (validate(el.value)) el.closest('.form-field')?.classList.remove('has-error');
      });
    });

    handymanForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (handymanError) {
        handymanError.textContent = '';
        handymanError.classList.remove('is-visible');
      }

      let isValid = true;
      let firstInvalid = null;

      hmFields.forEach(({ el, validate }) => {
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

      const name = document.getElementById('hmName').value.trim();
      const phone = document.getElementById('hmPhone').value.trim();
      const email = document.getElementById('hmEmail').value.trim();
      const area = document.getElementById('hmArea').value.trim();
      const tasks = document.getElementById('hmTasks').value.trim();

      if (hmSubject) {
        hmSubject.value = `New Handyman Visit Request — ${name} (${area})`;
      }

      const originalBtnHtml = hmSubmitBtn ? hmSubmitBtn.innerHTML : '';
      if (hmSubmitBtn) {
        hmSubmitBtn.disabled = true;
        hmSubmitBtn.textContent = 'Sending Request...';
      }

      try {
        await submitToWeb3Forms(handymanForm);

        if (handymanSummary) {
          handymanSummary.innerHTML = `
            <div><strong>Name:</strong> ${escapeHtml(name)}</div>
            <div><strong>Phone:</strong> ${escapeHtml(phone)}</div>
            <div><strong>Email:</strong> ${escapeHtml(email)}</div>
            <div><strong>Service Area:</strong> ${escapeHtml(area)}</div>
            <div><strong>Repair / Punch List:</strong> ${escapeHtml(tasks)}</div>
          `;
        }

        const body =
          `Hello TCasa Construction, I just booked a Handyman & Home Maintenance visit:\n\n` +
          `Name: ${name}\n` +
          `Phone: ${phone}\n` +
          `Email: ${email}\n` +
          `Service Area: ${area}\n\n` +
          `Repair / Punch List:\n${tasks}`;

        if (hmWhatsappBtn) {
          hmWhatsappBtn.href = `https://wa.me/13478633813?text=${encodeURIComponent(body)}`;
        }

        handymanForm.reset();
        if (handymanFormContainer) handymanFormContainer.style.display = 'none';
        handymanSuccess?.classList.add('is-visible');
      } catch (err) {
        if (handymanError) {
          handymanError.textContent =
            'We could not submit the form right now. Please try again, or send your list on WhatsApp at (347) 863-3813.';
          handymanError.classList.add('is-visible');
        }
      } finally {
        if (hmSubmitBtn) {
          hmSubmitBtn.disabled = false;
          hmSubmitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  hmResetBtn?.addEventListener('click', () => {
    handymanSuccess?.classList.remove('is-visible');
    if (handymanFormContainer) handymanFormContainer.style.display = 'block';
  });
})();
