/* ═══════════════════════════════════════════════════════════════════
   E-WASTE LOCATOR — FACILITY BOOKING SYSTEM
   EmailJS Integration for direct provider email notifications
   ═══════════════════════════════════════════════════════════════════

   SETUP INSTRUCTIONS (EmailJS - Free Plan: 200 emails/month):
   ─────────────────────────────────────────────────────────────
   1. Go to https://www.emailjs.com/ and create a FREE account
   2. Add an Email Service (Gmail recommended):
      Dashboard → Email Services → Add New Service → Gmail → Connect
   3. Create an Email Template:
      Dashboard → Email Templates → Create New Template
      Use these exact variable names in your template:
        {{facility_name}}    {{facility_address}}   {{facility_email}}
        {{customer_name}}    {{customer_email}}     {{customer_mobile}}
        {{pickup_address}}   {{pickup_date}}        {{item_description}}
        {{booking_id}}       {{booking_time}}
   4. Copy your credentials below:
      - Public Key  → Dashboard → Account → General → Public Key
      - Service ID  → Dashboard → Email Services → your service ID
      - Template ID → Dashboard → Email Templates → your template ID
   ─────────────────────────────────────────────────────────────────  */

const EMAILJS_PUBLIC_KEY  = 'z_X95RBthzXIPfOjo';   // ← replace
const EMAILJS_SERVICE_ID  = 'service_pyvz2d3';            // ← replace
const EMAILJS_CUSTOMER_TEMPLATE = 'template_5tc99en'; // ← replace
const EMAILJS_PROVIDER_TEMPLATE = 'template_tgzu628'; // ← replace

// ─── Set to true while EmailJS is not yet configured ───────────────
// In demo mode the booking is saved locally and you see a success
// message, but no real email is dispatched.
const DEMO_MODE = (
  EMAILJS_PUBLIC_KEY  === 'YOUR_EMAILJS_PUBLIC_KEY' ||
  EMAILJS_SERVICE_ID  === 'YOUR_SERVICE_ID'         ||
  EMAILJS_CUSTOMER_TEMPLATE === 'YOUR_CUSTOMER_TEMPLATE_ID' ||
  EMAILJS_PROVIDER_TEMPLATE === 'YOUR_PROVIDER_TEMPLATE_ID'
);

// ─── Initialise EmailJS (safe – only when configured) ──────────────
if (!DEMO_MODE) {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}


// ═══════════════════════ DOM REFERENCES ════════════════════════════

const overlay     = document.getElementById('booking-modal-overlay');
const closeBtn    = document.getElementById('booking-close-btn');
const form        = document.getElementById('booking-form');
const submitBtn   = document.getElementById('booking-submit-btn');
const submitText  = submitBtn?.querySelector('.booking-submit-text');
const submitLoader= submitBtn?.querySelector('.booking-submit-loader');
const statusBanner= document.getElementById('booking-status-banner');

const fields = {
  name    : document.getElementById('bk-name'),
  email   : document.getElementById('bk-email'),
  mobile  : document.getElementById('bk-mobile'),
  date    : document.getElementById('bk-date'),
  address : document.getElementById('bk-address'),
  items   : document.getElementById('bk-items'),
};

const errors = {
  name    : document.getElementById('bk-name-error'),
  email   : document.getElementById('bk-email-error'),
  mobile  : document.getElementById('bk-mobile-error'),
  date    : document.getElementById('bk-date-error'),
  address : document.getElementById('bk-address-error'),
  items   : document.getElementById('bk-items-error'),
};

// ═══════════════════════ OPEN / CLOSE MODAL ════════════════════════

/**
 * Called from the result card "Book Pickup" button in app.js
 * @param {number} facilityId
 * @param {string} facilityName
 * @param {string} facilityAddress
 */
function openBookingModal(facilityId, facilityName, facilityAddress) {
  // Look up full facility data to get the provider email
  const facility = (typeof facilities !== 'undefined')
    ? facilities.find(f => f.id === facilityId)
    : null;

  // Populate hidden fields
  document.getElementById('booking-facility-id').value      = facilityId;
  document.getElementById('booking-facility-email').value   = facility?.email || '';
  document.getElementById('booking-facility-address').value = facilityAddress;

  // Populate header
  document.getElementById('booking-facility-name').textContent = facilityName;

  // Pre-fill customer info from session if available
  try {
    const session = JSON.parse(localStorage.getItem('ewaste_session') || '{}');
    if (session.name && fields.name)  fields.name.value  = session.name;
    if (session.email && fields.email) fields.email.value = session.email;
    if (session.phone && fields.mobile) fields.mobile.value = session.phone.replace(/^\+91/, '').slice(0, 10);
  } catch (_) {}

  // Set min date to today
  fields.date.min = new Date().toISOString().split('T')[0];

  // Reset form state
  resetFormState();

  // Show overlay
  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => overlay.classList.add('visible'));

  // Focus first empty field
  setTimeout(() => {
    const firstEmpty = Object.values(fields).find(f => !f.value);
    (firstEmpty || fields.name).focus();
  }, 300);
}

