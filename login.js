/* ═══════════════════════════════════════════════════════
   E-WASTE LOCATOR — LOGIN / SIGNUP PAGE LOGIC
   Vanilla JavaScript with Real Firebase Authentication
   ═══════════════════════════════════════════════════════ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber, 
  FacebookAuthProvider, 
  OAuthProvider, 

  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";

// ─── Firebase Configuration ───────────────────────────────────────────────
// STEP 1: Go to https://console.firebase.google.com
// STEP 2: Your Project → Project Settings (⚙) → General → Your apps → Web app
// STEP 3: Copy the firebaseConfig object and paste your values below.
//
// STEP 4 (Firebase Console): Authentication → Sign-in method → Enable Google
// STEP 5 (Firebase Console): Authentication → Settings → Authorized domains
//         Add: localhost, inspiring-bublanina-085886.netlify.app
// STEP 6 (Google Cloud Console): APIs & Services → Credentials → your API Key
//         Under "Website restrictions" add:
//           https://inspiring-bublanina-085886.netlify.app/*
//           http://localhost:5500/*
//           http://localhost/*
// ──────────────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            "AIzaSyAssnw75F9_sN24m5f-OSKHqHPHyWIfDJY",
  authDomain:        "default-gemini-project-80d01.firebaseapp.com",
  projectId:         "default-gemini-project-80d01",
  storageBucket:     "default-gemini-project-80d01.firebasestorage.app",
  messagingSenderId: "528130993534",
  appId:             "1:528130993534:web:59efd7f4b143ed10f9172f",
  measurementId:     "G-9D2WXYBKNB"
};

// ─── Demo-mode detection ───────────────────────────────────────────────────
// Detects if the config still has placeholder values so the app degrades
// gracefully instead of crashing with auth/api-key-not-valid.
const PLACEHOLDER_PATTERNS = [
  'PASTE_YOUR', 'YOUR_API_KEY', 'your-app-name', 'AIzaSyCX...xyz'
];
const isDemoMode = PLACEHOLDER_PATTERNS.some(p =>
  !firebaseConfig.apiKey || firebaseConfig.apiKey.includes(p) ||
  firebaseConfig.projectId.includes(p)
);

// Show a prominent warning banner if running with placeholder config
if (isDemoMode) {
  document.addEventListener('DOMContentLoaded', () => {
    const banner = document.createElement('div');
    banner.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; z-index: 99999;
      background: #f59e0b; color: #1c1917; padding: 12px 20px;
      font-weight: 700; font-size: 0.9rem; text-align: center;
      box-shadow: 0 2px 12px rgba(0,0,0,0.3);
    `;
    banner.innerHTML = `
      ⚠️ <strong>Firebase not configured.</strong>
      Open <code>login.js</code> and replace the placeholder values in
      <code>firebaseConfig</code> with your real Firebase project credentials.
      <a href="https://console.firebase.google.com" target="_blank"
         style="color:#1c1917; text-decoration:underline; margin-left:8px;">
        → Firebase Console
      </a>
    `;
    document.body.prepend(banner);
  });
}

let app, auth;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
} catch (e) {
  console.error('Firebase init failed:', e.message);
}

// ─── DOM References ─── //
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// Tabs & Panels
const tabBtns = $$('.auth-tab');
const panels = $$('.auth-panel');

// Social buttons
const btnGoogle = $('#btn-google');
const btnFacebook = $('#btn-facebook');
const btnApple = $('#btn-apple');
const btnTelegram = $('#btn-telegram');
const btnGuest = $('#btn-guest');

// Mobile OTP
const formMobile = $('#form-mobile');
const phoneInput = $('#phone-input');
const countryCode = $('#country-code');
const sendOtpBtn = $('#send-otp-btn');
const otpGroup = $('#otp-group');
const otpDigits = $$('.otp-digit');
const otpTimer = $('#otp-timer');
const otpCountdown = $('#otp-countdown');
const verifyOtpBtn = $('#verify-otp-btn');
const phoneError = $('#phone-error');

// Email form
const formEmail = $('#form-email');
const emailInput = $('#email-input');
const passwordInput = $('#password-input');
const passwordToggle = $('#password-toggle');
const emailSubmitBtn = $('#email-submit-btn');
const emailError = $('#email-error');
const passwordError = $('#password-error');
const forgotPassword = $('#forgot-password');
const formExtraLogin = $('#form-extra-login');

// Signup fields
const signupNameGroup = $('#signup-name-group');
const signupConfirmGroup = $('#signup-confirm-group');
const signupName = $('#signup-name');
const confirmPassword = $('#confirm-password');
const nameError = $('#name-error');
const confirmError = $('#confirm-error');
const termsText = $('#terms-text');

// Password strength
const passwordStrength = $('#password-strength');
const strengthFill = $('#strength-fill');
const strengthText = $('#strength-text');

// Auth toggle
const authToggleLink = $('#auth-toggle-link');
const authToggleSection = $('#auth-toggle-section');
const loginHeadingText = $('#login-heading-text');

// Loading & Toast
const loadingOverlay = $('#login-loading-overlay');
const loadingText = $('#loading-text');
const toastContainer = $('#login-toast-container');

// ─── State ─── //
let isSignupMode = false;
let otpTimerInterval = null;
let confirmationResult = null; // Stores Firebase phone auth result

// ═══════════════════ UTILITY FUNCTIONS ═══════════════════ //

function showToast(message, type = 'info', duration = 4000) {
  const toast = document.createElement('div');
  toast.className = `login-toast ${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function showLoading(message = 'Signing you in...') {
  loadingText.textContent = message;
  loadingOverlay.classList.add('visible');
}

function hideLoading() {
  loadingOverlay.classList.remove('visible');
}

function showError(el, message) {
  if (message) el.textContent = `⚠ ${message}`;
  el.classList.add('visible');
  el.previousElementSibling?.querySelector('.form-input')?.classList.add('error');
}

function clearError(el) {
  el.classList.remove('visible');
  el.previousElementSibling?.querySelector('.form-input')?.classList.remove('error');
}

function clearAllErrors() {
  $$('.form-error').forEach((e) => e.classList.remove('visible'));
  $$('.form-input').forEach((e) => e.classList.remove('error'));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^\d{7,15}$/.test(cleaned);
}

function checkPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;

  if (score <= 1) return { level: 'weak', label: 'Weak password' };
  if (score === 2) return { level: 'fair', label: 'Fair password' };
  if (score === 3) return { level: 'good', label: 'Good password' };
  return { level: 'strong', label: 'Strong password' };
}

/** Store session safely for other pages to detect */
function setSession(userData) {
  const session = {
    uid: userData.uid || null,
    name: userData.displayName || 'User',
    email: userData.email || '',
    phone: userData.phoneNumber || '',
    isGuest: userData.isGuest || false,
    loginTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
  localStorage.setItem('ewaste_session', JSON.stringify(session));
}

function redirectToDashboard() {
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1000);
}

