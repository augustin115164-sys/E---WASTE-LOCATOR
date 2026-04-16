


/* ═══════════════════════════════════════════════════════
   E-WASTE LOCATOR — Application Logic
   Search, Map, Geolocation, Results
   Facility data loaded from data.js (989 companies)
   ═══════════════════════════════════════════════════════ */

// ─── Reset Scroll on Refresh ───
if (history.scrollRestoration) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);


// ─── DOM Elements ───
const mapSearchIn = document.getElementById('map-search-input');
const mapSearchBtn = document.getElementById('map-search-btn');
const mapLocateBtn = document.getElementById('map-locate-btn');
const resultsList = document.getElementById('results-list');
const resultsCount = document.getElementById('results-count');
const mapLoader = document.getElementById('map-loader');
const hamburgerBtn = document.getElementById('hamburger-btn');
const navLinks = document.querySelector('.nav-links');
const themeSwitcher = document.getElementById('theme-switcher');
const settingsBtn = document.getElementById('settings-btn');
const settingsDropdown = document.getElementById('settings-dropdown');

// ─── Settings Dropdown ───
if (settingsBtn && settingsDropdown) {
  settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    settingsDropdown.classList.toggle('active');
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!settingsDropdown.contains(e.target) && e.target !== settingsBtn) {
      settingsDropdown.classList.remove('active');
    }
  });

  // Stop propagation inside dropdown
  settingsDropdown.addEventListener('click', (e) => {
    e.stopPropagation();
  });
}

// ─── Authentication State ───
function initAuth() {
  const navLogin = document.getElementById('nav-login');
  const navAccount = document.getElementById('nav-account');
  const accountBtn = document.getElementById('nav-account-btn');
  const accountDropdown = document.getElementById('nav-account-dropdown');
  const accountName = document.getElementById('account-name');
  const accountEmail = document.getElementById('account-email');
  const accountMethod = document.getElementById('account-method');
  const accountDate = document.getElementById('account-date');
  const logoutBtn = document.getElementById('account-logout-btn');

  if (!navLogin || !navAccount) return;

  // Check valid session
  let session = null;
  try {
    session = JSON.parse(localStorage.getItem('ewaste_session'));
    if (session && new Date(session.expiresAt) <= new Date()) {
      localStorage.removeItem('ewaste_session');
      session = null;
    }
  } catch (e) {
    session = null;
  }

  if (session) {
    // User is logged in
    navLogin.style.display = 'none';
    navAccount.style.display = 'block';

    // Populate dropdown details
    accountName.textContent = session.name || session.phone || 'Guest User';

    if (session.email) {
      accountEmail.textContent = session.email;
      accountEmail.style.display = 'block';
    } else if (session.phone) {
      accountEmail.textContent = session.phone;
      accountEmail.style.display = 'block';
    } else {
      accountEmail.style.display = 'none';
    }

    let methodDisplay = session.loginMethod || 'Unknown';
    if (methodDisplay === 'mobile_otp') methodDisplay = 'Mobile OTP';
    accountMethod.textContent = methodDisplay;

    if (session.dateCreated) {
      const d = new Date(session.dateCreated);
      accountDate.textContent = d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    }

    // Toggle dropdown
    if (accountBtn && accountDropdown) {
      accountBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        accountDropdown.classList.toggle('active');
        if (settingsDropdown) settingsDropdown.classList.remove('active'); // Close settings if open
      });

      // Close when clicking outside
      document.addEventListener('click', (e) => {
        if (!accountDropdown.contains(e.target) && e.target !== accountBtn) {
          accountDropdown.classList.remove('active');
        }
      });
      accountDropdown.addEventListener('click', (e) => e.stopPropagation());
    }

    // Close account dropdown if settings is opened
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => {
        if (accountDropdown) accountDropdown.classList.remove('active');
      });
    }

    // Logout
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        // Clear local session immediately
        localStorage.removeItem('ewaste_session');
        localStorage.setItem('ewaste_logged_out', 'true'); // flag for login.js

        // Also sign out from Firebase to prevent auto-redirect on login page
        try {
          const { initializeApp, getApps } = await import('https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js');
          const { getAuth, signOut } = await import('https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js');
          const firebaseConfig = {
            apiKey: "AIzaSyAssnw75F9_sN24m5f-OSKHqHPHyWIfDJY",
            authDomain: "default-gemini-project-80d01.firebaseapp.com",
            projectId: "default-gemini-project-80d01",
            appId: "1:528130993534:web:59efd7f4b143ed10f9172f"
          };
          const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
          await signOut(getAuth(app));
        } catch (err) {
          console.warn('Firebase sign-out skipped (non-Firebase session):', err.message);
        }

        // Redirect to login page (fresh)
        window.location.href = 'login.html';
      });
    }

  } else {
    // User is logged out
    navLogin.style.display = 'inline-flex';
    navAccount.style.display = 'none';
  }
}

// Initialize Auth
initAuth();

// ─── Theme Management ───
const savedTheme = localStorage.getItem('ewaste_theme') || 'default';
if (savedTheme !== 'default') {
  document.documentElement.setAttribute('data-theme', savedTheme);
}
if (themeSwitcher) {
  themeSwitcher.value = savedTheme;
  themeSwitcher.addEventListener('change', (e) => {
    const selected = e.target.value;
    if (selected === 'default') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', selected);
    }
    localStorage.setItem('ewaste_theme', selected);
  });
}


// ─── Leaflet Map Setup ───
const map = L.map('map', {
  center: [20.5937, 78.9629],
  zoom: 5,
  zoomControl: false, // We'll manage controls to keep UI clean Swiggy style
  scrollWheelZoom: true,
});

// Require trackpad pinch (ctrl+wheel) or Ctrl+scroll to zoom map. Normal scroll will scroll the webpage.
document.getElementById('map').parentElement.addEventListener('wheel', (e) => {
  if (!e.ctrlKey) {
    e.stopPropagation();
  }
}, { capture: true });

// Ensure map renders fully when it comes into view (fixes grey tile issue)
const mapObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      setTimeout(() => map.invalidateSize(), 150);
    }
  });
});
mapObserver.observe(document.getElementById('map'));

// Google Maps Terrain Tiles (for a bright/vibrant look)
L.tileLayer('https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', {
  attribution: '&copy; <a href="https://www.google.com/maps">Google</a>',
  maxZoom: 21,
}).addTo(map);

// Add custom zoom control in desired position
L.control.zoom({ position: 'bottomright' }).addTo(map);

// Custom marker icons (Violet for Recyclers, Blue for Collection Centers)
function createIcon(type) {
  const color = type === 'Recycler' ? '#8b5cf6' : '#38bdf8';
  const shadow = type === 'Recycler' ? 'rgba(139,92,246,0.5)' : 'rgba(56,189,248,0.5)';
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width:32px;height:32px;border-radius:50%;
      background:${color};border:3px solid #fff;
      box-shadow:0 0 15px ${shadow}, 0 2px 8px rgba(0,0,0,.4);
      display:flex;align-items:center;justify-content:center;
      color:#fff;font-size:16px;font-weight:700;
      transition: all 0.3s ease;
    ">${type === 'Recycler' ? '♻' : '📦'}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -34],
  });
}

let markers = [];
let userMarker = null;
let routingControl = null;

// Initialize Marker Group (Clustering Disabled to show all markers)
const markerGroup = L.featureGroup();
map.addLayer(markerGroup);

// ─── Utility: Haversine Distance (km) ───
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}