function closeBookingModal() {
  overlay.classList.remove('visible');
  document.body.style.overflow = '';
  setTimeout(() => {
    overlay.style.display = 'none';
    form.reset();
    resetFormState();
  }, 300);
}

function resetFormState() {
  // Clear all field errors
  Object.values(errors).forEach(el => {
    el.textContent = '';
    el.style.display = 'none';
  });
  Object.values(fields).forEach(el => el.classList.remove('bk-error', 'bk-success'));

  // Hide status banner
  statusBanner.style.display = 'none';
  statusBanner.className = 'booking-status-banner';

  // Re-enable submit button
  setSubmitting(false);
}

// ─── Close handlers ────────────────────────────────────────────────
if (closeBtn) closeBtn.addEventListener('click', closeBookingModal);
if (overlay)  overlay.addEventListener('click', e => {
  if (e.target === overlay) closeBookingModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && overlay?.classList.contains('visible')) {
    closeBookingModal();
  }
});

// ═══════════════════════ FORM VALIDATION ═══════════════════════════

function validate() {
  let valid = true;

  const rules = {
    name   : { test: v => v.trim().length >= 2,              msg: 'Please enter your full name (min 2 chars).' },
    email  : { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), msg: 'Please enter a valid email address.' },
    mobile : { test: v => /^\d{10}$/.test(v.trim()),         msg: 'Please enter a valid 10-digit mobile number.' },
    date   : { test: v => v && new Date(v) >= new Date(new Date().toDateString()), msg: 'Please select a future pickup date.' },
    address: { test: v => v.trim().length >= 10,             msg: 'Please enter a complete address (min 10 chars).' },
    items  : { test: v => v.trim().length >= 5,              msg: 'Please describe the items to be picked up.' },
  };

  for (const [key, rule] of Object.entries(rules)) {
    const el    = fields[key];
    const errEl = errors[key];
    const val   = el.value;

    if (!rule.test(val)) {
      errEl.textContent = rule.msg;
      errEl.style.display = 'block';
      el.classList.add('bk-error');
      el.classList.remove('bk-success');
      valid = false;
    } else {
      errEl.textContent = '';
      errEl.style.display = 'none';
      el.classList.remove('bk-error');
      el.classList.add('bk-success');
    }
  }
  return valid;
}

// Live validation on change
Object.entries(fields).forEach(([key, el]) => {
  el.addEventListener('input', () => {
    const errEl = errors[key];
    if (el.classList.contains('bk-error') || el.classList.contains('bk-success')) {
      // re-evaluate just this field
      const rules = {
        name   : v => v.trim().length >= 2,
        email  : v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
        mobile : v => /^\d{10}$/.test(v.trim()),
        date   : v => v && new Date(v) >= new Date(new Date().toDateString()),
        address: v => v.trim().length >= 10,
        items  : v => v.trim().length >= 5,
      };
      if (rules[key]?.(el.value)) {
        errEl.textContent = '';
        errEl.style.display = 'none';
        el.classList.remove('bk-error');
        el.classList.add('bk-success');
      } else {
        el.classList.add('bk-error');
        el.classList.remove('bk-success');
      }
    }
  });
});