// ═══════════════════ TAB SWITCHING ═══════════════════ //

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    tabBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    panels.forEach((p) => p.classList.remove('active'));
    $(`#panel-${tab}`).classList.add('active');
    clearAllErrors();
  });
});

// ═══════════════════ SIGNUP / LOGIN TOGGLE ═══════════════════ //

function updateAuthMode() {
  if (isSignupMode) {
    loginHeadingText.textContent = 'Create a new account';
    authToggleSection.innerHTML = `Already have an account? <a href="#" class="signup-link" id="auth-toggle-link">Sign in</a>`;
    emailSubmitBtn.textContent = 'Create Account';
    signupNameGroup.style.display = 'block';
    signupConfirmGroup.style.display = 'block';
    passwordStrength.classList.add('visible');
    termsText.style.display = 'block';
    formExtraLogin.style.display = 'none';
    passwordInput.setAttribute('autocomplete', 'new-password');

    tabBtns.forEach((b) => b.classList.remove('active'));
    $('#tab-email').classList.add('active');
    panels.forEach((p) => p.classList.remove('active'));
    $('#panel-email').classList.add('active');
  } else {
    loginHeadingText.textContent = 'Sign in to your account';
    authToggleSection.innerHTML = `Don't have an account? <a href="#" class="signup-link" id="auth-toggle-link">Create a new account</a>`;
    emailSubmitBtn.textContent = 'Sign In';
    signupNameGroup.style.display = 'none';
    signupConfirmGroup.style.display = 'none';
    passwordStrength.classList.remove('visible');
    termsText.style.display = 'none';
    formExtraLogin.style.display = 'flex';
    passwordInput.setAttribute('autocomplete', 'current-password');
  }
}