// ─── Show Facilities on Map ───
function showFacilities(centerLat, centerLng, radiusKm = 100, doFitBounds = true) {
  // Clear existing markers
  markers.forEach(m => markerGroup.removeLayer(m));
  markers = [];

  if (userMarker) {
    map.removeLayer(userMarker);
    userMarker = null;
  }
  if (routingControl) {
    map.removeControl(routingControl);
    routingControl = null;
    document.getElementById('routing-ui').classList.add('hidden');
  }

  // Filter nearby facilities
  const nearby = facilities
    .map(f => ({ ...f, distance: haversine(centerLat, centerLng, f.lat, f.lng) }))
    .filter(f => f.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance);

  // If nothing found in 100km, try 500km
  if (nearby.length === 0) {
    const expanded = facilities
      .map(f => ({ ...f, distance: haversine(centerLat, centerLng, f.lat, f.lng) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 6);
    nearby.push(...expanded);
  }

  // Add markers to cluster
  nearby.forEach(f => {
    const marker = L.marker([f.lat, f.lng], { icon: createIcon(f.type) })
      .bindPopup(`
        <div class="popup-title">${f.name}</div>
        <div class="popup-type ${f.type === 'Recycler' ? 'recycler' : 'collection'}">${f.type}</div>
        <div class="popup-address">${f.address}</div>
        ${f.phone ? `<div class="popup-phone">📞 ${f.phone}</div>` : ''}
        ${f.email ? `<div class="popup-email">✉️ ${f.email}</div>` : ''}
        <div class="result-actions" style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
          <button class="btn-gmaps-nav" style="width:100%;padding:11px 12px;font-size:0.88rem;" onclick="startGoogleMapsNavigation(${f.lat}, ${f.lng}, '${f.name.replace(/'/g, "\\'")}')">
            <span>🧭</span> Start Navigation
          </button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button class="btn-directions" onclick="openDirections(${f.lat}, ${f.lng}, '${f.name.replace(/'/g, "\\'")}')">
              <span>🗺️</span> Directions
            </button>
            <button class="btn-book" onclick="openBookingModal(${f.id}, '${f.name.replace(/'/g, "\\'")}', '${f.address.replace(/'/g, "\\'")}')">
              <span>📅</span> Book
            </button>
          </div>
        </div>
      `);
    marker._facilityId = f.id;
    markers.push(marker);
    markerGroup.addLayer(marker);
  });

  // Fit bounds
  if (markers.length > 0 && doFitBounds) {
    map.fitBounds(markerGroup.getBounds().pad(0.2));
  }

  // Update results panel
  renderResults(nearby);
  return nearby;
}


// ─── Render Results List ───
function renderResults(facilities) {
  resultsCount.textContent = `${facilities.length} found`;

  if (facilities.length === 0) {
    resultsList.innerHTML = `
      <div class="results-placeholder">
        <span class="placeholder-icon">😕</span>
        <p>No facilities found nearby. Try a different location.</p>
      </div>`;
    return;
  }

  resultsList.innerHTML = facilities.map(f => `
    <div class="result-card" data-id="${f.id}" data-lat="${f.lat}" data-lng="${f.lng}">
      <div class="result-card-header">
        <span class="result-name">${f.name}</span>
        <span class="result-type ${f.type === 'Recycler' ? 'type-recycler' : 'type-collection'}">${f.type}</span>
      </div>
      <div class="result-address">${f.address}</div>
      <div class="result-meta">
        ${f.phone ? `<span class="result-phone">📞 ${f.phone}</span>` : ''}
        ${f.email ? `<span class="result-email">✉️ ${f.email}</span>` : ''}
      </div>
      <div class="result-distance">📍 ${f.distance.toFixed(1)} km away</div>
      <div class="result-actions result-actions-3col">
        <button class="btn-gmaps-nav" onclick="event.stopPropagation(); startGoogleMapsNavigation(${f.lat}, ${f.lng}, '${f.name.replace(/'/g, "\\'")}')">
          <span>🧭</span> Start Navigation
        </button>
        <div class="actions-row2">
          <button class="btn-directions" onclick="event.stopPropagation(); openDirections(${f.lat}, ${f.lng}, '${f.name.replace(/'/g, "\\'")}')">
            <span>🗺️</span> Directions
          </button>
          <button class="btn-book" onclick="event.stopPropagation(); openBookingModal(${f.id}, '${f.name.replace(/'/g, "\\'")}', '${f.address.replace(/'/g, "\\'")}')">
            <span>📅</span> Book Pickup
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Click handlers for result cards
  document.querySelectorAll('.result-card').forEach(card => {
    card.addEventListener('click', () => {
      const lat = parseFloat(card.dataset.lat);
      const lng = parseFloat(card.dataset.lng);
      const id = parseInt(card.dataset.id);

      if (routingControl) {
        map.removeControl(routingControl);
        routingControl = null;
        document.getElementById('routing-ui').classList.add('hidden');
      }

      map.flyTo([lat, lng], 15, { duration: 1 });

      // Open popup
      markers.forEach(m => {
        if (m._facilityId === id) m.openPopup();
      });

      // Highlight card
      document.querySelectorAll('.result-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      // Scroll map into view, then force Leaflet to recalculate its size.
      // Without this, the map renders only the half visible at scroll-start.
      document.getElementById('map-section').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => map.invalidateSize(), 400);  // mid-scroll
      setTimeout(() => map.invalidateSize(), 850);  // scroll fully settled
    });
  });
}


// ─── Geocode Location (OpenStreetMap Nominatim) ───
async function geocode(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
  try {
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en' }
    });
    const data = await res.json();
    if (data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), name: data[0].display_name };
    }
  } catch (err) {
    console.error('Geocoding error:', err);
  }
  return null;
}


// ─── Utility: Levenshtein Distance ───
function levenshteinDistance(s1, s2) {
  const a = s1.toLowerCase();
  const b = s2.toLowerCase();
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
      }
    }
  }
  return matrix[b.length][a.length];
}

function findBestMatch(query) {
  const q = query.toLowerCase().trim();
  let bestMatch = null;
  let bestScore = Infinity;

  facilities.forEach(f => {
    // 1. Exact or Substring priority (score 0 = perfect match)
    if (f.city.toLowerCase().includes(q) || f.name.toLowerCase().includes(q)) {
      if (0 < bestScore) {
        bestScore = 0;
        bestMatch = f;
      }
    }
    // 2. City fuzzy match (allow up to 3 typos)
    const cityDist = levenshteinDistance(q, f.city);
    if (cityDist < bestScore && cityDist <= 3) {
      bestScore = cityDist;
      bestMatch = f;
    }
    // 3. Facility Name fuzzy match (allow up to 5 typos)
    const nameDist = levenshteinDistance(q, f.name);
    if (nameDist < bestScore && nameDist <= 5) {
      bestScore = nameDist;
      bestMatch = f;
    }
  });
  return bestMatch;
}

// ─── Search Handler ───
async function handleSearch(query) {
  if (!query.trim()) return;
  showLoader(true);

  let lat, lng, displayName;
  let isRecommendation = false;

  // 1. remote geocoding attempt
  const location = await geocode(query);
  if (location) {
    lat = location.lat;
    lng = location.lng;
    displayName = location.name;
  } else {
    // 2. Local fallback / typo correction 
    const match = findBestMatch(query);
    if (match) {
      lat = match.lat;
      lng = match.lng;
      displayName = match.city;
      isRecommendation = true;
    }
  }

  if (lat && lng) {
    showFacilities(lat, lng);

    if (isRecommendation) {
      resultsList.insertAdjacentHTML('afterbegin', `
        <div style="padding: 12px 16px; margin: 10px 10px 16px; background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 8px; color: #38bdf8; font-size: 0.88rem; text-align: center;">
          <strong style="color: #cbd5e1;">Did you mean?</strong><br/>
          Showing results near <strong>${displayName}</strong>
        </div>`);
    }
    // Scroll to map
    document.getElementById('map-section').scrollIntoView({ behavior: 'smooth' });
  } else {
    resultsList.innerHTML = `
      <div class="results-placeholder">
        <span class="placeholder-icon">🔍</span>
        <p>Could not find "<strong>${query}</strong>". Please try another search.</p>
      </div>`;
    resultsCount.textContent = '0 found';
  }
  showLoader(false);
}


// ─── Toast Notification Helper ───
function showToast(message, type = 'info', duration = 5000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const colors = {
    info: { bg: 'rgba(56,189,248,0.15)', border: 'rgba(56,189,248,0.4)', icon: 'ℹ️' },
    warning: { bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.45)', icon: '⚠️' },
    error: { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', icon: '❌' },
    success: { bg: 'rgba(52,211,153,0.15)', border: 'rgba(52,211,153,0.4)', icon: '✅' },
  };
  const c = colors[type] || colors.info;
  const toast = document.createElement('div');
  toast.style.cssText = `
    display:flex;align-items:flex-start;gap:10px;padding:14px 18px;
    background:${c.bg};border:1px solid ${c.border};border-radius:12px;
    color:var(--clr-text);font-size:.88rem;line-height:1.5;
    box-shadow:0 8px 32px rgba(0,0,0,.35);backdrop-filter:blur(12px);
    max-width:360px;opacity:0;transform:translateY(16px);
    transition:opacity .3s ease, transform .3s ease;
  `;
  toast.innerHTML = `<span style="font-size:1.1rem;flex-shrink:0;margin-top:1px">${c.icon}</span><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(16px)';
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

// ─── Place User on Map Helper ───
function placeUserOnMap(latitude, longitude) {
  const userIcon = L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width:20px;height:20px;border-radius:50%;
      background:#f472b6;border:3px solid #fff;
      box-shadow:0 0 15px rgba(244,114,182,0.6), 0 2px 8px rgba(0,0,0,.4);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  map.setView([latitude, longitude], 11, { animate: true });
  showFacilities(latitude, longitude, 100, false);

  userMarker = L.marker([latitude, longitude], { icon: userIcon })
    .addTo(map)
    .bindPopup('<strong>📍 You are here</strong>')
    .openPopup();

  const nearbyMarkers = markers.filter(m => {
    const ll = m.getLatLng();
    return haversine(latitude, longitude, ll.lat, ll.lng) <= 150;
  });
  if (nearbyMarkers.length > 0) {
    const group = L.featureGroup([...nearbyMarkers, userMarker]);
    map.fitBounds(group.getBounds().pad(0.25), { maxZoom: 13 });
  }

  document.getElementById('map-section').scrollIntoView({ behavior: 'smooth' });
  showLoader(false);
}

// ─── IP Geolocation Fallback ───
async function geolocateByIP() {
  try {
    const res = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    if (data.latitude && data.longitude) {
      placeUserOnMap(data.latitude, data.longitude);
      showToast(
        '📍 Location estimated from your IP address — may not be exact. Search your city manually for precision.',
        'warning', 7000
      );
    } else {
      throw new Error('No coords from IP');
    }
  } catch (e) {
    showLoader(false);
    showToast('❌ Could not detect your location. Please type your city in the search bar.', 'error', 6000);
  }
}

// ─── Geolocation Handler ───
function handleGeolocate() {
  if (!navigator.geolocation) {
    geolocateByIP();
    return;
  }

  showLoader(true);

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;

      // accuracy is in metres. On file:// the browser often returns a coarse
      // IP-based position with accuracy > 50 000 m (50 km) — completely useless.
      // In that case, skip it and use a dedicated IP-geolocation API instead.
      if (accuracy > 20000) {
        console.warn(`Geolocation accuracy too low: ${Math.round(accuracy / 1000)} km — falling back to IP.`);
        showToast(
          '⚠️ GPS accuracy too low (' + Math.round(accuracy / 1000) + ' km). Trying IP-based location…',
          'warning', 5000
        );
        geolocateByIP();
        return;
      }

      // Accuracy is acceptable — place the user on the map
      placeUserOnMap(latitude, longitude);

      if (accuracy > 2000) {
        showToast(
          `📍 Location accuracy: ~${Math.round(accuracy / 1000)} km. For best results, search your city name.`,
          'info', 6000
        );
      }
    },
    (err) => {
      console.error('Geolocation error:', err);
      // Don't alert — fall back to IP silently
      showToast('⚠️ GPS unavailable. Trying IP-based location…', 'warning', 4000);
      geolocateByIP();
    },
    { enableHighAccuracy: true, timeout: 12000 }
  );
}


// ─── Loader ───
function showLoader(show) {
  mapLoader.classList.toggle('hidden', !show);
}


// ─── Event Listeners ───
document.getElementById('map-search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  handleSearch(mapSearchIn.value);
});
mapLocateBtn.addEventListener('click', handleGeolocate);

// ─── Embedded Leaflet Routing ───
let currentOrigin = null;
let currentDestination = null;
let liveNavWatchId = null;
let liveNavMarker = null;


function calculateAndDisplayRoute() {
  if (!currentOrigin || !currentDestination) return;
  showLoader(true);

  if (routingControl) {
    map.removeControl(routingControl);
  }

  routingControl = L.Routing.control({
    waypoints: [
      L.latLng(currentOrigin.lat, currentOrigin.lng),
      L.latLng(currentDestination.lat, currentDestination.lng)
    ],
    router: L.Routing.osrmv1({
      serviceUrl: 'https://router.project-osrm.org/route/v1'
    }),
    lineOptions: {
      styles: [{ color: '#00E676', opacity: 0.9, weight: 6 }]
    },
    // We render our own UI
    show: false,
    fitSelectedRoutes: true,
    createMarker: function () { return null; } // Dont add default markers
  });

  routingControl.on('routesfound', function (e) {
    showLoader(false);
    const routes = e.routes;
    const summary = routes[0].summary;

    // Convert time to mins/hours and dist to km
    const time = Math.round(summary.totalTime / 60);
    const dist = (summary.totalDistance / 1000).toFixed(1);

    document.getElementById('routing-eta').textContent = time > 60 ? Math.floor(time / 60) + 'h ' + (time % 60) + 'm' : time + ' min';
    document.getElementById('routing-dist').textContent = dist + ' km';

    // Custom instructions styling
    const panel = document.getElementById('directions-panel');
    panel.innerHTML = routes[0].instructions.map(inst => `
      <div class="dir-step">
        <span class="dir-text">${inst.text}</span>
        <span class="dir-dist">${(inst.distance >= 1000 ? (inst.distance / 1000).toFixed(1) + ' km' : Math.round(inst.distance) + ' m')}</span>
      </div>
    `).join('');

  }).on('routingerror', function (e) {
    showLoader(false);
    showToast('Routing failed. The service might be temporarily unavailable.', 'error');
  });

  routingControl.addTo(map);
}

// ─── Live Navigation Handlers ───
const startTravelBtn = document.getElementById('start-travel-btn');
startTravelBtn.addEventListener('click', () => {
  if (liveNavWatchId) {
    stopLiveNavigation();
  } else {
    startLiveNavigation();
  }
});

// ─── Google Maps Navigation from Routing Panel ───
const openGmapsNavBtn = document.getElementById('open-gmaps-nav-btn');
if (openGmapsNavBtn) {
  openGmapsNavBtn.addEventListener('click', () => {
    if (currentDestination) {
      const name = document.getElementById('routing-title')?.textContent || 'Destination';
      startGoogleMapsNavigation(currentDestination.lat, currentDestination.lng, name);
    } else {
      showToast('Please select a facility and load directions first.', 'warning');
    }
  });
}

function stopLiveNavigation() {
  if (liveNavWatchId) {
    navigator.geolocation.clearWatch(liveNavWatchId);
    liveNavWatchId = null;
  }
  if (liveNavMarker) {
    map.removeLayer(liveNavMarker);
    liveNavMarker = null;
  }

  startTravelBtn.textContent = '🚗 Start Navigation';
  startTravelBtn.classList.remove('stop-travel');

  // Try to reset map bounds to overview
  if (currentOrigin && currentDestination) {
    const bounds = L.latLngBounds(
      L.latLng(currentOrigin.lat, currentOrigin.lng),
      L.latLng(currentDestination.lat, currentDestination.lng)
    );
    map.fitBounds(bounds.pad(0.1));
  }
}

function startLiveNavigation() {
  if (!("geolocation" in navigator)) {
    showToast("Geolocation is not supported by your browser.", "error");
    return;
  }

  startTravelBtn.textContent = '🛑 Stop Navigation';
  startTravelBtn.classList.add('stop-travel');

  showToast("Starting live navigation...", "info");

  liveNavWatchId = navigator.geolocation.watchPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      // Update custom tracking marker
      if (!liveNavMarker) {
        liveNavMarker = L.marker([lat, lng], {
          icon: L.divIcon({
            className: 'nav-user-marker',
            html: '<div class="nav-user-pulse"></div><div class="nav-user-dot"></div>',
            iconSize: [45, 45],
            iconAnchor: [22.5, 22.5]
          }),
          zIndexOffset: 1000
        }).addTo(map);
      } else {
        liveNavMarker.setLatLng([lat, lng]);
      }

      // Auto follow user securely zoomed in
      map.setView([lat, lng], 18, { animate: true, duration: 1 });

      // Check distance from last routing origin to identify deviation
      if (currentOrigin) {
        const distMoved = haversine(currentOrigin.lat, currentOrigin.lng, lat, lng) * 1000; // in meters
        // If moved more than 30 meters from last calculation point, recalculate route
        if (distMoved > 30) {
          currentOrigin = { lat, lng };
          if (routingControl) {
            routingControl.setWaypoints([
              L.latLng(lat, lng),
              L.latLng(currentDestination.lat, currentDestination.lng)
            ]);
          }
        }
      }
    },
    (err) => {
      console.warn("Live navigation tracking error: ", err);
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
  );
}