// ═══════════════════════ SUBMIT HANDLER ════════════════════════════

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);

    // Build booking record
    const bookingId   = 'BK-' + Date.now();
    const bookingTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const facilityId      = document.getElementById('booking-facility-id').value;
    const facilityEmail   = document.getElementById('booking-facility-email').value;
    const facilityName    = document.getElementById('booking-facility-name').textContent;
    const facilityAddress = document.getElementById('booking-facility-address').value;

    const booking = {
      bookingId,
      bookingTime,
      facilityId,
      facilityName,
      facilityAddress,
      facilityEmail,
      customerName   : fields.name.value.trim(),
      customerEmail  : fields.email.value.trim(),
      customerMobile : fields.mobile.value.trim(),
      pickupAddress  : fields.address.value.trim(),
      pickupDate     : fields.date.value,
      itemDescription: fields.items.value.trim(),
      status         : 'pending',
    };

    // ─── Save to localStorage ──────────────────────────────────────
    saveBookingLocally(booking);

    // ─── Send Email ────────────────────────────────────────────────
    try {
      if (DEMO_MODE) {
        // Simulate delay for demo
        await new Promise(res => setTimeout(res, 1200));
        showBanner('success',
          `✅ Booking confirmed! <strong>ID: ${bookingId}</strong><br>
          <em>(Demo Mode — no real email sent. Configure EmailJS to enable real notifications.)</em>`
        );
      } else {
        const customerTemplateParams = {
          to_email            : booking.customerEmail,
          customer_email      : booking.customerEmail,
          to_name             : booking.customerName,
          customer_name       : booking.customerName,
          date                : formatDate(booking.pickupDate),
          pickup_date         : formatDate(booking.pickupDate),
          time                : booking.bookingTime,
          booking_time        : booking.bookingTime,
          address             : booking.pickupAddress,
          pickup_address      : booking.pickupAddress,
          item                : booking.itemDescription,
          item_description    : booking.itemDescription,
          booking_id          : booking.bookingId,
          facility_name       : booking.facilityName,
        };

        const providerTemplateParams = {
          to_email            : booking.facilityEmail || 'admin@elocate.app',
          facility_email      : booking.facilityEmail || 'admin@elocate.app',
          customer_name       : booking.customerName,
          customer_mobile     : booking.customerMobile,
          customer_email      : booking.customerEmail,
          address             : booking.pickupAddress,
          pickup_address      : booking.pickupAddress,
          date                : formatDate(booking.pickupDate),
          pickup_date         : formatDate(booking.pickupDate),
          time                : booking.bookingTime,
          booking_time        : booking.bookingTime,
          item                : booking.itemDescription,
          item_description    : booking.itemDescription,
          booking_id          : booking.bookingId,
          facility_name       : booking.facilityName,
        };

        await Promise.all([
          emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_CUSTOMER_TEMPLATE, customerTemplateParams),
          emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_PROVIDER_TEMPLATE, providerTemplateParams)
        ]);

        showBanner('success',
          `✅ Booking confirmed. Emails sent to both customer and provider.<br><strong>ID: ${bookingId}</strong>`
        );
      }

      // Update status in storage
      updateBookingStatus(bookingId, 'confirmed');

      // Disable form after success
      Object.values(fields).forEach(f => f.disabled = true);
      submitBtn.disabled = true;

    } catch (err) {
      console.error('EmailJS error:', err);
      showBanner('error',
        `❌ Booking saved locally but email delivery failed.<br>
        Error: ${err?.text || err?.message || 'Unknown error'}<br>
        <small>Check your EmailJS configuration in <code>booking.js</code>.</small>`
      );
    } finally {
      setSubmitting(false);
    }
  });
}

// ═══════════════════════ HELPERS ═══════════════════════════════════

function setSubmitting(on) {
  if (!submitBtn) return;
  submitBtn.disabled = on;
  if (submitText)  submitText.style.display  = on ? 'none'  : 'inline';
  if (submitLoader) submitLoader.style.display = on ? 'inline' : 'none';
}

function showBanner(type, html) {
  statusBanner.innerHTML = html;
  statusBanner.className = `booking-status-banner bk-banner-${type}`;
  statusBanner.style.display = 'block';
  statusBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function formatDate(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

// ─── localStorage persistence ──────────────────────────────────────

function saveBookingLocally(booking) {
  try {
    const all = JSON.parse(localStorage.getItem('ewaste_bookings') || '[]');
    all.unshift(booking);
    // Keep last 50 bookings only
    localStorage.setItem('ewaste_bookings', JSON.stringify(all.slice(0, 50)));
  } catch (_) {}
}

function updateBookingStatus(bookingId, status) {
  try {
    const all = JSON.parse(localStorage.getItem('ewaste_bookings') || '[]');
    const idx = all.findIndex(b => b.bookingId === bookingId);
    if (idx !== -1) {
      all[idx].status = status;
      localStorage.setItem('ewaste_bookings', JSON.stringify(all));
    }
  } catch (_) {}
}

// ─── Expose globally so app.js result-card buttons can call it ─────
window.openBookingModal = openBookingModal;
