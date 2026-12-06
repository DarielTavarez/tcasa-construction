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

  // Instant Sent Confirmation Popup & Toast Notification
  const sentModal = document.getElementById('sentModal');
  const sentModalTitle = document.getElementById('sentModalTitle');
  const sentModalText = document.getElementById('sentModalText');
  const sentModalSummary = document.getElementById('sentModalSummary');
  const sentModalWhatsappBtn = document.getElementById('sentModalWhatsappBtn');
  const closeSentModalBtn = document.getElementById('closeSentModalBtn');
  const sentModalDoneBtn = document.getElementById('sentModalDoneBtn');
  const sentToast = document.getElementById('sentToast');
  const sentToastMsg = document.getElementById('sentToastMsg');
  const closeToastBtn = document.getElementById('closeToastBtn');
  let toastTimer = null;

  const showToast = (msg) => {
    if (!sentToast) return;
    if (sentToastMsg) sentToastMsg.textContent = msg;
    sentToast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      sentToast.hidden = true;
    }, 6500);
  };

  closeToastBtn?.addEventListener('click', () => {
    if (sentToast) sentToast.hidden = true;
    if (toastTimer) clearTimeout(toastTimer);
  });

  const openSentModal = ({ title, text, summaryHtml, toastText, whatsappUrl }) => {
    if (sentModalTitle) sentModalTitle.textContent = title;
    if (sentModalText) sentModalText.textContent = text;
    if (sentModalSummary) sentModalSummary.innerHTML = summaryHtml;
    if (sentModalWhatsappBtn) {
      if (whatsappUrl) {
        sentModalWhatsappBtn.href = whatsappUrl;
        sentModalWhatsappBtn.hidden = false;
      } else {
        sentModalWhatsappBtn.hidden = true;
      }
    }
    if (sentModal) {
      sentModal.hidden = false;
      document.body.style.overflow = 'hidden';
      setTimeout(() => sentModalDoneBtn?.focus(), 50);
    }
    showToast(toastText || 'Sent! We received your request.');
  };

  const closeSentModal = () => {
    if (!sentModal) return;
    sentModal.hidden = true;
    document.body.style.overflow = '';
  };

  closeSentModalBtn?.addEventListener('click', closeSentModal);
  sentModalDoneBtn?.addEventListener('click', closeSentModal);
  sentModal?.addEventListener('click', (e) => {
    if (e.target === sentModal) closeSentModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sentModal && !sentModal.hidden) {
      closeSentModal();
    }
  });

  const submitToWeb3Forms = async (formEl) => {
    const formData = new FormData(formEl);
    const payload = {};
    formData.forEach((value, key) => {
      if (key === 'botcheck') {
        payload[key] = Boolean(value);
        return;
      }
      const trimmed = typeof value === 'string' ? value.trim() : value;
      if (key === 'email' && trimmed === '') return;
      payload[key] = trimmed;
    });

    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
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
  const quoteWhatsappSubmitBtn = document.getElementById('quoteWhatsappSubmitBtn');
  const quoteSubject = document.getElementById('quoteSubject');
  const quoteChannel = document.getElementById('quoteChannel');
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
        validate: (v) => v.trim().length >= 2,
      },
      {
        el: document.getElementById('projectDetails'),
        validate: (v) => v.trim().length >= 2,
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

    const handleQuoteSubmit = async (channel, activeBtn) => {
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
        if (quoteError) {
          quoteError.textContent = 'Please complete the highlighted required fields above before sending.';
          quoteError.classList.add('is-visible');
        }
        firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid?.focus();
        return;
      }

      const name = document.getElementById('clientName').value.trim();
      const phone = document.getElementById('clientPhone').value.trim();
      const email = document.getElementById('clientEmail').value.trim();
      const preferredContactEl = document.getElementById('preferredContact');
      if (channel === 'WhatsApp' && preferredContactEl) {
        preferredContactEl.value = 'WhatsApp';
      }
      const preferredContact = preferredContactEl?.value || channel;
      const service = document.getElementById('serviceNeeded').value.trim();
      const address = document.getElementById('projectAddress').value.trim();
      const details = document.getElementById('projectDetails').value.trim();

      if (quoteChannel) quoteChannel.value = channel;
      if (quoteSubject) {
        quoteSubject.value = `New Free Quote Request (${channel}) — ${service} (${name})`;
      }

      const waMessage =
        `Hello TCasa Construction, I would like a free quote:\n\n` +
        `Name: ${name}\n` +
        `Phone: ${phone}\n` +
        (email ? `Email: ${email}\n` : '') +
        `Service Needed: ${service}\n` +
        `Address / Area: ${address}\n` +
        `Project Details: ${details}`;
      const waUrl = `https://wa.me/13478633813?text=${encodeURIComponent(waMessage)}`;

      // Open WhatsApp immediately inside user gesture so browsers never block it
      if (channel === 'WhatsApp') {
        window.open(waUrl, '_blank', 'noopener');
      }

      const originalEmailHtml = quoteSubmitBtn ? quoteSubmitBtn.innerHTML : '';
      const originalWaHtml = quoteWhatsappSubmitBtn ? quoteWhatsappSubmitBtn.innerHTML : '';
      if (quoteSubmitBtn) quoteSubmitBtn.disabled = true;
      if (quoteWhatsappSubmitBtn) quoteWhatsappSubmitBtn.disabled = true;
      if (activeBtn) activeBtn.textContent = channel === 'WhatsApp' ? 'Opening WhatsApp...' : 'Sending...';

      try {
        await submitToWeb3Forms(quoteForm);

        const summaryHtml = `
          <div><strong>Sent Via:</strong> ${escapeHtml(channel)}</div>
          <div><strong>Name:</strong> ${escapeHtml(name)}</div>
          <div><strong>Phone:</strong> ${escapeHtml(phone)}</div>
          ${email ? `<div><strong>Email:</strong> ${escapeHtml(email)}</div>` : ''}
          <div><strong>Preferred Contact:</strong> ${escapeHtml(preferredContact)}</div>
          <div><strong>Service Needed:</strong> ${escapeHtml(service)}</div>
          <div><strong>Address / Area:</strong> ${escapeHtml(address)}</div>
          <div><strong>Project Details:</strong> ${escapeHtml(details)}</div>
        `;

        if (quoteSummary) quoteSummary.innerHTML = summaryHtml;

        quoteForm.reset();
        if (quoteFormContainer) quoteFormContainer.style.display = 'none';
        quoteSuccess?.classList.add('is-visible');

        openSentModal({
          title: channel === 'WhatsApp' ? 'WhatsApp Opened & Copy Sent!' : 'Your Quote Request Was Sent!',
          text:
            channel === 'WhatsApp'
              ? 'WhatsApp opened in a new tab with your quote pre-filled to (347) 863-3813 — just tap Send in WhatsApp! We also sent a copy straight to our team.'
              : 'We received your quote request right away! Our team will reach out shortly during business hours (Mon–Sat 8am–5pm).',
          summaryHtml,
          toastText:
            channel === 'WhatsApp'
              ? 'WhatsApp opened with your quote & copy sent!'
              : 'Quote request sent! We will reach out shortly.',
          whatsappUrl: channel === 'WhatsApp' ? waUrl : '',
        });
      } catch (err) {
        console.error('Web3Forms quote submit error:', err);
        if (channel === 'WhatsApp') {
          // WhatsApp already opened — still show confirmation with backup WhatsApp link
          const summaryHtml = `
            <div><strong>Sent Via:</strong> WhatsApp</div>
            <div><strong>Name:</strong> ${escapeHtml(name)}</div>
            <div><strong>Phone:</strong> ${escapeHtml(phone)}</div>
            <div><strong>Service Needed:</strong> ${escapeHtml(service)}</div>
            <div><strong>Address / Area:</strong> ${escapeHtml(address)}</div>
            <div><strong>Project Details:</strong> ${escapeHtml(details)}</div>
          `;
          openSentModal({
            title: 'WhatsApp Opened With Your Quote!',
            text: 'WhatsApp opened in a new tab with your pre-filled quote to (347) 863-3813. If it did not open, click "Open WhatsApp Chat" below.',
            summaryHtml,
            toastText: 'WhatsApp opened with your quote!',
            whatsappUrl: waUrl,
          });
        } else if (quoteError) {
          quoteError.textContent =
            (err && err.message ? `${err.message} ` : '') +
            'Please try again, or call/text (516) 400-3940 or WhatsApp (347) 863-3813.';
          quoteError.classList.add('is-visible');
        }
      } finally {
        if (quoteSubmitBtn) {
          quoteSubmitBtn.disabled = false;
          quoteSubmitBtn.innerHTML = originalEmailHtml;
        }
        if (quoteWhatsappSubmitBtn) {
          quoteWhatsappSubmitBtn.disabled = false;
          quoteWhatsappSubmitBtn.innerHTML = originalWaHtml;
        }
      }
    };

    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleQuoteSubmit('Email', quoteSubmitBtn);
    });

    quoteWhatsappSubmitBtn?.addEventListener('click', () => {
      handleQuoteSubmit('WhatsApp', quoteWhatsappSubmitBtn);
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
      { el: document.getElementById('hmEmail'), validate: (v) => v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
      { el: document.getElementById('hmArea'), validate: (v) => v.trim().length > 0 },
      { el: document.getElementById('hmTasks'), validate: (v) => v.trim().length >= 2 },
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
        if (handymanError) {
          handymanError.textContent = 'Please complete the highlighted required fields above before sending.';
          handymanError.classList.add('is-visible');
        }
        firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
            ${email ? `<div><strong>Email:</strong> ${escapeHtml(email)}</div>` : ''}
            <div><strong>Service Area:</strong> ${escapeHtml(area)}</div>
            <div><strong>Repair / Punch List:</strong> ${escapeHtml(tasks)}</div>
          `;
        }

        const body =
          `Hello TCasa Construction, I just booked a Handyman & Home Maintenance visit:\n\n` +
          `Name: ${name}\n` +
          `Phone: ${phone}\n` +
          (email ? `Email: ${email}\n` : '') +
          `Service Area: ${area}\n\n` +
          `Repair / Punch List:\n${tasks}`;

        if (hmWhatsappBtn) {
          hmWhatsappBtn.href = `https://wa.me/13478633813?text=${encodeURIComponent(body)}`;
        }

        handymanForm.reset();
        if (handymanFormContainer) handymanFormContainer.style.display = 'none';
        handymanSuccess?.classList.add('is-visible');
        showToast('Handyman visit request sent! We will reach out shortly.');
      } catch (err) {
        console.error('Web3Forms handyman submit error:', err);
        if (handymanError) {
          handymanError.textContent =
            (err && err.message ? `${err.message} ` : '') +
            'Please try again, or send your list on WhatsApp at (347) 863-3813.';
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