document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'auth-toggle-link') {
    e.preventDefault();
    isSignupMode = !isSignupMode;
    clearAllErrors();
    updateAuthMode();
  }
});

// ═══════════════════ PASSWORD TOGGLE & STRENGTH ═══════════════════ //

passwordToggle.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  passwordToggle.textContent = isPassword ? '🙈' : '👁️';
});

passwordInput.addEventListener('input', () => {
  if (!isSignupMode) return;
  const val = passwordInput.value;
  if (!val) {
    strengthFill.className = 'strength-fill';
    strengthText.textContent = '';
    return;
  }
  const { level, label } = checkPasswordStrength(val);
  strengthFill.className = `strength-fill ${level}`;
  strengthText.className = `strength-text ${level}`;
  strengthText.textContent = label;
});

// ═══════════════════ FIREBASE MOBILE OTP AUTH ═══════════════════ //

let mobileUsername = '';
const digitInputs = $$('.otp-digit');

// Auto-advance OTP inputs
digitInputs.forEach((input, index) => {
  input.addEventListener('input', (e) => {
    // Only allow numbers
    e.target.value = e.target.value.replace(/\D/g, '');
    if (e.target.value.length === 1 && index < digitInputs.length - 1) {
      digitInputs[index + 1].focus();
    }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && !e.target.value && index > 0) {
      digitInputs[index - 1].focus();
    }
  });
});

let otpInterval;
function startOtpTimer() {
  let timeLeft = 30;
  const countdown = $('#otp-countdown');
  const resendBtn = $('#resend-otp-btn');
  if (!countdown || !resendBtn) return;
  
  countdown.style.display = 'inline';
  resendBtn.style.display = 'none';
  
  clearInterval(otpInterval);
  otpInterval = setInterval(() => {
    timeLeft--;
    countdown.textContent = `00:${timeLeft < 10 ? '0' + timeLeft : timeLeft}`;
    if (timeLeft <= 0) {
      clearInterval(otpInterval);
      countdown.style.display = 'none';
      resendBtn.style.display = 'inline';
    }
  }, 1000);
}

$('#resend-otp-btn')?.addEventListener('click', (e) => {
  e.preventDefault();
  $('#send-otp-btn').click();
});

$('#send-otp-btn')?.addEventListener('click', async () => {
    clearAllErrors();
    const usernameInput = $('#mobile-username-input');
    const usernameError = $('#mobile-username-error');
    mobileUsername = usernameInput.value.trim();
    
    if (!mobileUsername) {
        showError(usernameError, 'Username cannot be empty');
        usernameInput.classList.add('error');
        return;
    }
    
    const phone = phoneInput.value.trim();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!isValidPhone(phone) || cleanedPhone.length !== 10) {
        showError(phoneError, 'Please enter a valid 10-digit mobile number');
        phoneInput.classList.add('error');
        return;
    }
    
    const fullPhone = `${countryCode.value}${phone}`;
    
    if (!window.recaptchaVerifier) {
      // Create Recaptcha Verifier once
      try {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          'size': 'normal',
          'callback': () => {
            // Recaptcha resolved
          },
          'expired-callback': () => {
             // Expired
             showToast('Recaptcha expired. Please try again.', 'error');
          }
        });
      } catch (err) {
        console.error("Recaptcha Init Error:", err);
      }
    }

    const btn = $('#send-otp-btn');
    const ogText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Sending OTP...';
    
    try {
      showToast('Solving Recaptcha & Sending OTP...', 'info');
      // Send OTP to Phone
      confirmationResult = await signInWithPhoneNumber(auth, fullPhone, window.recaptchaVerifier);
      showToast('OTP code sent successfully!', 'success');
      
      // UI Switch
      $('#phone-input-group').style.display = 'none';
      $('#otp-group').style.display = 'block';
      if(digitInputs[0]) digitInputs[0].focus();
      startOtpTimer();
    } catch (e) {
      console.error(e);
      // Let user retry recaptcha
      if (window.recaptchaVerifier) {
         try {
           const widgetId = await window.recaptchaVerifier.render();
           // Recaptcha may not expose reset safely inside module depending on the SDK version, 
           // usually RecaptchaVerifier deals with retries correctly if recreated or cleared.
         } catch(er){}
      }
      
      // Check for user-friendly error
      if (e.code === 'auth/invalid-phone-number') {
        showError(phoneError, 'Invalid phone number format for firebase.');
      } else if (e.code === 'auth/quota-exceeded') {
        showToast('SMS quota exceeded. Please try again later.', 'error');
      } else {
        showToast('Failed to send OTP: ' + e.message, 'error');
      }
    } finally {
      btn.textContent = ogText;
      btn.disabled = false;
    }
});