document.getElementById('close-routing-btn').addEventListener('click', () => {
  stopLiveNavigation();
  document.getElementById('routing-ui').classList.add('hidden');
  if (routingControl) {
    map.removeControl(routingControl);
    routingControl = null;
    // Show markers again and refit bounds if possible
    if (markers.length > 0) {
      map.fitBounds(markerClusterGroup.getBounds().pad(0.2));
    }
  }
});

// ─── Custom Internal Navigation Page ───
window.startGoogleMapsNavigation = function (destLat, destLng, destName) {
  // Open the custom navigation.html page with destination coordinates as URL params
  const params = new URLSearchParams({
    lat:  destLat,
    lng:  destLng,
    name: destName,
  });
  const navUrl = `navigation.html?${params.toString()}`;
  window.open(navUrl, '_blank');
  showToast(`🧭 Opening navigation to <strong>${destName}</strong>`, 'info', 3000);
};

window.openDirections = function (destLat, destLng, destName) {
  stopLiveNavigation();

  if (routingControl) {
    map.removeControl(routingControl);
    routingControl = null;
  }

  currentDestination = { lat: destLat, lng: destLng };
  document.getElementById('routing-ui').classList.remove('hidden');
  document.getElementById('routing-eta').textContent = '...';
  document.getElementById('routing-dist').textContent = '...';
  document.getElementById('directions-panel').innerHTML = '<div style="padding: 10px; color:#aaa;">Calculating route...</div>';

  showLoader(true);
  const mapLoaderSpan = document.querySelector('#map-loader span');
  const orgLoaderText = mapLoaderSpan.textContent;
  mapLoaderSpan.textContent = 'Getting your location...';

  const finish = (lat, lng) => {
    showLoader(false);
    mapLoaderSpan.textContent = orgLoaderText;
    currentOrigin = { lat, lng };
    calculateAndDisplayRoute();
  };

  const fallback = () => {
    showLoader(false);
    mapLoaderSpan.textContent = orgLoaderText;
    const manualLoc = prompt("Location access denied or unavailable.\n\nPlease enter starting coords (e.g., '19.0760,72.8777') to route:", "");
    if (manualLoc && manualLoc.includes(",")) {
      const parts = manualLoc.split(",");
      currentOrigin = { lat: parseFloat(parts[0]), lng: parseFloat(parts[1]) };
      calculateAndDisplayRoute();
    } else {
      document.getElementById('routing-ui').classList.add('hidden');
      showToast("Could not determine starting location.", "warning");
    }
  };

  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        finish(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        fallback();
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  } else {
    fallback();
  }
};

