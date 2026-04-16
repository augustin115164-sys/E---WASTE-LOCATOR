/* ═══════════════════════════════════════════════════════════════════════
   eLocate — Facility Provider Portal
   Integrated into index.html | Matches eLocate violet glassmorphism theme

   EmailJS Setup (optional — works in demo mode without it):
   1. Sign up at https://www.emailjs.com (free)
   2. Create a Gmail service → copy Service ID
   3. Create TWO templates with vars:
      {{to_email}} {{to_name}} {{booking_id}} {{facility_name}}
      {{date}} {{time}} {{item_category}} {{service_type}} {{status}} {{message}}
   4. Replace the four values below
═══════════════════════════════════════════════════════════════════════ */

const PROVIDER_CONFIG = {
  EMAILJS_PUBLIC_KEY  : 'z_X95RBthzXIPfOjo',
  EMAILJS_SERVICE_ID  : 'service_pyvz2d3',
  USER_EMAIL_TEMPLATE : 'template_5tc99en',
  OWNER_EMAIL_TEMPLATE: 'template_tgzu628',
};

const DEMO_MODE = Object.values(PROVIDER_CONFIG).some(v => v.startsWith('YOUR_'));

/* ── kg weight estimates per category ── */
const WEIGHT_MAP = { mobile:0.2, laptop:2.1, computer:2.1, tv:8, battery:0.5, appliance:15, other:1 };

/* ── module state ── */
let _providerSession  = null;
let _bookingFilter    = 'all';
let _bookingSearch    = '';
let _cancelBid        = null;
let _cancelReason     = '';
let _charts           = {};

/* ═══════════════════════════════════════════════════════════════════════
   BOOT — wires everything once DOM is ready
═══════════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {

  /* Logout button inside dashboard */
  document.getElementById('provider-logout-btn')
    ?.addEventListener('click', providerLogout);

  /* Reschedule min-date */
  const rsDate = document.getElementById('pdash-rs-date');
  if (rsDate) rsDate.min = new Date().toISOString().split('T')[0];

  /* Auth modal — close on backdrop click */
  document.getElementById('provider-auth-modal')
    ?.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeProviderAuthModal();
    });

  /* Close button */
  document.getElementById('provider-auth-close')
    ?.addEventListener('click', closeProviderAuthModal);

  /* Tab switchers */
  document.getElementById('tab-provider-login')
    ?.addEventListener('click', () => switchAuthTab('login'));
  document.getElementById('tab-provider-signup')
    ?.addEventListener('click', () => switchAuthTab('signup'));

  /* Form handlers */
  document.getElementById('provider-login-form')
    ?.addEventListener('submit', handleProviderLogin);
  document.getElementById('provider-signup-form')
    ?.addEventListener('submit', handleProviderSignup);

  /* Google Sign-in Handler */
  document.getElementById('provider-google-btn')?.addEventListener('click', async () => {
    try {
      showToastMsg('Connecting to Google...', 'info');
      const { initializeApp, getApp, getApps } = await import("https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js");
      const { getAuth, signInWithPopup, GoogleAuthProvider } = await import("https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js");

      const firebaseConfig = {
        apiKey:            "AIzaSyAssnw75F9_sN24m5f-OSKHqHPHyWIfDJY",
        authDomain:        "default-gemini-project-80d01.firebaseapp.com",
        projectId:         "default-gemini-project-80d01",
        storageBucket:     "default-gemini-project-80d01.firebasestorage.app",
        messagingSenderId: "528130993534",
        appId:             "1:528130993534:web:59efd7f4b143ed10f9172f",
        measurementId:     "G-9D2WXYBKNB"
      };

      const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();

      const result = await signInWithPopup(auth, provider);
      const pUser = result.user;

      let existingProviders = getProviders();
      let found = existingProviders.find(p => p.email === pUser.email);
      if (!found) {
        showToastMsg('Your Google email is not registered as a Facility Provider.', 'error');
        // Prevent login session if not registered
        throw new Error('Not registered');
      }
      saveSession(found);
      closeProviderAuthModal();
      showProviderDashboard();
      showToastMsg('Provider Signed in with Google successfully!', 'success');
    } catch (err) {
      console.error(err);
      const friendlyErrors = {
        'auth/popup-closed-by-user':     'Sign in cancelled. Please try again.',
        'auth/popup-blocked':            'Popup was blocked. Please allow popups.',
        'auth/operation-not-allowed':    'Google sign-in is not enabled in Firebase Console.',
        'auth/unauthorized-domain':      'This domain is not authorised in Firebase.',
        'auth/network-request-failed':   'Network error. Please check your connection.'
      };
      const msg = friendlyErrors[err.code] || `Firebase error: ${err.message}`;
      showToastMsg(msg, 'error');
    }
  });

  /* Restore session silently */
  const raw = localStorage.getItem('ewaste_provider_session')
           || localStorage.getItem('elocate_provider_session');
  if (raw) {
    try { _providerSession = JSON.parse(raw); } catch (_) {}
  }

  /* Auto-open if running on the dedicated provider page */
  if (window.location.pathname.includes('provider')) {
    openProviderPortal();
  }
});