formMobile.addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#otp-error').style.display = 'none';
  
  const code = Array.from(digitInputs).map(i => i.value).join('');
  if (code.length < 6) {
    $('#otp-error').textContent = '⚠ Please enter all 6 digits of the OTP.';
    $('#otp-error').style.display = 'block';
    return;
  }
  
  if (!confirmationResult) {
     showToast('Session expired. Please request a new OTP.', 'error');
     return;
  }

  const btn = $('#verify-otp-btn');
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Verifying...';

  try {
    const result = await confirmationResult.confirm(code);
    const user = result.user;
    
    // Save to local session securely
    setSession({
      uid: user.uid,
      displayName: mobileUsername || 'User',
      phoneNumber: user.phoneNumber,
      isGuest: false
    });
    
    showToast('Signed in securely with Phone Number!', 'success');
    redirectToDashboard();
  } catch (err) {
    console.error(err);
    if(err.code === 'auth/code-expired') {
      $('#otp-error').textContent = '⚠ OTP Code has expired. Request a new one.';
    } else {
      $('#otp-error').textContent = '⚠ Invalid OTP Code. Please try again.';
    }
    $('#otp-error').style.display = 'block';
    digitInputs.forEach(i => i.value = '');
    digitInputs[0].focus();
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
});

// ═══════════════════ FIREBASE EMAIL AUTH ═══════════════════ //

formEmail.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAllErrors();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !isValidEmail(email)) {
    showError(emailError, 'Please enter a valid email address');
    return;
  }
  if (!password || password.length < 8) {
    showError(passwordError, 'Password must be at least 8 characters');
    return;
  }

  if (isDemoMode) {
    showLoading(isSignupMode ? 'Creating Demo Account...' : 'Signing Demo In...');
    setTimeout(() => {
      hideLoading();
      setSession({ displayName: isSignupMode ? signupName.value : 'Demo User', email: email });
      showToast('DEMO MODE: Authentication successful!', 'success');
      redirectToDashboard();
    }, 1500);
    return;
  }

  if (isSignupMode) {
    // ─── EMAIL SIGNUP ─── //
    const name = signupName.value.trim();
    const confirmPwd = confirmPassword.value;

    if (!name) {
      showError(nameError, 'Please enter your name');
      return;
    }
    if (password !== confirmPwd) {
      showError(confirmError, 'Passwords do not match');
      return;
    }

    showLoading('Creating your account...');

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      
      setSession(userCredential.user);
      hideLoading();
      showToast('Account created successfully! Welcome aboard! 🎉', 'success');
      redirectToDashboard();
    } catch (error) {
      hideLoading();
      console.error(error);
      if (error.code === 'auth/email-already-in-use') {
        showToast('Email is already in use. Please sign in.', 'error');
      } else {
        showToast(error.message, 'error');
      }
    }
  } else {
    // ─── EMAIL LOGIN ─── //
    showLoading('Signing you in...');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Remember me flag setup
      if ($('#remember-me').checked) {
        localStorage.setItem('ewaste_remember_email', email);
      } else {
        localStorage.removeItem('ewaste_remember_email');
      }

      setSession(userCredential.user);
      hideLoading();
      showToast('Welcome back! Signed in successfully.', 'success');
      redirectToDashboard();
    } catch (error) {
      hideLoading();
      console.error(error);
      if (error.code === 'auth/invalid-credential') {
        showToast('Invalid email or password.', 'error');
      } else {
        showToast(error.message, 'error');
      }
    }
  }
});

// ═══════════════════ FIREBASE SOCIAL AUTH ═══════════════════ //