// ─── Navbar Scroll Effect + Active Nav Link (RAF-throttled) ───
const navbar = document.getElementById('navbar');
const sections = document.querySelectorAll('header, section');
const navLinksAll = document.querySelectorAll('.nav-link');
let scrollTicking = false;

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(() => {
      const sy = window.scrollY;
      // Navbar style
      navbar.classList.toggle('scrolled', sy > 50);
      // Active link
      let current = '';
      sections.forEach(section => {
        if (sy >= section.offsetTop - 120) {
          current = section.getAttribute('id');
        }
      });
      navLinksAll.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
      });
      scrollTicking = false;
    });
    scrollTicking = true;
  }
}, { passive: true });


// ─── Mobile Menu Toggle ───
hamburgerBtn.addEventListener('click', () => {
  hamburgerBtn.classList.toggle('open');
  navLinks.classList.toggle('open');
});
// Close menu on link click
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburgerBtn.classList.remove('open');
    navLinks.classList.remove('open');
  });
});


// ─── Stat Counter Animation ───
function animateCounters() {
  document.querySelectorAll('.stat-number').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current);
    }, 25);
  });
}

// Intersection Observer for stats
const statsSection = document.getElementById('stats');
let statsCounted = false;
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !statsCounted) {
      statsCounted = true;
      animateCounters();
    }
  });
}, { threshold: 0.5 });
statsObserver.observe(statsSection);


// ─── Scroll-Reveal Animation ───
const revealElements = document.querySelectorAll('.step-card, .stat-card, .about-card, .about-feature');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

revealElements.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
  revealObserver.observe(el);
});