/* ═══════════════════════════════════════════════════════════════════════
   PORTAL ENTRY POINT
═══════════════════════════════════════════════════════════════════════ */
function openProviderPortal() {
  const p = getSessionProvider();
  if (p) {
    showProviderDashboard();
  } else {
    const modal = document.getElementById('provider-auth-modal');
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    switchAuthTab('login');
  }
}

function closeProviderAuthModal() {
  document.getElementById('provider-auth-modal')?.classList.remove('active');
  document.body.style.overflow = '';
  if (window.location.pathname.includes('provider.html')) {
    window.location.href = 'index.html';
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   AUTH TAB SWITCH
═══════════════════════════════════════════════════════════════════════ */
function switchAuthTab(tab) {
  const login  = document.getElementById('provider-login-container');
  const signup = document.getElementById('provider-signup-container');
  const tLogin = document.getElementById('tab-provider-login');
  const tSignup= document.getElementById('tab-provider-signup');
  if (!login || !signup) return;

  if (tab === 'login') {
    login.classList.remove('hidden');
    signup.classList.add('hidden');
    tLogin?.classList.add('active');
    tSignup?.classList.remove('active');
  } else {
    login.classList.add('hidden');
    signup.classList.remove('hidden');
    tSignup?.classList.add('active');
    tLogin?.classList.remove('active');
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   LOGIN HANDLER
═══════════════════════════════════════════════════════════════════════ */
function handleProviderLogin(e) {
  e.preventDefault();
  const emailOrMobile = document.getElementById('pl-email')?.value.trim();
  const password      = document.getElementById('pl-password')?.value;
  if (!emailOrMobile || !password) { showToastMsg('Please fill all fields.', 'error'); return; }

  const providers = getProviders();

  /* Support both hashed (new) and plain-text (legacy app.js) passwords */
  const found = providers.find(p =>
    (p.email === emailOrMobile || p.mobile === emailOrMobile) &&
    (p.passwordHash === simpleHash(password) || p.password === password)
  );

  if (!found) {
    showToastMsg('Invalid credentials. Please try again.', 'error');
    return;
  }

  saveSession(found);
  closeProviderAuthModal();
  showProviderDashboard();
}

/* ═══════════════════════════════════════════════════════════════════════
   SIGNUP HANDLER
═══════════════════════════════════════════════════════════════════════ */
function handleProviderSignup(e) {
  e.preventDefault();
  const get  = id => document.getElementById(id)?.value || '';
  const pass = get('ps-password');
  const conf = get('ps-confirm');

  if (pass.length < 8) { showToastMsg('Password must be ≥ 8 characters.', 'error'); return; }
  if (pass !== conf)   { showToastMsg('Passwords do not match.', 'error'); return; }

  const cats = [...(document.querySelectorAll('#ps-categories option:checked') || [])]
                 .map(o => o.text);

  const provider = {
    id           : 'prov-' + Date.now(),
    company      : get('ps-company'),
    owner        : get('ps-owner'),
    mobile       : get('ps-mobile'),
    email        : get('ps-email'),
    website      : get('ps-website'),
    type         : get('ps-type'),
    license      : get('ps-license'),
    gst          : get('ps-gst'),
    address      : get('ps-address'),
    city         : get('ps-city'),
    state        : get('ps-state'),
    pincode      : get('ps-pincode'),
    zone         : get('ps-zone'),
    pickup       : document.getElementById('ps-pickup')?.checked ?? false,
    dropoff      : document.getElementById('ps-dropoff')?.checked ?? true,
    categories   : cats,
    days         : get('ps-days'),
    hours        : get('ps-hours'),
    desc         : get('ps-desc'),
    passwordHash : simpleHash(pass),
    password     : pass,   /* keep plain for legacy login compat */
    verified     : false,
    active       : true,
    acceptBookings: true,
    rating       : '4.5',
    createdAt    : new Date().toISOString(),
  };

  const providers = getProviders();
  if (providers.find(p => p.email === provider.email)) {
    showToastMsg('An account with this email already exists.', 'error'); return;
  }
  providers.push(provider);
  saveProviders(providers);
  saveSession(provider);
  closeProviderAuthModal();
  showProviderDashboard();
  showToastMsg('Welcome! Registration submitted — pending verification.', 'success');
}

/* ═══════════════════════════════════════════════════════════════════════
   SHOW / HIDE DASHBOARD
═══════════════════════════════════════════════════════════════════════ */
function showProviderDashboard() {
  /* Hide the main site */
  document.getElementById('main-website')?.classList.add('hidden');

  /* Show the dashboard */
  const dash = document.getElementById('provider-dashboard');
  if (!dash) { console.warn('[provider.js] #provider-dashboard not found'); return; }
  dash.classList.remove('hidden');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  /* Render data */
  _loadDashboardData();
}

function hideProviderDashboard() {
  document.getElementById('provider-dashboard')?.classList.add('hidden');
  document.getElementById('main-website')?.classList.remove('hidden');
}

/* alias used by app.js redirect */
function loadProviderDashboard() { showProviderDashboard(); }

function providerLogout() {
  _providerSession = null;
  localStorage.removeItem('ewaste_provider_session');
  localStorage.removeItem('elocate_provider_session');
  hideProviderDashboard();
  showToastMsg('Logged out successfully.', 'info');
}

/* ═══════════════════════════════════════════════════════════════════════
   DASHBOARD DATA LOADER
═══════════════════════════════════════════════════════════════════════ */
function _loadDashboardData() {
  const p = getSessionProvider();
  if (!p) { providerLogout(); return; }

  /* Top bar */
  setText('pdash-facility-name', p.company || 'My Facility');
  const badge = document.getElementById('pdash-verified-badge');
  if (badge) {
    badge.textContent = p.verified ? '✓ Verified Partner' : '⏳ Pending Verification';
    badge.className   = 'req-status ' + (p.verified ? 'status-completed' : 'status-pending');
  }
  const acceptTog = document.getElementById('pdash-accept-toggle');
  if (acceptTog) acceptTog.checked = p.acceptBookings !== false;

  /* Greeting */
  const hr = new Date().getHours();
  const gr = hr < 12 ? 'Good Morning' : hr < 17 ? 'Good Afternoon' : 'Good Evening';
  setText('pdash-greeting', `${gr}, ${p.owner || p.company} 👋`);

  /* Stats */
  const bookings  = getProviderBookings(p);
  const pending   = bookings.filter(b => b.status === 'pending').length;
  const confirmed = bookings.filter(b => b.status === 'confirmed').length;
  const completed = bookings.filter(b => b.status === 'completed').length;
  const totalKg   = bookings
    .filter(b => b.status === 'completed')
    .reduce((s, b) => s + (WEIGHT_MAP[b.category || b.itemCategory || 'other'] || 1), 0);

  countTo('ps-total',     bookings.length);
  countTo('ps-pending',   pending);
  countTo('ps-confirmed', confirmed);
  countTo('ps-completed', completed);
  countTo('ps-kg',        Math.round(totalKg));
  countTo('ps-co2',       Math.round(totalKg * 2.5));

  /* Notification badge */
  const nb = document.getElementById('pdash-notif-count');
  if (nb) { nb.textContent = pending; nb.classList.toggle('hidden', pending === 0); }

  /* Render panels */
  _renderRecentList(bookings.slice(-5).reverse());
  _renderBookingsTable(bookings);
  _loadProfileFields(p);

  /* Active toggle button label */
  const activeBtn = document.getElementById('pdash-active-toggle-btn');
  if (activeBtn) activeBtn.textContent = p.active !== false ? '🔴 Deactivate Listing' : '🟢 Activate Listing';
}

/* ═══════════════════════════════════════════════════════════════════════
   PANE SWITCHER
═══════════════════════════════════════════════════════════════════════ */
function providerSwitchPane(pane, btn) {
  document.querySelectorAll('.pdash-pane').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.pdash-nav-item').forEach(el => el.classList.remove('active'));
  document.getElementById('pane-' + pane)?.classList.add('active');
  btn?.classList.add('active');

  if (pane === 'bookings')  _renderBookingsTable(getProviderBookings(getSessionProvider()));
  if (pane === 'analytics') _renderCharts();
}

/* ═══════════════════════════════════════════════════════════════════════
   RECENT LIST (overview pane)
═══════════════════════════════════════════════════════════════════════ */
function _renderRecentList(bookings) {
  const el = document.getElementById('pdash-recent-list');
  if (!el) return;
  if (!bookings.length) {
    el.innerHTML = '<p style="color:var(--text-muted);font-size:.9rem">No booking requests yet. Your listings will appear here once users book with you.</p>';
    return;
  }
  el.innerHTML = bookings.map(b => `
    <div class="pdash-req-card">
      <div>
        <div class="pdash-req-id">${bId(b)}</div>
        <div class="pdash-req-sub">${bName(b)} · ${bCat(b)} · ${bDate(b)}</div>
      </div>
      <div class="pdash-req-actions">
        ${statusBadge(b.status || 'pending')}
        ${(b.status||'pending')==='pending' ? `<button class="pdash-action-btn success" onclick="providerAction('confirm','${bId(b)}')">✅ Confirm</button>` : ''}
      </div>
    </div>`).join('');
}

/* ═══════════════════════════════════════════════════════════════════════
   BOOKINGS TABLE
═══════════════════════════════════════════════════════════════════════ */
function _renderBookingsTable(all) {
  const tbody = document.getElementById('pdash-bookings-tbody');
  if (!tbody) return;

  let list = all;
  if (_bookingFilter !== 'all') list = list.filter(b => (b.status||'pending') === _bookingFilter);
  if (_bookingSearch) {
    const q = _bookingSearch.toLowerCase();
    list = list.filter(b =>
      bId(b).toLowerCase().includes(q) ||
      bName(b).toLowerCase().includes(q)
    );
  }

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:2rem">No bookings match this filter</td></tr>`;
    return;
  }

  tbody.innerHTML = list.reverse().map(b => {
    const status = b.status || 'pending';
    const id     = bId(b);
    const cc  = status === 'pending';
    const cr  = status === 'pending' || status === 'confirmed';
    const ccp = status === 'confirmed';
    const cx  = status === 'pending' || status === 'confirmed';

    return `<tr>
      <td><span class="pdash-booking-id">${id}</span></td>
      <td>${bName(b)}<div style="font-size:.75rem;color:var(--text-muted)">${bEmail(b)}</div></td>
      <td>${bCat(b)}</td>
      <td>${bSvc(b)}</td>
      <td>${bDate(b)}<div style="font-size:.75rem;color:var(--text-muted)">${bTime(b)}</div></td>
      <td>${statusBadge(status)}</td>
      <td><div class="pdash-action-btns">
        ${cc  ? `<button class="pdash-action-btn success" onclick="providerAction('confirm','${id}')">✅ Confirm</button>` : ''}
        ${cr  ? `<button class="pdash-action-btn blue"    onclick="providerAction('reschedule','${id}')">🔄</button>` : ''}
        ${ccp ? `<button class="pdash-action-btn"         onclick="providerAction('complete','${id}')">✔ Done</button>` : ''}
        ${cx  ? `<button class="pdash-action-btn danger"  onclick="providerAction('cancel','${id}')">✕ Reject</button>` : ''}
      </div></td>
    </tr>`;
  }).join('');
}

function providerFilterTab(filter, btn) {
  _bookingFilter = filter;
  document.querySelectorAll('.pdash-filter-tab').forEach(t => t.classList.remove('active'));
  btn?.classList.add('active');
  _renderBookingsTable(getProviderBookings(getSessionProvider()));
}

function providerSearchBookings(val) {
  _bookingSearch = val.toLowerCase();
  _renderBookingsTable(getProviderBookings(getSessionProvider()));
}

/* ═══════════════════════════════════════════════════════════════════════
   BOOKING ACTIONS
═══════════════════════════════════════════════════════════════════════ */
function providerAction(action, bid) {
  const bookings = getAllBookings();
  const b = bookings.find(x => bId(x) === bid);
  if (!b) return;

  if (action === 'confirm') {
    b.status = 'confirmed';
    saveAllBookings(bookings);
    _sendUserEmail(b, 'Confirmed', '✅ Great news! Your booking has been confirmed.');
    showToastMsg('Booking confirmed — customer notified.', 'success');
    _loadDashboardData();

  } else if (action === 'reschedule') {
    _cancelBid = bid;
    setText('pdash-rs-bid', bid);
    document.getElementById('pdash-reschedule-overlay')?.classList.add('active');

  } else if (action === 'complete') {
    b.status = 'completed';
    saveAllBookings(bookings);
    _sendUserEmail(b, 'Completed', '🌿 Your e-waste has been successfully recycled. Thank you!');
    showToastMsg('Booking completed — customer notified.', 'success');
    _loadDashboardData();

  } else if (action === 'cancel') {
    _cancelBid    = bid;
    _cancelReason = '';
    _renderCancelReasons();
    document.getElementById('pdash-other-wrap')?.classList.add('hidden');
    document.getElementById('pdash-cancel-overlay')?.classList.add('active');
  }
}

/* Quick confirm from overview */
function providerQuickConfirm(bid) { providerAction('confirm', bid); }

/* Reschedule confirm */
function providerConfirmReschedule() {
  const date = document.getElementById('pdash-rs-date')?.value;
  const slot = document.getElementById('pdash-rs-slot')?.value;
  if (!date) { showToastMsg('Please pick a date.', 'warning'); return; }

  const bookings = getAllBookings();
  const b = bookings.find(x => bId(x) === _cancelBid);
  if (b) {
    b.status = 'confirmed';
    b.pickupDate = b.date = date;
    b.pickupTime = b.timeSlot = b.time = slot;
    saveAllBookings(bookings);
    _sendUserEmail(b, 'Rescheduled', `📅 Your booking has been rescheduled to ${date}, ${slot}.`);
  }
  document.getElementById('pdash-reschedule-overlay')?.classList.remove('active');
  showToastMsg('Rescheduled — customer notified.', 'success');
  _loadDashboardData();
}

/* Cancel reasons */
function _renderCancelReasons() {
  const reasons = [
    'Facility unavailable on selected date',
    'Item category not currently accepted',
    'Pickup area outside service range',
    'Equipment maintenance',
    'Other (specify)',
  ];
  const div = document.getElementById('pdash-reason-list');
  if (!div) return;
  div.innerHTML = reasons.map(r =>
    `<button class="pdash-reason-btn" onclick="selectCancelReason(this,'${r}')">${r}</button>`
  ).join('');
}

function selectCancelReason(btn, reason) {
  document.querySelectorAll('.pdash-reason-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  _cancelReason = reason;
  document.getElementById('pdash-other-wrap')
    ?.classList.toggle('hidden', !reason.includes('Other'));
}

function providerConfirmCancel() {
  if (!_cancelReason) { showToastMsg('Please select a reason.', 'warning'); return; }
  const reason = _cancelReason.includes('Other')
    ? (document.getElementById('pdash-other-reason')?.value.trim() || 'No reason given')
    : _cancelReason;

  const bookings = getAllBookings();
  const b = bookings.find(x => bId(x) === _cancelBid);
  if (b) {
    b.status = 'cancelled';
    b.cancelReason = reason;
    saveAllBookings(bookings);
    _sendUserEmail(b, 'Cancelled', `❌ Your booking was cancelled. Reason: ${reason}`);
  }
  document.getElementById('pdash-cancel-overlay')?.classList.remove('active');
  showToastMsg('Booking cancelled — customer notified.', 'info');
  _loadDashboardData();
}

/* ═══════════════════════════════════════════════════════════════════════
   ACCEPT TOGGLE
═══════════════════════════════════════════════════════════════════════ */
function providerToggleAccept() {
  const p  = getSessionProvider();
  const on = document.getElementById('pdash-accept-toggle')?.checked;
  p.acceptBookings = on;
  updateProvider(p);
  showToastMsg(on ? '✅ Now accepting bookings.' : '⏸ Stopped accepting bookings.', 'info');
}

/* ═══════════════════════════════════════════════════════════════════════
   ACTIVE TOGGLE
═══════════════════════════════════════════════════════════════════════ */
function providerToggleActive() {
  const p = getSessionProvider();
  p.active = !p.active;
  updateProvider(p);
  const btn = document.getElementById('pdash-active-toggle-btn');
  if (btn) btn.textContent = p.active ? '🔴 Deactivate Listing' : '🟢 Activate Listing';
  showToastMsg(p.active ? 'Facility visible to users.' : 'Facility hidden from search.', 'info');
}

/* ═══════════════════════════════════════════════════════════════════════
   NOTIFICATION BELL
═══════════════════════════════════════════════════════════════════════ */
function providerShowNotifs() {
  const n = getProviderBookings(getSessionProvider()).filter(b => (b.status||'pending') === 'pending').length;
  showToastMsg(n ? `🔔 You have ${n} pending booking(s).` : '🔕 No new notifications.', n ? 'warning' : 'info');
}

/* ═══════════════════════════════════════════════════════════════════════
   SAVE PROFILE
═══════════════════════════════════════════════════════════════════════ */
function providerSaveProfile() {
  const p   = getSessionProvider();
  const get = id => document.getElementById(id)?.value || '';
  p.company  = get('pp-company');
  p.owner    = get('pp-owner');
  p.mobile   = get('pp-phone');
  p.address  = get('pp-address');
  p.city     = get('pp-city');
  p.state    = get('pp-state');
  p.pincode  = get('pp-pin');
  p.desc     = get('pp-desc');
  p.openHour = get('pp-open');
  p.closeHour= get('pp-close');
  updateProvider(p);
  showToastMsg('Profile saved.', 'success');
  _loadDashboardData();
}

function _loadProfileFields(p) {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  set('pp-company', p.company);
  set('pp-owner',   p.owner);
  set('pp-phone',   p.mobile);
  set('pp-email',   p.email);
  set('pp-address', p.address);
  set('pp-city',    p.city);
  set('pp-state',   p.state);
  set('pp-pin',     p.pincode);
  set('pp-desc',    p.desc);
  set('pp-open',    p.openHour  || '09:00');
  set('pp-close',   p.closeHour || '18:00');
}

/* ═══════════════════════════════════════════════════════════════════════
   PUBLIC PREVIEW
═══════════════════════════════════════════════════════════════════════ */
function providerPreview() {
  const p    = getSessionProvider();
  const cats = (p.categories || []).map(c => `<span class="chip">${c}</span>`).join('');
  const svc  = [p.dropoff && 'Drop-Off', p.pickup && 'Home Pickup'].filter(Boolean).join(', ') || 'Drop-Off';
  document.getElementById('pdash-preview-content').innerHTML = `
    <div style="display:flex;gap:16px;align-items:flex-start;border-bottom:1px solid var(--border-color);padding-bottom:20px;margin-bottom:20px">
      <div style="width:56px;height:56px;border-radius:50%;background:var(--surface-hover);border:1px solid var(--border-hover);display:flex;align-items:center;justify-content:center;font-size:1.7rem;flex-shrink:0">
        ${p.logo ? `<img src="${p.logo}" style="width:56px;height:56px;border-radius:50%;object-fit:cover"/>` : '♻️'}
      </div>
      <div>
        <div style="font-family:var(--font-display);font-size:1.3rem;font-weight:800">${p.company}</div>
        <div style="font-size:.82rem;color:var(--text-muted)">${p.type || 'Authorized Recycler'}</div>
        ${p.verified ? '<span class="verified-badge">✓ Verified</span>' : '<span style="font-size:.75rem;color:#f59e0b;background:rgba(245,158,11,.15);border:1px solid rgba(245,158,11,.3);padding:2px 10px;border-radius:99px">⏳ Pending</span>'}
      </div>
    </div>
    <p style="color:var(--text-muted);font-size:.9rem;margin-bottom:1.5rem;line-height:1.6">${p.desc || 'No description.'}</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:.875rem;margin-bottom:1.5rem">
      <div><strong style="color:var(--text-muted);font-size:.72rem;text-transform:uppercase;display:block;margin-bottom:3px">Address</strong>${p.address}, ${p.city} ${p.pincode}</div>
      <div><strong style="color:var(--text-muted);font-size:.72rem;text-transform:uppercase;display:block;margin-bottom:3px">Hours</strong>${p.openHour||'09:00'} – ${p.closeHour||'18:00'}</div>
      <div><strong style="color:var(--text-muted);font-size:.72rem;text-transform:uppercase;display:block;margin-bottom:3px">Services</strong>${svc}</div>
      <div><strong style="color:var(--text-muted);font-size:.72rem;text-transform:uppercase;display:block;margin-bottom:3px">Rating</strong>⭐ ${p.rating||'4.5'}</div>
    </div>
    <div><strong style="color:var(--text-muted);font-size:.72rem;text-transform:uppercase;display:block;margin-bottom:8px">Accepted Categories</strong>
      <div class="chip-container">${cats || '<span style="color:var(--text-muted)">None configured</span>'}</div>
    </div>
    <button class="btn btn-primary" style="width:100%;margin-top:1.5rem;opacity:.5;cursor:not-allowed" disabled>📅 Book Now (Preview Only)</button>`;
  document.getElementById('pdash-preview-overlay')?.classList.add('active');
}

/* ═══════════════════════════════════════════════════════════════════════
   ANALYTICS CHARTS
═══════════════════════════════════════════════════════════════════════ */
function _renderCharts() {
  if (typeof Chart === 'undefined') return;
  const bookings = getProviderBookings(getSessionProvider());

  /* Weekly bar */
  const wLabels = ['Week 1','Week 2','Week 3','Week 4'];
  const wData   = wLabels.map((_, i) =>
    bookings.filter(b => Math.ceil(new Date(b.bookingTime||b.createdAt||Date.now()).getDate()/7) === i+1).length
    || Math.floor(Math.random()*5)+1
  );
  _destroyChart('wkChart');
  const wCtx = document.getElementById('pc-weekly')?.getContext('2d');
  if (wCtx) _charts['wkChart'] = new Chart(wCtx, {
    type:'bar',
    data:{ labels:wLabels, datasets:[{ label:'Bookings', data:wData,
      backgroundColor:'rgba(242,124,102,.5)', borderColor:'#f27c66',
      borderWidth:2, borderRadius:6 }]},
    options:{ responsive:true, plugins:{ legend:{ display:false } },
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,.05)' }, ticks:{ color:'#e2e8f0' } },
        y:{ grid:{ color:'rgba(255,255,255,.05)' }, ticks:{ color:'#e2e8f0', stepSize:1 } }
      }}
  });

  /* Category doughnut */
  const cats = {}; bookings.forEach(b => { const c = bCat(b); cats[c]=(cats[c]||0)+1; });
  const cL = Object.keys(cats).length ? Object.keys(cats) : ['Mobiles','Laptops','Batteries','TVs'];
  const cD = Object.keys(cats).length ? Object.values(cats) : [3,5,2,4];
  _destroyChart('catChart');
  const cCtx = document.getElementById('pc-category')?.getContext('2d');
  if (cCtx) _charts['catChart'] = new Chart(cCtx, {
    type:'doughnut',
    data:{ labels:cL, datasets:[{ data:cD,
      backgroundColor:['#f27c66','#a855f7','#38bdf8','#4ade80','#f59e0b','#ef4444'],
      borderWidth:0, hoverOffset:8 }]},
    options:{ responsive:true, cutout:'65%',
      plugins:{ legend:{ position:'bottom', labels:{ color:'#e2e8f0', padding:12, font:{size:11} } } }}
  });

  /* Pickup vs Drop-Off */
  const drops   = bookings.filter(b => bSvc(b).toLowerCase().includes('drop')).length || 3;
  const pickups = bookings.filter(b => bSvc(b).toLowerCase().includes('pickup')).length || 2;
  _destroyChart('svcChart');
  const sCtx = document.getElementById('pc-service')?.getContext('2d');
  if (sCtx) _charts['svcChart'] = new Chart(sCtx, {
    type:'pie',
    data:{ labels:['Drop-Off','Home Pickup'],
      datasets:[{ data:[drops, pickups], backgroundColor:['#f27c66','#a855f7'], borderWidth:0 }]},
    options:{ responsive:true,
      plugins:{ legend:{ position:'bottom', labels:{ color:'#e2e8f0', padding:12, font:{size:11} } } }}
  });
}

function _destroyChart(k) { if (_charts[k]) { _charts[k].destroy(); delete _charts[k]; } }

/* ═══════════════════════════════════════════════════════════════════════
   EMAIL (EmailJS)
═══════════════════════════════════════════════════════════════════════ */
async function _sendUserEmail(booking, statusLabel, message) {
  if (DEMO_MODE) { console.log(`[Demo] Email → user | ${statusLabel}: ${message}`); return; }
  try {
    const p = getSessionProvider();
    await emailjs.send(PROVIDER_CONFIG.EMAILJS_SERVICE_ID, PROVIDER_CONFIG.USER_EMAIL_TEMPLATE, {
      to_email      : bEmail(booking),
      to_name       : bName(booking),
      booking_id    : bId(booking),
      facility_name : p?.company || '',
      date          : bDate(booking),
      time          : bTime(booking),
      item_category : bCat(booking),
      service_type  : bSvc(booking),
      status        : statusLabel,
      message,
    });
  } catch (err) { console.warn('[Provider] EmailJS err:', err); }
}

/* ═══════════════════════════════════════════════════════════════════════
   STORAGE HELPERS
═══════════════════════════════════════════════════════════════════════ */
function getProviders() {
  try {
    const a = JSON.parse(localStorage.getItem('ewaste_providers')  || '[]');
    const b = JSON.parse(localStorage.getItem('elocate_providers') || '[]');
    const merged = [...a];
    b.forEach(x => { if (!merged.find(y => y.id === x.id)) merged.push(x); });
    return merged;
  } catch { return []; }
}

function saveProviders(list) {
  localStorage.setItem('ewaste_providers',  JSON.stringify(list));
  localStorage.setItem('elocate_providers', JSON.stringify(list));
}

function updateProvider(p) {
  const list = getProviders();
  const idx  = list.findIndex(x => x.id === p.id);
  if (idx >= 0) list[idx] = p; else list.push(p);
  saveProviders(list);
  saveSession(p);
  _providerSession = p;
}

function saveSession(p) {
  localStorage.setItem('ewaste_provider_session',  JSON.stringify(p));
  localStorage.setItem('elocate_provider_session', JSON.stringify(p));
  _providerSession = p;
}

function getSessionProvider() {
  if (!_providerSession) {
    const raw = localStorage.getItem('ewaste_provider_session')
             || localStorage.getItem('elocate_provider_session');
    if (raw) try { _providerSession = JSON.parse(raw); } catch (_) {}
  }
  if (_providerSession) {
    return getProviders().find(p => p.id === _providerSession.id) || _providerSession;
  }
  return null;
}

function getAllBookings() {
  try { return JSON.parse(localStorage.getItem('ewaste_bookings') || '[]'); } catch { return []; }
}
function saveAllBookings(list) {
  localStorage.setItem('ewaste_bookings', JSON.stringify(list));
}

function getProviderBookings(p) {
  if (!p) return [];
  return getAllBookings().filter(b =>
    b.facilityId    === p.id ||
    (p.email && (b.facilityEmail?.toLowerCase()  === p.email.toLowerCase() ||
                 b.facility_email?.toLowerCase() === p.email.toLowerCase()))
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   BOOKING FIELD ACCESSORS (handles both booking.js & app.js field names)
═══════════════════════════════════════════════════════════════════════ */
const bId    = b => b.bookingId || b.id || '—';
const bName  = b => b.customerName  || b.userName  || b.name  || '—';
const bEmail = b => b.customerEmail || b.userEmail  || b.email || '';
const bCat   = b => b.itemDescription || b.itemCategory || b.category || '—';
const bDate  = b => b.pickupDate || b.date || '—';
const bTime  = b => b.pickupTime || b.timeSlot || b.time || '—';
const bSvc   = b => { const s = b.serviceType || b.type || 'drop-off'; return s==='pickup'?'Home Pickup':'Drop-Off'; };

/* ═══════════════════════════════════════════════════════════════════════
   UI UTILITIES
═══════════════════════════════════════════════════════════════════════ */
function statusBadge(status) {
  const map = {
    pending   : ['status-pending',   '⏳ Pending'],
    confirmed : ['status-scheduled', '✅ Confirmed'],
    completed : ['status-completed', '✔ Completed'],
    cancelled : ['req-status',       '✕ Cancelled'],
  };
  const [cls, label] = map[status] || ['req-status', status];
  const extra = status==='cancelled'
    ? 'background:rgba(239,68,68,.15);color:#f87171;border:1px solid rgba(239,68,68,.3)'
    : '';
  return `<span class="req-status ${cls}" style="${extra}">${label}</span>`;
}

function simpleHash(str) {
  return btoa(unescape(encodeURIComponent(str + ':elocate')));
}

function countTo(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let v = 0; const step = Math.ceil(target/25)||1;
  const iv = setInterval(() => { v = Math.min(v+step,target); el.textContent=v; if(v>=target) clearInterval(iv); }, 35);
}

function setText(id, txt) { const el=document.getElementById(id); if(el) el.textContent=txt; }

function showToastMsg(msg, type='info') {
  /* Try native showToast from app.js first */
  if (typeof showToast === 'function') { showToast(msg, type, 4000); return; }
  const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
  const t = document.createElement('div');
  t.style.cssText = `
    background:var(--surface-hover,#1c1f28);border:1px solid var(--border-hover,rgba(255,255,255,.15));
    border-left:4px solid ${type==='success'?'#22c55e':type==='error'?'#ef4444':type==='warning'?'#f59e0b':'#3b82f6'};
    border-radius:10px;padding:12px 16px;min-width:260px;font-size:.875rem;
    color:var(--text-main,#fff);box-shadow:0 8px 32px rgba(0,0,0,.3);
    animation:fadeUp .25s ease;pointer-events:auto;`;
  t.innerHTML = `${icons[type]||'ℹ️'} ${msg}`;
  let c = document.getElementById('toast-container');
  if (!c) { c=document.createElement('div'); c.id='toast-container'; c.className='toast-container'; document.body.appendChild(c); }
  c.appendChild(t);
  setTimeout(() => t.remove(), 4500);
}