function handleOauthProviderError(error) {
  console.error("OAuth Error:", error.code, error.message);
  hideLoading();

  const friendlyErrors = {
    'auth/popup-closed-by-user':     'Sign in cancelled. Please try again.',
    'auth/popup-blocked':            'Popup was blocked by your browser. Please allow popups for this site.',
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
                                     '🔑 Firebase API key is invalid. Open login.js and paste your real Firebase credentials from the Firebase Console.',
    'auth/api-key-not-valid':        '🔑 Firebase API key is invalid. Open login.js and paste your real Firebase credentials.',
    'auth/invalid-api-key':          '🔑 Firebase API key is invalid. Check your firebaseConfig in login.js.',
    'auth/operation-not-allowed':    '⚙️ Google sign-in is not enabled. Go to Firebase Console → Authentication → Sign-in method → Enable Google.',
    'auth/unauthorized-domain':      '🌐 This domain is not authorised. Add it in Firebase Console → Authentication → Settings → Authorized domains.',
    'auth/network-request-failed':   '📶 Network error. Check your internet connection and try again.',
    'auth/too-many-requests':        '⏳ Too many requests. Please wait a moment and try again.',
    'auth/user-disabled':            'This account has been disabled.',
  };

  const msg = friendlyErrors[error.code] || `Auth error: ${error.message}`;
  showToast(msg, 'error', 8000);
}

btnGoogle.addEventListener('click', () => {
  // Ensure real Google OAuth login as requested
  const provider = new GoogleAuthProvider();
  showLoading('Connecting to Google...');
  signInWithPopup(auth, provider)
    .then((result) => {
      const gUser = result.user;
      
      // Store requested Custom Data + standard session properties
      const customUser = {
        name: gUser.displayName || 'Google User',
        mobile: gUser.phoneNumber || '',
        type: "google"
      };

      localStorage.setItem('ewaste_session', JSON.stringify({
        uid: gUser.uid,
        name: customUser.name,
        email: gUser.email,
        phone: customUser.mobile,
        isGuest: false,
        loginMethod: customUser.type,
        loginTime: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      }));

      hideLoading();
      showToast('Signed in with Google successfully!', 'success');
      redirectToDashboard();
    }).catch(handleOauthProviderError);
});

btnFacebook.addEventListener('click', () => {
  // Always run Facebook in Demo Mode as requested
  showLoading('Connecting to Facebook (Demo)...');
  setTimeout(() => { 
    setSession({ displayName: 'Facebook Demo User', email: 'fb@demo.com', isGuest: false }); 
    hideLoading(); 
    showToast('Signed in with Facebook (Demo) successfully!', 'success');
    redirectToDashboard(); 
  }, 1500);
});

btnApple.addEventListener('click', () => {
  if (isDemoMode) {
    showLoading('Connecting to Apple (Demo)...');
    setTimeout(() => { hideLoading(); setSession({ displayName: 'Apple User', email: 'apple@demo.com' }); redirectToDashboard(); }, 1500);
    return;
  }
  // Apple Sign-In REQUIRES an Apple Developer account and specific Firebase setup
  const provider = new OAuthProvider('apple.com');
  showLoading('Connecting to Apple...');
  signInWithPopup(auth, provider)
    .then((result) => {
      setSession(result.user);
      hideLoading();
      showToast('Signed in with Apple successfully!', 'success');
      redirectToDashboard();
    }).catch(handleOauthProviderError);
});

if(btnTelegram) {
  btnTelegram.addEventListener('click', () => {
    showToast('Telegram auth is not natively supported by Firebase without custom backend auth.', 'info');
  });
}

// ═══════════════════ GUEST ACCESS (CUSTOM MODAL) ═══════════════════ //

const guestModal = $('#guest-modal');
const closeGuestModal = $('#close-guest-modal');
const confirmGuestBtn = $('#confirm-guest-btn');
const guestUsernameInput = $('#guest-username');
const guestError = $('#guest-error');