// ─── E-Waste Info Modal Logic ───
const ewasteData = {
  computers: {
    title: 'Computers',
    emoji: '🖥️',
    components: 'Lead, Mercury, Cadmium, Beryllium, and Brominated Flame Retardants (BFRs).',
    effects: 'Lead and mercury can cause severe neurological damage and kidney failure. Beryllium is highly toxic when inhaled and can cause lung disease. BFRs are known endocrine disruptors that accumulate in the environment and human body.'
  },
  smartphones: {
    title: 'Smartphones',
    emoji: '📱',
    components: 'Lead, Mercury, Arsenic, Cadmium, and Lithium.',
    effects: 'Lithium batteries can cause dangerous fires if punctured or crushed. Arsenic is highly toxic and prolonged exposure can cause skin cancer. Mercury affects the central nervous system, particularly in developing fetuses.'
  },
  batteries: {
    title: 'Batteries',
    emoji: '🔋',
    components: 'Lead, Sulfuric Acid, Lithium, Cadmium, and Nickel.',
    effects: 'Toxic battery fluid can leak into soil and waterways, destroying local ecosystems. Cadmium is a known carcinogen and cause of bone degeneration. Lithium-ion batteries present severe fire risks in standard landfills.'
  },
  printers: {
    title: 'Printers',
    emoji: '🖨️',
    components: 'Toner Dust, Lead, Mercury, and various Plastics.',
    effects: 'Toner dust in the air can cause serious respiratory issues and lung damage. Inks and toners contain hazardous chemicals that readily leach into soil and groundwater, negatively impacting aquatic life.'
  },
  televisions: {
    title: 'Televisions',
    emoji: '📺',
    components: 'Lead (especially in old CRTs), Mercury (in LCD backlights), Cadmium, and Copper.',
    effects: 'A single old CRT monitor can contain up to 8 pounds of lead, which causes severe brain damage in children. Mercury from flat screens can turn into methylmercury in water, working its way up the food chain to humans.'
  },
  accessories: {
    title: 'Accessories',
    emoji: '🎧',
    components: 'PVC, Copper, Gold, Silver, and Flame Retardants.',
    effects: 'When cables coated in PVC are improperly burned to recover copper, they release highly toxic dioxins into the air, which are linked to cancer and immune system damage. Flame retardants easily pollute waterways.'
  }
};

const ewasteModal = document.getElementById('ewaste-modal');
const modalCloseBtn = document.getElementById('modal-close');
const modalEmoji = document.getElementById('modal-emoji');
const modalTitle = document.getElementById('modal-title');
const modalComponents = document.getElementById('modal-components');
const modalEffects = document.getElementById('modal-effects');