if (btnGuest && guestModal) {
  btnGuest.addEventListener('click', () => {
    guestModal.style.display = 'flex';
    guestUsernameInput.focus();
    guestUsernameInput.value = '';
    guestError.style.display = 'none';
  });

  closeGuestModal.addEventListener('click', () => {
    guestModal.style.display = 'none';
  });

  confirmGuestBtn.addEventListener('click', () => {
    const username = guestUsernameInput.value.trim();
    if (!username) {
      guestError.style.display = 'block';
      return;
    }
    
    guestError.style.display = 'none';
    guestModal.style.display = 'none';
    showLoading('Setting up guest access...');
    
    setTimeout(() => {
      hideLoading();
      const guestUser = {
        name: username,
        mobile: "",
        type: "guest"
      };

      localStorage.setItem('ewaste_session', JSON.stringify({
        uid: 'guest_' + Date.now(),
        name: guestUser.name,
        isGuest: true,
        loginMethod: guestUser.type,
        loginTime: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      }));

      showToast(`Welcome, ${username}! Continuing as guest.`, 'info');
      redirectToDashboard();
    }, 800);
  });
}

// ═══════════════════ FORGOT PASSWORD ═══════════════════ //

forgotPassword.addEventListener('click', (e) => {
  e.preventDefault();
  const email = emailInput.value.trim();

  if (!email || !isValidEmail(email)) {
    showToast('Please enter your email address first, then click "Forgot Password".', 'info');
    emailInput.focus();
    return;
  }

  showLoading('Sending reset link...');
  import("https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js").then(module => {
    module.sendPasswordResetEmail(auth, email).then(() => {
      hideLoading();
      showToast(`Password reset link sent to ${email}`, 'success');
    }).catch((error) => {
      hideLoading();
      showToast(`Error: ${error.message}`, 'error');
    });
  });
});

// ═══════════════════ INPUT FOCUS EFFECTS ═══════════════════ //

$$('.form-input').forEach((input) => {
  input.addEventListener('focus', () => {
    input.classList.remove('error');
    const errorEl = input.closest('.form-group')?.querySelector('.form-error');
    if (errorEl) errorEl.classList.remove('visible');
  });
});

// ═══════════════════ REMEMBERED EMAIL ═══════════════════ //

const rememberedEmail = localStorage.getItem('ewaste_remember_email');
if (rememberedEmail) {
  emailInput.value = rememberedEmail;
  const rememberCheckbox = $('#remember-me');
  if (rememberCheckbox) rememberCheckbox.checked = true;
}

// ═══════════════════ AUTO-REDIRECT & AUTH STATE ═══════════════════ //

// ═══════════════════ AUTO-REDIRECT & AUTH STATE ═══════════════════ //

// If user explicitly logged out, clear the flag and stay on the login page
const justLoggedOut = localStorage.getItem('ewaste_logged_out') === 'true';
if (justLoggedOut) {
  localStorage.removeItem('ewaste_logged_out');
}

onAuthStateChanged(auth, (user) => {
  // Don't auto-redirect if the user just explicitly logged out
  if (justLoggedOut) return;

  if (user) {
    // Already legitimately logged in via Firebase
    setSession(user);
    const inProgress = loadingOverlay.classList.contains('visible');
    if (!inProgress) {
      showToast('You are signed in as ' + (user.displayName || user.email) + '. Redirecting...', 'info');
      redirectToDashboard();
    }
  } else {
    // Check if a non-Firebase (guest/mobile/demo) session is still valid
    try {
      const currentSession = JSON.parse(localStorage.getItem('ewaste_session'));
      if (currentSession && !justLoggedOut && new Date(currentSession.expiresAt) > new Date()) {
        showToast('Resuming session...', 'info');
        redirectToDashboard();
      }
    } catch(e) {}
  }
});

// ═══════════════════ KEYBOARD NAVIGATION ═══════════════════ //

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const overlay = loadingOverlay;
    if (overlay.classList.contains('visible')) return; 
    window.location.href = 'index.html';
  }
});

// ═══════════════════ PARTICLE BACKGROUND ═══════════════════ //

function initParticles() {
  const canvas = document.createElement('canvas');
  canvas.className = 'login-bg-canvas';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrame;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.min(50, Math.floor((canvas.width * canvas.height) / 25000));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.3 + 0.1,
      });
    }
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34, 197, 94, ${p.opacity})`;
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(34, 197, 94, ${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    animFrame = requestAnimationFrame(drawParticles);
  }

  resize();
  createParticles();
  drawParticles();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });
}

initParticles();

console.log('%c♻ E-Waste Locator — Real Firebase Auth System Ready', 'color: #22c55e; font-weight: bold; font-size: 14px;');