if (ewasteModal) {
  document.querySelectorAll('.about-card').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      const type = card.dataset.ewaste;
      if (ewasteData[type]) {
        modalEmoji.textContent = ewasteData[type].emoji;
        modalTitle.textContent = ewasteData[type].title;
        modalComponents.textContent = ewasteData[type].components;
        modalEffects.textContent = ewasteData[type].effects;
        ewasteModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling behind modal
      }
    });
  });

  modalCloseBtn.addEventListener('click', () => {
    ewasteModal.classList.remove('active');
    document.body.style.overflow = '';
  });

  ewasteModal.addEventListener('click', (e) => {
    if (e.target === ewasteModal) {
      ewasteModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  });

  // Handle escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ewasteModal.classList.contains('active')) {
      ewasteModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

// ─── Electronic Components Background Effect (Sprite-Cached for 60fps) ───
const eCanvas = document.getElementById('worm-canvas');
if (eCanvas) {
  const ctx = eCanvas.getContext('2d');
  let width, height;
  let mouse = { x: -1000, y: -1000, clientX: -1000, clientY: -1000, radius: 250, radiusSq: 250 * 250 };
  let particles = [];
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  const numParticles = isMobile ? 30 : 60;

  const colors = ['#8b5cf6', '#38bdf8', '#a78bfa', '#f472b6', '#c4b5fd', '#3b82f6'];
  const componentTypes = [
    'cpu', 'capacitor', 'resistor', 'transistor', 'ic_chip',
    'ram', 'usb', 'circuit_trace', 'diode', 'inductor'
  ];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    eCanvas.width = width;
    eCanvas.height = height;
    initParticles();
  }


  // ── Sprite cache: pre-render each component ONCE to offscreen canvas ──
  const spriteCache = {};
  const SPRITE_SIZE = 60;

  function buildSprite(type, color) {
    const c = document.createElement('canvas');
    c.width = SPRITE_SIZE;
    c.height = SPRITE_SIZE;
    const g = c.getContext('2d');
    const cx = SPRITE_SIZE / 2, cy = SPRITE_SIZE / 2;
    g.strokeStyle = color;
    g.fillStyle = color + '2a';
    g.lineWidth = 1.5;

    switch (type) {
      case 'cpu': {
        const s = 20, h = s / 2;
        g.fillRect(cx - h, cy - h, s, s);
        g.strokeRect(cx - h, cy - h, s, s);
        g.fillStyle = color + '40';
        const inn = s * 0.55, ih = inn / 2;
        g.fillRect(cx - ih, cy - ih, inn, inn);
        g.strokeRect(cx - ih, cy - ih, inn, inn);
        g.fillStyle = color;
        for (let i = 0; i < 4; i++) {
          const off = -h + (s / 5) * (i + 1);
          g.fillRect(cx + off - 0.5, cy - h - 3, 1, 3);
          g.fillRect(cx + off - 0.5, cy + h, 1, 3);
          g.fillRect(cx - h - 3, cy + off - 0.5, 3, 1);
          g.fillRect(cx + h, cy + off - 0.5, 3, 1);
        }
        break;
      }
      case 'capacitor': {
        const w = 8, ht = 14;
        g.beginPath();
        g.roundRect(cx - w / 2, cy - ht / 2, w, ht, 2);
        g.fill(); g.stroke();
        g.fillStyle = color + '50';
        g.fillRect(cx - w / 2, cy - ht / 2, w, ht * 0.25);
        g.beginPath();
        g.moveTo(cx, cy - ht / 2); g.lineTo(cx, cy - ht / 2 - 5);
        g.moveTo(cx, cy + ht / 2); g.lineTo(cx, cy + ht / 2 + 5);
        g.stroke();
        break;
      }
      case 'resistor': {
        const w = 20, ht = 6;
        g.beginPath();
        g.roundRect(cx - w / 2, cy - ht / 2, w, ht, 2);
        g.fill(); g.stroke();
        const bw = w * 0.08;
        [color, '#ffffff44', color + '99', '#ffffff33'].forEach(function (bc, i) {
          g.fillStyle = bc;
          g.fillRect(cx - w * 0.35 + i * (w * 0.2), cy - ht / 2, bw, ht);
        });
        g.beginPath();
        g.moveTo(cx - w / 2, cy); g.lineTo(cx - w / 2 - 5, cy);
        g.moveTo(cx + w / 2, cy); g.lineTo(cx + w / 2 + 5, cy);
        g.stroke();
        break;
      }
      case 'transistor': {
        const r = 8;
        g.beginPath();
        g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, false);
        g.lineTo(cx, cy - r);
        g.fill(); g.stroke();
        g.beginPath();
        g.moveTo(cx, cy - r); g.lineTo(cx, cy + r);
        g.stroke();
        g.beginPath();
        g.moveTo(cx, cy - r * 0.6); g.lineTo(cx - 10, cy - r * 0.6);
        g.moveTo(cx, cy); g.lineTo(cx - 10, cy);
        g.moveTo(cx, cy + r * 0.6); g.lineTo(cx - 10, cy + r * 0.6);
        g.stroke();
        break;
      }
      case 'ic_chip': {
        const w = 14, ht = 22;
        g.beginPath();
        g.roundRect(cx - w / 2, cy - ht / 2, w, ht, 2);
        g.fill(); g.stroke();
        g.beginPath();
        g.arc(cx, cy - ht / 2, 2, 0, Math.PI, false);
        g.stroke();
        g.fillStyle = color;
        for (let i = 0; i < 4; i++) {
          const py = cy - ht / 2 + (ht / 5) * (i + 1);
          g.fillRect(cx - w / 2 - 4, py - 1, 4, 2);
          g.fillRect(cx + w / 2, py - 1, 4, 2);
        }
        break;
      }
      case 'ram': {
        const w = 28, ht = 8;
        g.beginPath();
        g.roundRect(cx - w / 2, cy - ht / 2, w, ht, 2);
        g.fill(); g.stroke();
        g.fillStyle = color + '40';
        for (let i = 0; i < 4; i++) {
          const px = cx - w * 0.38 + i * (w * 0.23);
          g.fillRect(px, cy - 2, w * 0.15, 4);
          g.strokeRect(px, cy - 2, w * 0.15, 4);
        }
        break;
      }
      case 'usb': {
        const w = 12, ht = 7;
        g.beginPath();
        g.roundRect(cx - w / 2, cy - ht / 2, w, ht, 2);
        g.fill(); g.stroke();
        g.fillStyle = color + '1a';
        g.beginPath();
        g.roundRect(cx - w * 0.3, cy - ht * 0.25, w * 0.6, ht * 0.5, 1);
        g.fill(); g.stroke();
        g.beginPath();
        g.moveTo(cx + w / 2, cy); g.lineTo(cx + w / 2 + 6, cy);
        g.stroke();
        break;
      }
      case 'circuit_trace': {
        const len = 14;
        g.globalAlpha = 0.7;
        g.beginPath();
        g.moveTo(cx - len, cy);
        g.lineTo(cx - len * 0.3, cy);
        g.lineTo(cx - len * 0.3, cy - len * 0.5);
        g.lineTo(cx + len * 0.2, cy - len * 0.5);
        g.lineTo(cx + len * 0.2, cy + len * 0.3);
        g.lineTo(cx + len, cy + len * 0.3);
        g.stroke();
        g.fillStyle = color + '40';
        [[cx - len, cy], [cx + len, cy + len * 0.3]].forEach(function (p) {
          g.beginPath(); g.arc(p[0], p[1], 2, 0, Math.PI * 2); g.fill();
        });
        break;
      }
      case 'diode': {
        const ds = 9;
        g.beginPath();
        g.moveTo(cx - ds, cy - ds * 0.7);
        g.lineTo(cx - ds, cy + ds * 0.7);
        g.lineTo(cx + ds * 0.5, cy);
        g.closePath();
        g.fill(); g.stroke();
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(cx + ds * 0.5, cy - ds * 0.7);
        g.lineTo(cx + ds * 0.5, cy + ds * 0.7);
        g.stroke();
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(cx - ds, cy); g.lineTo(cx - ds - 5, cy);
        g.moveTo(cx + ds * 0.5, cy); g.lineTo(cx + ds * 0.5 + 5, cy);
        g.stroke();
        break;
      }
      case 'inductor': {
        const cw = 5, coils = 4;
        g.beginPath();
        g.moveTo(cx - cw * coils * 0.5 - 4, cy);
        g.lineTo(cx - cw * coils * 0.5, cy);
        g.stroke();
        g.beginPath();
        g.moveTo(cx + cw * coils * 0.5, cy);
        g.lineTo(cx + cw * coils * 0.5 + 4, cy);
        g.stroke();
        for (let i = 0; i < coils; i++) {
          const bx = cx - cw * coils * 0.5 + cw * 0.5 + i * cw;
          g.beginPath();
          g.arc(bx, cy, cw * 0.45, Math.PI, 0, false);
          g.stroke();
        }
        break;
      }
    }
    return c;
  }

  function buildAllSprites() {
    componentTypes.forEach(function (type) {
      colors.forEach(function (color) {
        spriteCache[type + '_' + color] = buildSprite(type, color);
      });
    });
  }

  class ElectronicParticle {
    constructor() {
      this.angle = Math.random() * Math.PI * 2;
      this.orbitRadius = Math.pow(Math.random(), 0.7) * (Math.max(width, height) * 0.85);
      this.baseX = width / 2 + Math.cos(this.angle) * this.orbitRadius;
      this.baseY = height / 2 + Math.sin(this.angle) * this.orbitRadius;
      this.x = this.baseX;
      this.y = this.baseY;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.size = Math.random() * 1.1 + 0.7;
      this.density = Math.random() * 30 + 5;
      this.speed = (Math.random() * 0.0008) + 0.0002;
      this.z = Math.random() * 0.4 + 0.35;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.003;
      this.componentType = componentTypes[Math.floor(Math.random() * componentTypes.length)];
      this.spriteKey = this.componentType + '_' + this.color;
    }

    update() {
      this.angle -= this.speed;
      this.baseX = width / 2 + Math.cos(this.angle) * this.orbitRadius;
      this.baseY = height / 2 + Math.sin(this.angle) * this.orbitRadius;
      this.rotation += this.rotationSpeed;
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distSq = dx * dx + dy * dy;   // avoid sqrt every frame
      if (distSq < mouse.radiusSq && distSq > 0) {
        const dist = Math.sqrt(distSq);
        const force = (mouse.radius - dist) / mouse.radius;
        this.x -= (dx / dist) * force * this.density;
        this.y -= (dy / dist) * force * this.density;
      } else {
        this.x += (this.baseX - this.x) * 0.06;
        this.y += (this.baseY - this.y) * 0.06;
      }
    }

    draw() {
      const sprite = spriteCache[this.spriteKey];
      if (!sprite) return;
      const scale = this.z * this.size;
      const drawW = SPRITE_SIZE * scale;
      ctx.save();
      ctx.globalAlpha = this.z * 0.65;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.drawImage(sprite, -drawW / 2, -drawW / 2, drawW, drawW);
      ctx.restore();
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < numParticles; i++) {
      particles.push(new ElectronicParticle());
    }
  }

  buildAllSprites();

  window.addEventListener('resize', resize);
  resize();

  // ── Cache scroll position via event to avoid per-frame reflow ──
  let cachedScrollY = 0;
  window.addEventListener('scroll', function () { cachedScrollY = window.scrollY; }, { passive: true });

  window.addEventListener('mousemove', function (e) {
    mouse.clientX = e.clientX;
    mouse.clientY = e.clientY;
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (e.touches.length > 0) {
      mouse.clientX = e.touches[0].clientX;
      mouse.clientY = e.touches[0].clientY;
    }
  }, { passive: true });
  window.addEventListener('mouseout', function () {
    mouse.clientX = -1000;
    mouse.clientY = -1000;
  });

  let animPaused = false;
  document.addEventListener('visibilitychange', function () {
    animPaused = document.hidden;
    if (!animPaused) requestAnimationFrame(animate);
  });

  // On mobile, skip every other frame to halve GPU load
  let frameSkip = false;

  function animate() {
    if (animPaused) return;
    if (isMobile) {
      frameSkip = !frameSkip;
      if (frameSkip) { requestAnimationFrame(animate); return; }
    }
    ctx.clearRect(0, 0, width, height);
    const parallax = cachedScrollY * 0.5;
    if (mouse.clientX !== -1000) {
      mouse.x = mouse.clientX;
      mouse.y = mouse.clientY + parallax;
    } else {
      mouse.x = -1000;
      mouse.y = -1000;
    }
    ctx.save();
    ctx.translate(0, -parallax);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    ctx.restore();
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}


// ─── AI SCANNER FEATURE LOGIC ───
const uploadZone = document.getElementById('upload-zone');
const scanInput = document.getElementById('scan-input');
const uploadPreview = document.getElementById('upload-preview');
const previewImg = document.getElementById('preview-img');
const analyzeBtn = document.getElementById('analyze-btn');
const resetScanBtn = document.getElementById('reset-scan-btn');
const scanPlaceholder = document.getElementById('scan-placeholder');
const scanLoader = document.getElementById('scan-loader');
const scanLoaderText = document.getElementById('scan-loader-text');
const scanReport = document.getElementById('scan-report');

// ── Gemini API Key Hardcoded ──
const GEMINI_API_KEY = 'AIzaSyBagQcwCn7_QkQQxAi3MwzdSjP2KdL_npc';

// ── Gemini Vision API System Prompt ──
const GEMINI_EWASTE_PROMPT = `You are an expert e-waste analysis AI.

Task: Analyze the given image of an electronic item and identify all visible components.

Instructions:
1. Identify the device type (e.g., smartphone, laptop, battery, circuit board).
2. Detect visible components (battery, screen, wires, chips, plastic casing, metal parts, etc.).
3. Classify each component into ONE of: recyclable | hazardous | non-recyclable
4. Provide a short, clear reason for each classification.
5. Suggest safe disposal advice for the entire item.

STRICT OUTPUT FORMAT: Return ONLY valid JSON. No explanations outside JSON.

{
  "device": "string",
  "components": [
    { "name": "string", "category": "recyclable | hazardous | non-recyclable", "reason": "short explanation under 15 words" }
  ],
  "disposal_advice": "string"
}

Rules: Be precise and realistic. If unsure, say "unknown component". Focus only on visible elements. Keep reasons under 15 words. Ensure JSON is valid.`;

async function analyzeWithGemini(fileOrBlob) {
  const apiKey = GEMINI_API_KEY;

  // Import Official Google Generative AI SDK dynamically
  const { GoogleGenerativeAI } = await import("https://esm.run/@google/generative-ai");
  const genAI = new GoogleGenerativeAI(apiKey);

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    apiKey: apiKey
  });

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const base64Img = e.target.result.split(',')[1];
        const mimeType = fileOrBlob.type;

        const result = await model.generateContent({
          systemInstruction: GEMINI_EWASTE_PROMPT,
          contents: [
            {
              role: "user",
              parts: [
                { text: "Analyze this e-waste image and return the JSON." },
                {
                  inlineData: {
                    data: base64Img,
                    mimeType: mimeType
                  }
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          }
        });

        const textResponse = result.response.text();
        
        if (!textResponse) {
          throw new Error('Invalid response from Gemini SDK');
        }

        try {
          const cleanJson = textResponse.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
          resolve(JSON.parse(cleanJson));
        } catch(parseErr) {
          throw new Error("Analysis Failed. Failed to parse AI response.");
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(fileOrBlob);
  });
}

// ── Mock Fallback Data ──
const mockAIKnowledge = [
  { device: "Smartphone / Mobile Device", disposal_advice: "Remove battery. Take to certified e-waste recycler due to fire risk and precious metal recovery.", components: [
    { name: "Circuit Boards", category: "recyclable", reason: "Contains recoverable gold, copper, and silver." },
    { name: "Aluminum Casing", category: "recyclable", reason: "High-grade aluminum accepted at smelters." },
    { name: "Screen Glass", category: "recyclable", reason: "Specialty glass processed at display recyclers." },
    { name: "Lithium-Ion Battery", category: "hazardous", reason: "Fire risk; toxic lithium electrolytes inside." },
    { name: "Lead Solder", category: "hazardous", reason: "Toxic heavy metal requiring controlled disposal." },
    { name: "Screen Protectors", category: "non-recyclable", reason: "Mixed polymer films rejected by recyclers." },
  ]},
  { device: "Laptop / Computer", disposal_advice: "Wipe all data first. Take to certified IT recycler for metal extraction and component reuse.", components: [
    { name: "Motherboard", category: "recyclable", reason: "Rich in recoverable precious metals." },
    { name: "CPU / RAM Chips", category: "recyclable", reason: "High-value chips refurbished or smelted." },
    { name: "Steel Chassis", category: "recyclable", reason: "Ferrous metal enters standard recycling stream." },
    { name: "CMOS Battery", category: "hazardous", reason: "Small lithium cell; must be separated safely." },
    { name: "Thermal Paste", category: "non-recyclable", reason: "Silicone compound; no recycling stream exists." },
  ]},
  { device: "Battery Pack", disposal_advice: "EXTREME FIRE HAZARD — tape terminals, never crush; drop off only at battery collection centers.", components: [
    { name: "Cobalt (cathode)", category: "recyclable", reason: "Precious metal extracted by specialist recyclers." },
    { name: "Aluminum Housing", category: "recyclable", reason: "Clean aluminum in standard smelter stream." },
    { name: "Lithium Electrolyte", category: "hazardous", reason: "Highly reactive, causes fires if mishandled." },
    { name: "Expanded / Swollen Cells", category: "non-recyclable", reason: "Too dangerous to process; requires incineration." },
  ]},
  { device: "Television / Monitor", disposal_advice: "Do NOT break the screen — toxins release. Use a pick-up service or transport carefully.", components: [
    { name: "Copper Coils", category: "recyclable", reason: "High-purity copper, valuable to scrap metal dealers." },
    { name: "Steel Frame", category: "recyclable", reason: "Ferrous metal recycled in standard streams." },
    { name: "Mercury (LCD backlight)", category: "hazardous", reason: "Highly toxic; contaminates soil and water." },
    { name: "Lead Glass (CRT screens)", category: "hazardous", reason: "Each CRT holds up to 8 lbs of lead." },
    { name: "Mixed Plastic Housing", category: "non-recyclable", reason: "Multi-material plastic difficult to separate." },
  ]},
  { device: "Electronic Peripherals / Cables", disposal_advice: "Collect in a box and drop off at retail collection bins or standard e-waste recyclers.", components: [
    { name: "Copper Wires", category: "recyclable", reason: "Pure copper recovered by stripping PVC coating." },
    { name: "USB / Gold Connectors", category: "recyclable", reason: "Gold-plated contacts recovered in e-waste process." },
    { name: "PVC Wire Coating", category: "hazardous", reason: "Releases toxic dioxins when burned." },
    { name: "Rubber Insulation", category: "non-recyclable", reason: "Vulcanized rubber not accepted by recyclers." },
  ]}
];

function getMockResult() {
  return mockAIKnowledge[Math.floor(Math.random() * mockAIKnowledge.length)];
}

// ── Render Analysis Result ──
function renderScanResult(data, isRealAI) {
  document.getElementById('report-device-type').textContent = data.device || 'Unknown Device';
  const modelBadge = document.getElementById('report-model-badge');
  const confBadge = document.getElementById('report-confidence-badge');
  if (modelBadge) modelBadge.textContent = isRealAI ? '✨ gemini-2.5-flash' : '🎭 Demo Mode';
  if (confBadge) confBadge.textContent = isRealAI ? '🤖 Real AI Analysis' : '🎭 Simulated Data';

  const catConfig = {
    recyclable:     { id: 'report-recyclable',     color: '#4ade80' },
    hazardous:      { id: 'report-hazardous',      color: '#f87171' },
    'non-recyclable': { id: 'report-non-recyclable', color: '#a8a29e' }
  };

  Object.values(catConfig).forEach(c => { document.getElementById(c.id).innerHTML = ''; });

  const parseCategory = (arr, catName) => {
    if (!Array.isArray(arr)) return [];
    return arr.map(c => {
      if (typeof c === 'string') return { name: c, category: catName };
      return { ...c, category: catName, name: c.name || c.component || 'Unknown' };
    });
  };

  const componentsList = Array.isArray(data.components) 
    ? data.components 
    : [
        ...parseCategory(data.components?.recyclable, 'recyclable'),
        ...parseCategory(data.components?.hazardous, 'hazardous'),
        ...parseCategory(data.components?.non_recyclable || data.components?.['non-recyclable'], 'non-recyclable')
      ];

  componentsList.forEach(comp => {
    const cat = (comp.category || '').toLowerCase().replace(/_/g, '-').replace(/\s+/g, '-');
    const cfg = catConfig[cat] || catConfig['non-recyclable'];
    const el = document.getElementById(cfg.id);
    const item = document.createElement('div');
    item.className = 'comp-item';
    item.style.color = cfg.color;
    item.innerHTML = `<span class="comp-name">${comp.name || 'Unknown'}</span>${comp.reason ? `<span class="comp-reason">${comp.reason}</span>` : ''}`;
    el.appendChild(item);
  });

  document.getElementById('report-recommendation').textContent = data.disposal_advice || 'Take to a certified e-waste facility.';
  if (scanLoaderText) scanLoaderText.textContent = 'AI is analyzing your item...';
  scanLoader.classList.add('hidden');
  scanReport.classList.remove('hidden');
}

async function runAnalysis() {
  const isRealAI = GEMINI_API_KEY && GEMINI_API_KEY.startsWith('AIza');
  scanPlaceholder.classList.add('hidden');
  scanLoader.classList.remove('hidden');
  scanReport.classList.add('hidden');

  if (isRealAI) {
    try {
      if (scanLoaderText) scanLoaderText.textContent = 'Preparing image...';
      const imageFile = scanInput.files[0];
      if (!imageFile) throw new Error('No image loaded');

      if (scanLoaderText) scanLoaderText.textContent = 'AI is analyzing components...';
      const result = await analyzeWithGemini(imageFile);
      renderScanResult(result, true);
      showToast('✅ Real AI analysis complete!', 'success', 4000);
    } catch (err) {
      if (err.message === 'NO_KEY') {
        scanLoader.classList.add('hidden'); scanPlaceholder.classList.remove('hidden');
        showToast('Please configure a valid Gemini API key first.', 'warning');
      } else {
        showToast(`⚠️ AI error: ${err.message}. Showing demo data.`, 'warning', 6000);
        if (scanLoaderText) scanLoaderText.textContent = 'Falling back to demo mode...';
        await new Promise(r => setTimeout(r, 900));
        renderScanResult(getMockResult(), false);
      }
    }
  } else {
    if (scanLoaderText) scanLoaderText.textContent = 'Running demo analysis...';
    await new Promise(r => setTimeout(r, 1600));
    renderScanResult(getMockResult(), false);
    showToast('ℹ️ Demo mode active. Configure API Key above for real AI analysis.', 'info', 5000);
  }
}

if (uploadZone) {
  uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.style.borderColor = 'var(--primary)'; uploadZone.style.background = 'rgba(139,92,246,0.1)'; });
  uploadZone.addEventListener('dragleave', e => { e.preventDefault(); uploadZone.style.borderColor = ''; uploadZone.style.background = 'rgba(0,0,0,0.2)'; });
  uploadZone.addEventListener('drop', e => {
    e.preventDefault(); uploadZone.style.borderColor = ''; uploadZone.style.background = 'rgba(0,0,0,0.2)';
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleImageUpload(e.dataTransfer.files[0]);
  });
  scanInput.addEventListener('change', e => { if (e.target.files && e.target.files[0]) handleImageUpload(e.target.files[0]); });

  function handleImageUpload(file) {
    if (!file.type.startsWith('image/')) { showToast('Please upload an image file (JPEG, PNG, WebP).', 'error'); return; }
    const reader = new FileReader();
    reader.onload = e => {
      previewImg.src = e.target.result;
      previewImg._mimeType = file.type;
      uploadZone.classList.add('hidden');
      uploadPreview.classList.remove('hidden');
      scanPlaceholder.classList.remove('hidden');
      scanLoader.classList.add('hidden');
      scanReport.classList.add('hidden');
    };
    reader.readAsDataURL(file);
  }

  analyzeBtn.addEventListener('click', runAnalysis);

  resetScanBtn.addEventListener('click', () => {
    scanInput.value = ''; previewImg.src = ''; previewImg._mimeType = null;
    uploadPreview.classList.add('hidden'); uploadZone.classList.remove('hidden');
    scanReport.classList.add('hidden'); scanPlaceholder.classList.remove('hidden');
    if (scanLoaderText) scanLoaderText.textContent = 'AI is analyzing your item...';
  });
}

// ─── PROVIDER PORTAL LOGIC ─────────────────────────────────────────────────
// All auth, form submission, and dashboard rendering is handled by provider.js.
// This section exposes the minimal helpers that app.js needs internally.
// ────────────────────────────────────────────────────────────────────────────

const navProviderLink = document.getElementById('nav-provider-link');
const providerLogoutBtn = document.getElementById('provider-logout-btn');





/* ── Provider Dashboard — redirects to provider.js ──────────── */
function loadProviderDashboard() {
  // Provider.js takes over the dashboard rendering.
  // This ensures backward-compat if app.js calls this function.
  if (typeof showProviderDashboard === 'function') {
    showProviderDashboard();
  }
}

window.updateReqStatus = function (bookingId, status) {
  // Thin wrapper so old HTML onclick="updateReqStatus(...)" still works
  if (typeof providerAction === 'function') {
    const statusMap = { scheduled: 'confirmed', rejected: 'cancelled', completed: 'completed' };
    const mapped = statusMap[status] || status;
    // We directly mutate storage and reload dashboard
    let all = [];
    try { all = JSON.parse(localStorage.getItem('ewaste_bookings') || '[]'); } catch (_) {}
    const b = all.find(x => x.id === bookingId || x.bookingId === bookingId);
    if (b) {
      b.status = mapped;
      localStorage.setItem('ewaste_bookings', JSON.stringify(all));
    }
    loadProviderDashboard();
  }
};

// Override logout to also call our new clean logout
if (providerLogoutBtn) {
  providerLogoutBtn.replaceWith(providerLogoutBtn.cloneNode(true)); // remove old listener
  const newLogoutBtn = document.getElementById('provider-logout-btn');
  if (newLogoutBtn) {
    newLogoutBtn.addEventListener('click', () => {
      if (typeof providerLogout === 'function') providerLogout();
      else { localStorage.removeItem('ewaste_provider_session'); window.location.reload(); }
    });
  }
}

// Auto-load dashboard if provider is already logged in
window.addEventListener('load', () => {
  let session = null;
  try { session = JSON.parse(localStorage.getItem('ewaste_provider_session')); } catch (_) {}
  if (session && typeof showProviderDashboard === 'function') {
    showProviderDashboard();
  }
});

