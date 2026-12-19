import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  onSnapshot,
  runTransaction,
  writeBatch,
  increment
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {
  setOfflineMeta,
  getOfflineMeta,
  saveCustomersToOfflineDirectory,
  getAllOfflineDirectory,
  deleteOfflineDirectoryCustomer,
  findOfflineCustomerByIdOrMobile,
  findOfflineCustomersByIdOrMobile,
  getOfflineQueue,
  addOfflineQueueItem,
  removeOfflineQueueItem,
  clearOfflineQueue
} from './offline-store.js';

// =========================================================================
// 1. SVG ICON LIBRARY (Clean mobile-app icons — zero decorative emojis)
// =========================================================================
const ICONS = {
  card: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
  history: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
  users: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  userPlus: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>`,
  qr: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M20 14v7h-3"/><path d="M14 20h3"/></svg>`,
  camera: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  check: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  x: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  bolt: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>`,
  gift: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5" rx="1"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
  share: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  copy: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  undo: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`,
  chart: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  shield: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  settings: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  logout: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  trophy: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>`,
  edit: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  download: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  upload: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  search: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  gauge: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
  chevronDown: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  gamepad: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>`,
  refresh: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`
};

// =========================================================================
// 1B. VR EXPERIENCE MENU CATALOG (3 Categories, Prices & Age Limits)
// =========================================================================
const VR_MENU_CATEGORIES = [
  {
    id: '360',
    title: '360 Experience',
    rangeLabel: 'Experiences 1–4',
    price: 100,
    accent: 'bg-sky-50 text-sky-800 border-sky-200',
    pillActive: 'bg-sky-600 text-white border-sky-600',
    ageBanner: 'Age Limits: Henry 4+ • Roller Coaster 6+ • Santa Ride 6+ • Jurassic Park 7+',
    items: [
      { id: 'vr-1', num: 1, name: 'Roller Coaster', ageLabel: '6+ Age', strict18: false, image: './images/1 ROLLER OCASTER.jpg' },
      { id: 'vr-2', num: 2, name: 'Jurassic Park', ageLabel: '7+ Age', strict18: false, image: './images/2 jurassic park.jpg' },
      { id: 'vr-3', num: 3, name: 'Santa Ride', ageLabel: '6+ Age', strict18: false, image: './images/3 santa ride.jpg' },
      { id: 'vr-4', num: 4, name: 'Henry', ageLabel: '4+ Age', strict18: false, image: './images/4 henry.jpg' }
    ]
  },
  {
    id: 'gaming',
    title: 'Gaming Experience',
    rangeLabel: 'Experiences 5–11',
    price: 150,
    accent: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    pillActive: 'bg-indigo-600 text-white border-indigo-600',
    ageBanner: 'Age Limits: Beat Saber 5+ • Zombie Shooting 8+ • Boxing 12+ • Iron Man 14+ • Cricket 15+ • Richie\'s Plank & Horror Strictly 18+',
    items: [
      { id: 'vr-5', num: 5, name: 'Beat Saber', ageLabel: '5+ Age', strict18: false, image: './images/5 beat saber.jpg' },
      { id: 'vr-6', num: 6, name: 'Zombie Shooting', ageLabel: '8+ Age', strict18: false, image: './images/6 zombie shooting.jpg' },
      { id: 'vr-7', num: 7, name: 'Iron Man', ageLabel: '14+ Age', strict18: false, image: './images/7 iron man.jpg' },
      { id: 'vr-8', num: 8, name: "Richie's Plank", ageLabel: 'Strictly 18+', strict18: true, image: './images/8 richies plank.jpg' },
      { id: 'vr-9', num: 9, name: 'Boxing', ageLabel: '18+ Age', strict18: true, image: './images/9 boxing.jpg' },
      { id: 'vr-10', num: 10, name: 'Horror', ageLabel: 'Strictly 18+', strict18: true, image: './images/10 horror.jpg' },
      { id: 'vr-11', num: 11, name: 'Cricket', ageLabel: '15+ Age', strict18: false, image: './images/11 cricket.jpg' }
    ]
  },
  {
    id: 'educational',
    title: 'Educational',
    rangeLabel: 'Experiences 12–15',
    price: 300,
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    pillActive: 'bg-emerald-600 text-white border-emerald-600',
    ageBanner: 'Age Limits: Solar System 10+ • Ocean Rift (Scuba) 10+ • Mission ISS 18+ • Anatomy 18+',
    items: [
      { id: 'vr-12', num: 12, name: 'Solar System', ageLabel: '10+ Age', strict18: false, image: './images/12 solar system.jpg' },
      { id: 'vr-13', num: 13, name: 'Ocean Rift (Scuba)', ageLabel: '10+ Age', strict18: false, image: './images/13 ocean rift.jpg' },
      { id: 'vr-14', num: 14, name: 'Mission ISS', ageLabel: '18+ Age', strict18: true, image: './images/14 mission iss.jpg' },
      { id: 'vr-15', num: 15, name: 'Anatomy', ageLabel: '18+ Age', strict18: true, image: './images/15 anatomy.jpg' }
    ]
  }
];

function getAllMenuItemsFlat() {
  return VR_MENU_CATEGORIES.flatMap(cat => cat.items.map(it => ({ ...it, categoryTitle: cat.title, price: cat.price })));
}

const MENU_STORAGE_KEY = 'pdvr_selected_menu_state';

function loadSavedMenuState() {
  try {
    localStorage.removeItem('pdvr_selected_menu_ids');
    const raw = JSON.parse(localStorage.getItem(MENU_STORAGE_KEY) || 'null');
    if (raw && Array.isArray(raw.ids)) return raw;
  } catch { }
  return { ids: [], memberId: '', stampsAtSelect: null, paidPlaysAtSelect: null, freeRedeemedAtSelect: null, bankedAtSelect: null };
}

function loadSavedMenuSelection() {
  return loadSavedMenuState().ids;
}

function saveMenuSelection(ids, cust = state.activeCustomer) {
  try {
    if (!ids || ids.length === 0) {
      localStorage.removeItem(MENU_STORAGE_KEY);
      return;
    }
    const payload = {
      ids,
      memberId: cust?.id || '',
      stampsAtSelect: cust ? Number(cust.stamps || 0) : null,
      paidPlaysAtSelect: cust ? Number(cust.paidPlays || 0) : null,
      freeRedeemedAtSelect: cust ? Number(cust.freeRedeemed || 0) : null,
      bankedAtSelect: cust ? Number(cust.bankedFreePlays || 0) : null
    };
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(payload));
  } catch { }
}

function syncMenuSelectionWithCustomer(cust) {
  if (!cust || !state.selectedMenuIds || state.selectedMenuIds.length === 0) return;
  const saved = loadSavedMenuState();
  if (saved.memberId && saved.memberId !== cust.id) {
    state.selectedMenuIds = [];
    saveMenuSelection([], null);
    return;
  }
  if (!saved.memberId) {
    // Bind pre-login selection to this customer's current baseline counters
    saveMenuSelection(state.selectedMenuIds, cust);
    return;
  }
  const playedOrRedeemed =
    Number(cust.paidPlays || 0) !== Number(saved.paidPlaysAtSelect) ||
    Number(cust.freeRedeemed || 0) !== Number(saved.freeRedeemedAtSelect) ||
    Number(cust.stamps || 0) !== Number(saved.stampsAtSelect) ||
    Number(cust.bankedFreePlays || 0) !== Number(saved.bankedAtSelect);

  if (playedOrRedeemed) {
    state.selectedMenuIds = [];
    saveMenuSelection([], null);
  }
}

// =========================================================================
// 2. SECURITY & UTILITY HELPERS
// =========================================================================
function escapeJsArg(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBaseDirUrl() {
  const path = window.location.pathname || '/';
  const dir = path.endsWith('/') ? path : path.replace(/[^/]*$/, '');
  return `${window.location.origin}${dir}`;
}

function safeReplaceUrl(queryStr) {
  try {
    const base = window.location.pathname || '/';
    const next = base + (queryStr ? '?' + queryStr : '');
    window.history.replaceState({}, '', next);
  } catch { }
}

function getPortalUrl(target) {
  const baseDir = getBaseDirUrl();
  if (!target) return baseDir;
  if (target === 'staff' || target === 'portal=staff') return `${baseDir}staff.html`;
  if (target === 'admin' || target === 'portal=admin') return `${baseDir}admin.html`;
  return `${baseDir}?${target}`;
}

function getDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatShortTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  } catch { return iso; }
}

function maskMobile(m) {
  return String(m || '');
}

function normalizeMemberOrMobile(raw) {
  const s = String(raw || '').trim().toUpperCase().replace('VRPASS:', '');
  if (!s || s === 'PDVR-') return '';
  if (/^\d{4,6}$/.test(s)) return 'PDVR-' + s;
  return s;
}

function formatLoyaltyInput(el) {
  const v = el.value.toUpperCase();
  if (v === 'PDVR') el.value = 'PDVR-';
}

function toInternalEmail(username, roleDomain) {
  const clean = String(username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  return `${clean}@${roleDomain}.pdvr.local`;
}

function toInternalPin(rawPin) {
  const p = String(rawPin || '');
  return p.length < 6 ? `pdvr#${p}` : p;
}

function makeDefaultAvatar(name) {
  const initials = String(name || 'VR')
    .trim()
    .split(/\s+/)
    .map(w => w[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'VR';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs>
    <rect width="200" height="200" rx="36" fill="url(#g)"/>
    <circle cx="100" cy="76" r="34" fill="#ffffff" fill-opacity="0.95"/>
    <path d="M44 176 C44 138, 156 138, 156 176" fill="#ffffff" fill-opacity="0.95"/>
    <text x="100" y="164" font-family="sans-serif" font-weight="800" font-size="22" fill="#0f172a" text-anchor="middle">${escapeHtml(initials)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Compress uploaded selfies to ~15-30 KB JPEG so Firestore reads/storage stay tiny & free
function compressPhotoFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        let quality = 0.72;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 90000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderRealQR(elementId, text, size = 104) {
  setTimeout(() => {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.innerHTML = '';
    if (window.QRCode) {
      new QRCode(el, {
        text,
        width: size,
        height: size,
        colorDark: '#0f172a',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    } else {
      el.textContent = text;
    }
  }, 25);
}

// =========================================================================
// 3. TOASTS & MODALS
// =========================================================================
function showToast(type, title, msg) {
  const box = document.getElementById('toast-box');
  const styles = {
    success: 'bg-emerald-50 border-emerald-300 text-emerald-950',
    error: 'bg-rose-50 border-rose-300 text-rose-950',
    info: 'bg-indigo-50 border-indigo-300 text-indigo-950'
  }[type] || 'bg-slate-50 border-slate-300 text-slate-900';

  box.innerHTML = `
    <div class="animate-pop rounded-2xl p-4 border shadow-xl pointer-events-auto ${styles}">
      <div class="flex justify-between items-start gap-2">
        <div>
          <p class="font-extrabold text-sm">${escapeHtml(title)}</p>
          <p class="text-xs opacity-90 mt-1 leading-relaxed">${escapeHtml(msg)}</p>
        </div>
        <button onclick="document.getElementById('toast-box').innerHTML=''" class="p-1 opacity-60 hover:opacity-100">${ICONS.x}</button>
      </div>
    </div>`;
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { box.innerHTML = ''; }, 5000);
}

function openModal(innerHTML) {
  const overlay = document.getElementById('modal-overlay');
  const card = document.getElementById('modal-card');
  card.innerHTML = innerHTML;
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
}

function showConfirmModal({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
  window._pendingConfirmAction = onConfirm;
  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-2">
        <h3 class="text-lg font-black text-slate-900">${escapeHtml(title)}</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(message)}</p>
      <div class="grid grid-cols-2 gap-2.5 pt-2">
        <button onclick="closeModal()" class="py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm">Cancel</button>
        <button onclick="executePendingConfirm()" class="py-3 rounded-2xl font-extrabold text-sm text-white ${danger ? 'bg-rose-600 hover:bg-rose-700' : 'vr-gradient'}">
          ${escapeHtml(confirmLabel)}
        </button>
      </div>
    </div>
  `);
}

window.executePendingConfirm = async () => {
  const fn = window._pendingConfirmAction;
  window._pendingConfirmAction = null;
  closeModal();
  if (typeof fn === 'function') await fn();
};

// =========================================================================
// 4. FIREBASE INITIALIZATION (Persistent Cache + Secondary Staff Creator)
// =========================================================================
function getActiveConfig() {
  const fileCfg = window.PDVR_FIREBASE_CONFIG || {};
  if (fileCfg.apiKey && !String(fileCfg.apiKey).startsWith('PASTE_')) return fileCfg;
  return null;
}

const activeFirebaseConfig = getActiveConfig();
let app = null;
let auth = null;
let db = null;
let secondaryAuth = null;

if (activeFirebaseConfig) {
  app = initializeApp(activeFirebaseConfig);
  auth = getAuth(app);
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    });
  } catch {
    db = getFirestore(app);
  }
  const secondaryApp = initializeApp(activeFirebaseConfig, 'StaffCreator');
  secondaryAuth = getAuth(secondaryApp);
}

// =========================================================================
// 5. APPLICATION STATE
// =========================================================================
const urlParams = new URLSearchParams(window.location.search);
const portalParam = (urlParams.get('portal') || '').toLowerCase();
const hashParam = (window.location.hash || '').replace('#', '').toLowerCase();
const memberParam = normalizeMemberOrMobile(urlParams.get('member') || '');
const refParam = normalizeMemberOrMobile(urlParams.get('ref') || '');
const savedMemberId = (() => {
  try { return localStorage.getItem('pdvr_last_member_id') || ''; } catch { return ''; }
})();

const bodyPortal = (document.body?.dataset?.portal || 'CUSTOMER').toUpperCase();
let initialRole = bodyPortal === 'STAFF' || bodyPortal === 'ADMIN' ? bodyPortal : 'CUSTOMER';
if (portalParam === 'staff' || hashParam === 'staff') initialRole = 'STAFF';
else if (portalParam === 'admin' || hashParam === 'admin') initialRole = 'ADMIN';

const resolvedMember = memberParam || savedMemberId;

const state = {
  role: initialRole,               // 'CUSTOMER' | 'STAFF' | 'ADMIN'
  authReady: false,
  authError: '',
  authUser: null,                  // Firebase Auth user
  staffProfile: null,              // { uid, staffId, displayName, role, active }
  adminInitialized: null,          // boolean | null
  defaultPlayPrice: 0,

  // Customer state
  customerTab: resolvedMember ? 'CARD' : 'REGISTER', // 'CARD' | 'MENU' | 'HISTORY' | 'REFERRALS' | 'REGISTER'
  menuCategoryFilter: 'ALL',
  selectedMenuIds: loadSavedMenuSelection(),
  customerPassId: resolvedMember || '',
  activeCustomer: null,
  customerFamilyCards: [],
  pendingReferrals: [],
  pendingReferralsLoadedFor: '',
  regPhoto: '',
  regRefCode: refParam || '',
  customerUnsub: null,

  // Staff state
  staffTab: 'SCAN',                // 'SCAN' | 'PLAYERS' | 'REGISTER' | 'SHIFT'
  staffPlayersSearch: '',
  staffPlayersFilter: 'ALL',       // 'ALL' | 'OFFLINE_CREATED' | 'PENDING'
  staffSearchMatches: [],
  staffScanAlert: null,
  scannedCustomer: null,
  staffLookupCache: {},
  verifiedToken: null,
  rejected: false,
  qrScannerRunning: false,
  shiftTxns: [],
  shiftLoaded: false,

  // Admin state
  adminTab: 'OVERVIEW',            // 'OVERVIEW' | 'MEMBERS' | 'STAFF' | 'ACTIVITY' | 'USAGE' | 'SETTINGS'
  adminSummary: null,
  adminDaily: [],
  adminLeaderboard: [],
  adminLeaderboardAt: 0,
  adminMembers: [],
  adminAllMembersCache: null,
  adminMembersCursor: null,
  adminMembersSearch: '',
  adminMembersMode: 'LIST',        // 'LIST' | 'SEARCH'
  adminStaffList: [],
  adminTxns: [],
  adminTxnsCursor: null,
  expandedActivityCards: {},
  adminOverviewLoaded: false,
  adminMembersLoaded: false,
  adminStaffLoaded: false,
  adminTxnsLoaded: false,

  // Offline & Sync Queue state
  isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  offlineQueue: [],
  offlineDirectory: [],
  offlineDirCount: 0,
  lastOfflineSyncAt: null,
  offlineSyncing: false,
  staffLastAutoSyncMs: 0,

  // Busy lock
  busy: false
};

function isNetworkOrOfflineError(err) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return (
    code.includes('network-request-failed') ||
    code.includes('unavailable') ||
    code.includes('deadline-exceeded') ||
    msg.includes('offline') ||
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('timeout')
  );
}

function readWithTimeout(promise, ms = 3500) {
  let timer = null;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Network read timeout')), ms);
    })
  ]);
}

async function refreshOfflineMetaState() {
  try {
    const [queue, dir, lastSync] = await Promise.all([
      getOfflineQueue(),
      getAllOfflineDirectory(),
      getOfflineMeta('lastOfflineSyncAt')
    ]);
    state.offlineQueue = queue;
    state.offlineDirectory = Array.isArray(dir) ? dir : [];
    state.offlineDirCount = state.offlineDirectory.length;
    state.lastOfflineSyncAt = lastSync;
  } catch { }
}

refreshOfflineMetaState().then(() => render());

window.addEventListener('offline', () => {
  state.isOffline = true;
  render();
});

window.addEventListener('online', () => {
  state.isOffline = false;
  render();
  if ((state.role === 'STAFF' || state.role === 'ADMIN') && state.staffProfile) {
    setTimeout(async () => {
      if (!navigator.onLine || state.isOffline || !state.staffProfile) return;
      if (state.offlineQueue.length > 0) {
        await window.syncOfflineQueue?.(true);
      }
      if (state.role === 'STAFF' && navigator.onLine && !state.isOffline) {
        await window.syncBoothDirectory?.(true);
      }
    }, 800);
  }
});

let html5QrScanner = null;
let deferredInstallPrompt = null;

// =========================================================================
// 6. PWA INSTALL & SERVICE WORKER
// =========================================================================
if ('serviceWorker' in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=15', { updateViaCache: 'none' }).then(reg => {
      reg.update().catch(() => { });
    }).catch(() => { });
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  if (state.role !== 'CUSTOMER') return;
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.getElementById('pwa-install-btn');
  if (btn) {
    btn.classList.remove('hidden');
    btn.classList.add('flex');
  }
});

window.triggerPWAInstall = async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('pwa-install-btn')?.classList.add('hidden');
  } else {
    openModal(`
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-black text-slate-900">Install App on Phone</h3>
          <button onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
        </div>
        <p class="text-sm text-slate-600 leading-relaxed">
          <strong>Android (Chrome):</strong> Tap the 3-dot menu and choose <strong>Add to Home screen</strong> or <strong>Install app</strong>.<br/><br/>
          <strong>iPhone (Safari):</strong> Tap the <strong>Share</strong> icon at the bottom and select <strong>Add to Home Screen</strong>.
        </p>
        <button onclick="closeModal()" class="w-full py-3 rounded-2xl vr-gradient text-white font-extrabold text-sm">Got It</button>
      </div>
    `);
  }
};

// =========================================================================
// 7. CAMERA QR SCANNER HELPERS
// =========================================================================
async function stopCameraScanner() {
  if (state.qrScannerRunning && html5QrScanner) {
    try { await html5QrScanner.stop(); } catch { }
  }
  state.qrScannerRunning = false;
}

window.toggleCameraQRScanner = async () => {
  if (state.qrScannerRunning) {
    await stopCameraScanner();
    render();
    return;
  }
  if (!window.Html5Qrcode) {
    return showToast('error', 'Scanner Unavailable', 'Camera QR library failed to load. Use Member ID or Mobile search.');
  }
  state.qrScannerRunning = true;
  render();

  setTimeout(async () => {
    try {
      html5QrScanner = new Html5Qrcode('qr-reader');
      await html5QrScanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          let extracted = decodedText.trim();
          if (extracted.includes('member=')) {
            try {
              const u = new URL(extracted);
              extracted = u.searchParams.get('member') || extracted;
            } catch { }
          }
          await stopCameraScanner();
          await window.lookupCustomerForStaff(extracted, true, { fromQrScan: true });
        }
      );
    } catch {
      state.qrScannerRunning = false;
      render();
      showToast('info', 'Camera Permission Required', 'Allow camera access over HTTPS or search by Member ID / Mobile below.');
    }
  }, 60);
};

// =========================================================================
// 8. FIREBASE USAGE TRACKER & AUTHENTICATION BOOTSTRAP
// =========================================================================
function getDeviceUsageToday() {
  const key = 'pdvr_fb_usage_' + getDayKey();
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    return { reads: Number(parsed.reads || 0), writes: Number(parsed.writes || 0) };
  } catch {
    return { reads: 0, writes: 0 };
  }
}

function trackFirebaseOps(reads = 0, writes = 0) {
  if (!reads && !writes) return;
  const key = 'pdvr_fb_usage_' + getDayKey();
  try {
    const cur = getDeviceUsageToday();
    localStorage.setItem(key, JSON.stringify({
      reads: cur.reads + reads,
      writes: cur.writes + writes
    }));
  } catch { }
}

async function trackedGetDoc(ref) {
  const snap = await getDoc(ref);
  trackFirebaseOps(1, 0);
  return snap;
}

async function trackedGetDocs(q) {
  const snaps = await getDocs(q);
  trackFirebaseOps(Math.max(1, snaps.docs.length), 0);
  return snaps;
}

async function trackedSetDoc(ref, data, opts) {
  const res = opts ? await setDoc(ref, data, opts) : await setDoc(ref, data);
  trackFirebaseOps(0, 1);
  return res;
}

async function trackedUpdateDoc(ref, data) {
  const res = await updateDoc(ref, data);
  trackFirebaseOps(0, 1);
  return res;
}

async function trackedDeleteDoc(ref) {
  const res = await deleteDoc(ref);
  trackFirebaseOps(0, 1);
  return res;
}

async function checkSetupFlag() {
  try {
    const snap = await trackedGetDoc(doc(db, 'config', 'setup'));
    if (snap.exists()) {
      state.adminInitialized = Boolean(snap.data().adminInitialized);
      state.defaultPlayPrice = Number(snap.data().defaultPlayPrice || 0);
    } else {
      state.adminInitialized = false;
      state.defaultPlayPrice = 0;
    }
  } catch {
    state.adminInitialized = true; // Safe default if rules/network restrict
  }
}

async function hydrateOfflineSession() {
  if (state.role === 'CUSTOMER') {
    const [cachedCust, cachedFamily] = await Promise.all([
      getOfflineMeta('cached_customer_pass'),
      getOfflineMeta('cached_family_cards')
    ]);
    if (Array.isArray(cachedFamily) && cachedFamily.length > 0) {
      state.customerFamilyCards = cachedFamily;
    }
    if (cachedCust && (!state.customerPassId || cachedCust.id === state.customerPassId)) {
      state.activeCustomer = cachedCust;
      state.customerPassId = cachedCust.id;
      if (state.customerTab === 'REGISTER') state.customerTab = 'CARD';
      syncMenuSelectionWithCustomer(cachedCust);
      return true;
    }
    if (state.customerFamilyCards.length > 0) {
      if (state.customerTab === 'REGISTER') state.customerTab = 'CARD';
      return true;
    }
    return false;
  }
  const cachedStaff = await getOfflineMeta('cached_staff_profile');
  if (cachedStaff && cachedStaff.active && (state.role !== 'ADMIN' || cachedStaff.role === 'admin')) {
    state.staffProfile = cachedStaff;
    return true;
  }
  return false;
}

async function loadStaffProfile(user) {
  if (!user || user.isAnonymous || (user.email && user.email.endsWith('@customer.pdvr.local'))) {
    state.staffProfile = null;
    return null;
  }
  if (!navigator.onLine || state.isOffline) {
    const cached = await getOfflineMeta('cached_staff_profile');
    if (cached && cached.uid === user.uid && cached.active) {
      state.staffProfile = cached;
      return cached;
    }
  }
  try {
    const snap = await readWithTimeout(trackedGetDoc(doc(db, 'staffUsers', user.uid)), 4000);
    if (!snap.exists()) {
      state.staffProfile = null;
      await setOfflineMeta('cached_staff_profile', null);
      return null;
    }
    const data = snap.data();
    if (!data.active) {
      await signOut(auth);
      state.staffProfile = null;
      await setOfflineMeta('cached_staff_profile', null);
      showToast('error', 'Account Disabled', 'This account has been deactivated by Admin.');
      return null;
    }
    state.staffProfile = data;
    await setOfflineMeta('cached_staff_profile', data);
    if (state.role === 'STAFF' && navigator.onLine && !state.isOffline && (Date.now() - (state.staffLastAutoSyncMs || 0) > 20000)) {
      setTimeout(() => { window.syncBoothDirectory?.(true); }, 100);
    }
    return data;
  } catch (err) {
    if (isNetworkOrOfflineError(err)) {
      const cached = await getOfflineMeta('cached_staff_profile');
      if (cached && cached.uid === user.uid && cached.active) {
        state.staffProfile = cached;
        return cached;
      }
    }
    state.staffProfile = null;
    return null;
  }
}

function rememberFamilyMemberIdsLocal(uid, ids) {
  if (!uid || !Array.isArray(ids)) return;
  try {
    const key = `pdvr_family_ids_${uid}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const merged = Array.from(new Set([...(Array.isArray(existing) ? existing : []), ...ids].filter(Boolean)));
    localStorage.setItem(key, JSON.stringify(merged));
  } catch { }
}

function getLocalFamilyMemberIds(uid) {
  if (!uid) return [];
  try {
    const raw = JSON.parse(localStorage.getItem(`pdvr_family_ids_${uid}`) || '[]');
    return Array.isArray(raw) ? raw.filter(Boolean) : [];
  } catch { return []; }
}

function sortFamilyCards(cards) {
  return [...(cards || [])].sort((a, b) => {
    const na = parseInt(String(a.id || '').replace(/\D/g, ''), 10) || 0;
    const nb = parseInt(String(b.id || '').replace(/\D/g, ''), 10) || 0;
    return na - nb;
  });
}

async function loadCustomerFamilyCards(user) {
  if (!db || !user || user.isAnonymous) return [];
  const cardsMap = new Map();

  // 1. Primary owner-scoped query (supported by updated firestore.rules)
  try {
    const q = query(collection(db, 'customers'), where('ownerUid', '==', user.uid));
    const snaps = await readWithTimeout(trackedGetDocs(q), 3500);
    snaps.docs.forEach(d => cardsMap.set(d.id, d.data()));
  } catch {
    // 2. Graceful fallback via customerUidMap + locally remembered family IDs (allow get)
    try {
      const mapSnap = await readWithTimeout(trackedGetDoc(doc(db, 'customerUidMap', user.uid)), 3500);
      const ids = new Set(getLocalFamilyMemberIds(user.uid));
      if (mapSnap.exists()) ids.add(mapSnap.data().memberId);
      if (state.customerPassId) ids.add(state.customerPassId);
      await Promise.all(Array.from(ids).map(async (mid) => {
        try {
          const snap = await readWithTimeout(trackedGetDoc(doc(db, 'customers', mid)), 3000);
          if (snap.exists()) cardsMap.set(snap.id, snap.data());
        } catch { }
      }));
    } catch { }
  }

  const cards = sortFamilyCards(Array.from(cardsMap.values()));
  if (cards.length > 0) {
    state.customerFamilyCards = cards;
    rememberFamilyMemberIdsLocal(user.uid, cards.map(c => c.id));
    await setOfflineMeta('cached_family_cards', cards);
  }
  return cards;
}

if (auth) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      if (!navigator.onLine) {
        state.isOffline = true;
        state.authError = '';
        await hydrateOfflineSession();
        state.authReady = true;
        render();
        return;
      }
      // Maintain anonymous auth session for customer rules & setup check
      try {
        state.authError = '';
        await signInAnonymously(auth);
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          state.isOffline = true;
          state.authError = '';
          await hydrateOfflineSession();
        } else {
          const msg = String(err?.message || err?.code || '');
          state.authError = msg.includes('referer') || msg.includes('403')
            ? 'Firebase blocked this URL (403). Check Google Cloud API key Website Restrictions (add this domain) and ensure Anonymous + Email/Password are enabled in Firebase Authentication.'
            : `Firebase Auth error: ${msg}`;
        }
        state.authReady = true;
        render();
      }
      return;
    }

    if (state.busy) {
      state.authUser = user;
      return;
    }

    state.authError = '';
    state.authUser = user;
    // Skip config/setup read for customers (saves 1 Firestore read per customer visit)
    if (state.role === 'ADMIN' && navigator.onLine && !state.isOffline) {
      await checkSetupFlag();
    }
    await loadStaffProfile(user);

    const isCustomerSession = !user.isAnonymous && user.email && user.email.endsWith('@customer.pdvr.local');
    if (state.role === 'CUSTOMER') {
      if (isCustomerSession) {
        const cards = navigator.onLine && !state.isOffline
          ? await loadCustomerFamilyCards(user)
          : (await getOfflineMeta('cached_family_cards')) || [];
        if (cards.length > 0) state.customerFamilyCards = sortFamilyCards(cards);

        if (!state.customerPassId && state.customerFamilyCards.length === 1) {
          state.customerPassId = state.customerFamilyCards[0].id;
        }
        if (!state.customerPassId && state.customerFamilyCards.length === 0) {
          try {
            const mapSnap = await readWithTimeout(trackedGetDoc(doc(db, 'customerUidMap', user.uid)), 3500);
            if (mapSnap.exists()) state.customerPassId = mapSnap.data().memberId;
          } catch { }
        }
        if (!state.customerPassId && state.customerFamilyCards.length === 0) {
          const cachedCust = await getOfflineMeta('cached_customer_pass');
          if (cachedCust && (!cachedCust.ownerUid || cachedCust.ownerUid === user.uid)) {
            state.customerPassId = cachedCust.id;
          }
        }
        if (state.customerPassId) {
          subscribeToCustomerCard(state.customerPassId);
        } else if (state.customerFamilyCards.length > 1) {
          // Multiple family passes on this phone: show chooser list cleanly
          state.activeCustomer = null;
          state.customerTab = 'CARD';
        } else {
          await hydrateOfflineSession();
        }
      } else {
        // Anonymous visitor cannot read any customer card until signed in with Mobile + PIN
        state.activeCustomer = null;
        state.customerFamilyCards = [];
      }
    }

    state.authReady = true;
    render();
  });
} else {
  state.authReady = true;
}

window.switchPortal = async (targetRole) => {
  await stopCameraScanner();
  if (targetRole === 'STAFF') {
    window.location.href = './staff.html';
    return;
  }
  if (targetRole === 'ADMIN') {
    window.location.href = './admin.html';
    return;
  }
  window.location.href = './index.html';
};

window.handleFirstTimeAdminSetup = async (e) => {
  e.preventDefault();
  const username = document.getElementById('setup-username').value.trim();
  const displayName = document.getElementById('setup-name').value.trim() || 'Owner Admin';
  const password = document.getElementById('setup-password').value;

  if (username.length < 3) return showToast('error', 'Invalid User ID', 'User ID must be at least 3 characters.');
  if (password.length < 4) return showToast('error', 'PIN Too Short', 'PIN / Password must be at least 4 characters.');

  state.busy = true;
  render();
  try {
    const email = toInternalEmail(username, 'admin');
    const cred = await createUserWithEmailAndPassword(auth, email, toInternalPin(password));
    const nowIso = new Date().toISOString();
    await setDoc(doc(db, 'staffUsers', cred.user.uid), {
      uid: cred.user.uid,
      staffId: username.toLowerCase(),
      displayName,
      passPin: String(password).slice(0, 32),
      role: 'admin',
      active: true,
      createdAt: nowIso
    });
    await setDoc(doc(db, 'config', 'setup'), {
      adminInitialized: true,
      defaultPlayPrice: 0,
      updatedAt: nowIso
    });
    state.adminInitialized = true;
    await loadStaffProfile(cred.user);
    showToast('success', 'Admin Account Created', 'You are now signed in to Admin HQ.');
  } catch (err) {
    showToast('error', 'Setup Failed', err.message || 'Could not create admin account.');
  } finally {
    state.busy = false;
    render();
  }
};

window.handlePortalLogin = async (e, expectedRole) => {
  e.preventDefault();
  const username = document.getElementById('login-id').value.trim();
  const password = document.getElementById('login-pw').value;
  if (!username || !password) return showToast('error', 'Required', 'Enter your User ID and PIN.');

  state.busy = true;
  render();
  try {
    const domain = expectedRole === 'admin' ? 'admin' : 'staff';
    const email = toInternalEmail(username, domain);
    const cred = await signInWithEmailAndPassword(auth, email, toInternalPin(password));
    const profile = await loadStaffProfile(cred.user);
    if (!profile) {
      await signOut(auth);
      showToast('error', 'Access Denied', 'Account record not found.');
      return;
    }
    if (expectedRole === 'admin' && profile.role !== 'admin') {
      await signOut(auth);
      showToast('error', 'Access Denied', 'Admin credentials required.');
      return;
    }
    state.shiftLoaded = false;
    state.adminOverviewLoaded = false;
    showToast('success', 'Signed In', `Welcome, ${profile.displayName}`);
  } catch {
    showToast('error', 'Sign In Failed', 'Invalid ID or password.');
  } finally {
    state.busy = false;
    render();
  }
};

window.handleSignOut = async () => {
  await stopCameraScanner();
  state.staffProfile = null;
  state.scannedCustomer = null;
  state.staffLookupCache = {};
  state.verifiedToken = null;
  state.shiftTxns = [];
  state.shiftLoaded = false;
  state.adminOverviewLoaded = false;
  state.adminMembersLoaded = false;
  state.adminStaffLoaded = false;
  state.adminTxnsLoaded = false;
  await setOfflineMeta('cached_staff_profile', null);
  try { await signOut(auth); } catch { }
  render();
};

// =========================================================================
// 9. CUSTOMER REALTIME LISTENER (1 Single Document — Minimal Reads!)
// =========================================================================
function subscribeToCustomerCard(memberId) {
  if (!db || !memberId || !state.authUser) return;
  if (state.authUser.isAnonymous && !state.staffProfile) return;
  if (state.customerUnsub) {
    state.customerUnsub();
    state.customerUnsub = null;
  }
  if (!state.activeCustomer) {
    getOfflineMeta('cached_customer_pass').then((cached) => {
      if (cached && cached.id === memberId && !state.activeCustomer) {
        state.activeCustomer = cached;
        syncMenuSelectionWithCustomer(cached);
        render();
      }
    }).catch(() => { });
  }
  const ref = doc(db, 'customers', memberId);
  state.customerUnsub = onSnapshot(ref, (snap) => {
    trackFirebaseOps(1, 0);
    if (snap.exists()) {
      state.activeCustomer = snap.data();
      // Keep family card cache synced with live stamp counts
      if (state.customerFamilyCards.length > 0) {
        const idx = state.customerFamilyCards.findIndex(c => c.id === state.activeCustomer.id);
        if (idx >= 0) {
          state.customerFamilyCards[idx] = state.activeCustomer;
        } else {
          state.customerFamilyCards = sortFamilyCards([...state.customerFamilyCards, state.activeCustomer]);
        }
        setOfflineMeta('cached_family_cards', state.customerFamilyCards);
      }
      syncMenuSelectionWithCustomer(state.activeCustomer);
      setOfflineMeta('cached_customer_pass', state.activeCustomer);
      try { localStorage.setItem('pdvr_last_member_id', memberId); } catch { }
      render();
      checkAndShowUnreadPopups();
    } else {
      state.activeCustomer = null;
      render();
    }
  }, (err) => {
    if (err?.code === 'permission-denied') {
      state.activeCustomer = null;
      state.customerPassId = '';
      setOfflineMeta('cached_customer_pass', null);
      try { localStorage.removeItem('pdvr_last_member_id'); } catch { }
      showToast('error', 'Access Denied', 'Sign in with your Mobile Number and 4-digit Pass PIN to view this card.');
      render();
    }
  });
}

async function loadMyPendingReferrals(memberId) {
  if (!db || !memberId || state.pendingReferralsLoadedFor === memberId) return;
  try {
    const snaps = await trackedGetDocs(collection(db, 'customers', memberId, 'pendingReferrals'));
    state.pendingReferrals = snaps.docs.map(d => d.data());
    state.pendingReferralsLoadedFor = memberId;
    render();
  } catch { }
}

async function checkAndShowUnreadPopups() {
  const cust = state.activeCustomer;
  if (state.role !== 'CUSTOMER' || !cust || !Array.isArray(cust.unreadPopups) || cust.unreadPopups.length === 0) return;

  const popup = cust.unreadPopups[0];
  const remaining = cust.unreadPopups.slice(1);

  // Persist dismissal in Firestore so it never pops up twice
  try {
    await updateDoc(doc(db, 'customers', cust.id), {
      unreadPopups: remaining,
      updatedAt: new Date().toISOString()
    });
  } catch { }

  openModal(`
    <div class="text-center space-y-4">
      <div class="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center vr-gradient text-white shadow-lg">
        ${ICONS.gift}
      </div>
      <div>
        <span class="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800">
          ${escapeHtml(popup.badge || 'Reward Update')}
        </span>
        <h3 class="text-xl font-black text-slate-900 mt-2.5">${escapeHtml(popup.title)}</h3>
        <p class="text-sm text-slate-600 mt-1.5 leading-relaxed">${escapeHtml(popup.message)}</p>
      </div>
      <button onclick="closeModal()" class="w-full py-3.5 rounded-2xl vr-gradient text-white font-extrabold text-sm shadow-md">
        Awesome, Got It
      </button>
    </div>
  `);
}

// =========================================================================
// 10. CORE BUSINESS OPERATIONS (Registration, Stamp, Redeem, Undo)
// =========================================================================
function updateRegPhotoPreview() {
  const box = document.getElementById('reg-preview-box');
  if (!box) return render();
  box.innerHTML = state.regPhoto
    ? `<img src="${state.regPhoto}" class="w-full h-full object-cover" />`
    : `<span class="text-xs font-bold text-slate-400">Selfie</span>`;
}

window.handlePhotoSelect = async (input) => {
  const file = input.files?.[0];
  if (!file) return;
  try {
    state.regPhoto = await compressPhotoFile(file);
    updateRegPhotoPreview();
  } catch (err) {
    showToast('error', 'Photo Error', err.message || 'Could not process photo.');
  }
};

window.generateAvatarForForm = () => {
  const nameVal = document.getElementById('reg-name')?.value.trim() || 'VR';
  state.regPhoto = makeDefaultAvatar(nameVal);
  updateRegPhotoPreview();
};

async function findCustomersByIdOrMobile(rawQuery) {
  const clean = normalizeMemberOrMobile(rawQuery);
  if (!clean) return [];

  if (clean.startsWith('PDVR-')) {
    const snap = await trackedGetDoc(doc(db, 'customers', clean));
    return snap.exists() ? [snap.data()] : [];
  }

  const digits = clean.replace(/\D/g, '');
  if (digits.length >= 10) {
    const q = query(collection(db, 'customers'), where('mobile', '==', digits));
    const snaps = await trackedGetDocs(q);
    return snaps.docs.map(d => d.data());
  }
  return [];
}

async function findCustomerByIdOrMobile(rawQuery) {
  const matches = await findCustomersByIdOrMobile(rawQuery);
  return matches[0] || null;
}

async function createCustomerAuthAndRecord({
  name,
  mobile,
  pin,
  photo,
  referrerId,
  isSelfRegister,
  nowIso,
  dayKey,
  existingOwnerUid = '',
  skipUidMap = false
}) {
  let ownerUid = existingOwnerUid || '';
  let familySlot = 1;
  let shouldWriteUidMap = !skipUidMap;

  // When Staff registers another child on an existing mobile, attach to the family's existing login UID
  if (!ownerUid && !isSelfRegister) {
    try {
      const existingOnMobile = await findCustomersByIdOrMobile(mobile);
      const sharedUid = existingOnMobile.find(c => c.ownerUid)?.ownerUid;
      if (sharedUid) {
        ownerUid = sharedUid;
        familySlot = existingOnMobile.length + 1;
        shouldWriteUidMap = false;
      }
    } catch { }
  }

  if (!ownerUid) {
    const maxFamilySlots = 30;
    while (familySlot <= maxFamilySlots) {
      const alias = familySlot === 1 ? mobile : `${mobile}.${familySlot}`;
      const custEmail = toInternalEmail(alias, 'customer');
      try {
        if (isSelfRegister) {
          const cred = await createUserWithEmailAndPassword(auth, custEmail, toInternalPin(pin));
          ownerUid = cred.user.uid;
        } else {
          const cred = await createUserWithEmailAndPassword(secondaryAuth, custEmail, toInternalPin(pin));
          ownerUid = cred.user.uid;
          await signOut(secondaryAuth);
        }
        break;
      } catch (authErr) {
        if (authErr?.code === 'auth/email-already-in-use') {
          if (familySlot === 1 && isSelfRegister) {
            try {
              const existingCred = await signInWithEmailAndPassword(auth, custEmail, toInternalPin(pin));
              const mapSnap = await trackedGetDoc(doc(db, 'customerUidMap', existingCred.user.uid));
              if (!mapSnap.exists()) {
                ownerUid = existingCred.user.uid;
                break;
              }
            } catch { }
          }
          familySlot += 1;
        } else {
          throw authErr;
        }
      }
    }
  } else if (familySlot === 1) {
    familySlot = Math.max(2, (state.customerFamilyCards?.length || 1) + 1);
  }

  if (!ownerUid) {
    throw new Error('Maximum passes reached for this mobile number.');
  }

  let createdId = '';
  let createdCustomer = null;

  await runTransaction(db, async (tx) => {
    const counterRef = doc(db, 'counters', 'main');
    const counterSnap = await tx.get(counterRef);
    const nextNum = counterSnap.exists() ? Number(counterSnap.data().nextMemberNumber) : 1001;
    createdId = `PDVR-${nextNum}`;

    createdCustomer = {
      id: createdId,
      ownerUid,
      name,
      nameLower: name.toLowerCase(),
      mobile,
      passPin: pin ? String(pin).slice(0, 32) : null,
      photo,
      stamps: 0,
      bankedFreePlays: 0,
      freeReady: false,
      freeRedeemed: 0,
      paidPlays: 0,
      referredBy: referrerId,
      referredByRewarded: false,
      qualifiedReferrals: 0,
      cycleRefCount: 0,
      cycleRefClaimed: false,
      referralsList: [],
      recentHistory: [],
      unreadPopups: isSelfRegister ? [{
        id: 'POP-WELCOME',
        iconType: 'gift',
        badge: existingOwnerUid ? `FAMILY MEMBER #${familySlot}` : (familySlot > 1 ? `FAMILY PASS #${familySlot}` : 'PASS READY'),
        title: `Welcome, ${name}`,
        message: `Your Member ID is ${createdId}. Show your QR code at the VR counter after every paid play to collect stamps.`,
        createdAt: nowIso
      }] : [],
      joined: nowIso,
      updatedAt: nowIso
    };

    if (counterSnap.exists()) {
      tx.update(counterRef, { nextMemberNumber: nextNum + 1 });
    } else {
      tx.set(counterRef, { nextMemberNumber: nextNum + 1 });
    }

    tx.set(doc(db, 'customers', createdId), createdCustomer);
    if (shouldWriteUidMap) {
      tx.set(doc(db, 'customerUidMap', ownerUid), {
        uid: ownerUid,
        memberId: createdId,
        createdAt: nowIso
      });
    }
    tx.set(doc(db, 'referralCodes', createdId), {
      id: createdId,
      active: true
    });

    if (referrerId) {
      tx.set(doc(db, 'customers', referrerId, 'pendingReferrals', createdId), {
        refereeId: createdId,
        refereeName: name,
        status: 'PENDING',
        joinedAt: nowIso
      });
    }

    tx.set(doc(db, 'stats', 'summary'), {
      totalMembers: increment(1),
      totalPaidPlays: increment(0),
      totalFreeRedeemed: increment(0),
      totalReferralBonuses: increment(0),
      updatedAt: nowIso
    }, { merge: true });

    tx.set(doc(db, 'stats_daily', dayKey), {
      dayKey,
      newSignups: increment(1),
      paidPlays: increment(0),
      freeRedeemed: increment(0),
      referralBonuses: increment(0),
      updatedAt: nowIso
    }, { merge: true });
  });

  await saveCustomersToOfflineDirectory([createdCustomer], false);
  await refreshOfflineMetaState();
  return { createdId, createdCustomer, familySlot };
}

async function queueOfflineWalkInRegistration({ name, mobile, pin, photo, refClean, nowIso }) {
  const tempId = 'OFFLINE-' + Date.now().toString().slice(-5) + Math.random().toString(36).slice(2, 4).toUpperCase();
  const offlineCustomer = {
    id: tempId,
    ownerUid: '',
    name,
    nameLower: name.toLowerCase(),
    mobile,
    passPin: pin ? String(pin).slice(0, 32) : null,
    photo,
    stamps: 0,
    bankedFreePlays: 0,
    freeReady: false,
    freeRedeemed: 0,
    paidPlays: 0,
    referredBy: refClean || null,
    referredByRewarded: false,
    qualifiedReferrals: 0,
    cycleRefCount: 0,
    cycleRefClaimed: false,
    referralsList: [],
    recentHistory: [],
    unreadPopups: [],
    joined: nowIso,
    updatedAt: nowIso,
    isOfflineTemp: true
  };

  await saveCustomersToOfflineDirectory([offlineCustomer], false);
  await addOfflineQueueItem({
    queueId: 'Q-REG-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
    type: 'REGISTER_OFFLINE',
    tempId,
    name,
    mobile,
    pin,
    photo,
    referrerRaw: refClean || '',
    staffId: state.staffProfile.staffId,
    staffName: state.staffProfile.displayName,
    createdAt: nowIso,
    dayKey: getDayKey(),
    createdAtMs: Date.now()
  });

  await refreshOfflineMetaState();
  state.regPhoto = '';
  state.regRefCode = '';
  // Stay on Register tab so Staff can quickly register multiple walk-in players back-to-back
  state.staffTab = 'REGISTER';
  const preview = computeOfflineMemberPreview(offlineCustomer, state.offlineQueue);
  state.staffLookupCache[tempId] = offlineCustomer;
  if (mobile) state.staffLookupCache[mobile] = offlineCustomer;
  state.scannedCustomer = preview;
  state.verifiedToken = null;
  state.rejected = false;
  showToast('success', 'Player Added Offline', `${name} (${tempId}) added to Offline Players list. Register next player or open Players.`);
  return true;
}

window.submitRegistration = async (e, isSelfRegister) => {
  e.preventDefault();
  if (!db || state.busy) return;

  const name = document.getElementById('reg-name').value.trim();
  const mobile = document.getElementById('reg-mobile').value.replace(/\D/g, '');
  const pin = document.getElementById('reg-pin').value.trim();
  const rawRef = document.getElementById('reg-ref').value.trim();
  const refClean = rawRef.toUpperCase() === 'PDVR-' ? '' : normalizeMemberOrMobile(rawRef);

  if (!name) return showToast('error', 'Missing Name', 'Please enter full name.');
  if (mobile.length < 10) return showToast('error', 'Invalid Mobile', 'Enter a valid 10-digit mobile number.');
  if (pin.length < 4) return showToast('error', 'PIN Required', 'Choose a 4-digit Pass PIN (minimum 4 characters).');
  if (!state.regPhoto) return showToast('error', 'Photo Required', 'Capture a selfie or upload a photo first.');

  if (isSelfRegister && (!navigator.onLine || state.isOffline)) {
    return showToast('error', 'Internet Required', 'Connect to internet to create a new pass, or ask booth staff to register you.');
  }

  state.busy = true;
  render();

  const nowIso = new Date().toISOString();
  const dayKey = getDayKey();

  try {
    if (!isSelfRegister && state.staffProfile && (!navigator.onLine || state.isOffline)) {
      await queueOfflineWalkInRegistration({ name, mobile, pin, photo: state.regPhoto, refClean, nowIso });
      return;
    }

    // 1. Resolve optional referrer safely via public referralCodes (zero personal data exposed)
    let referrerId = null;
    if (refClean) {
      if (refClean.startsWith('PDVR-')) {
        const refCodeSnap = await readWithTimeout(trackedGetDoc(doc(db, 'referralCodes', refClean)), 3500);
        if (refCodeSnap.exists()) referrerId = refClean;
      } else if (state.staffProfile) {
        const refCust = await readWithTimeout(findCustomerByIdOrMobile(refClean), 3500);
        if (refCust) referrerId = refCust.id;
      }
      if (!referrerId) {
        showToast('error', 'Referrer Not Found', `No member found matching "${refClean}".`);
        return;
      }
    }

    const { createdId, createdCustomer, familySlot } = await createCustomerAuthAndRecord({
      name,
      mobile,
      pin,
      photo: state.regPhoto,
      referrerId,
      isSelfRegister,
      nowIso,
      dayKey
    });

    state.regPhoto = '';
    state.regRefCode = '';
    state.adminAllMembersCache = null;
    state.adminMembersLoaded = false;
    state.adminOverviewLoaded = false;
    trackFirebaseOps(referrerId ? 2 : 1, referrerId ? 7 : 6);

    if (isSelfRegister) {
      if (createdCustomer?.ownerUid) {
        rememberFamilyMemberIdsLocal(createdCustomer.ownerUid, [createdId]);
        state.customerFamilyCards = sortFamilyCards([...state.customerFamilyCards, createdCustomer]);
        await setOfflineMeta('cached_family_cards', state.customerFamilyCards);
      }
      state.customerPassId = createdId;
      state.customerTab = 'CARD';
      safeReplaceUrl(`member=${createdId}`);
      subscribeToCustomerCard(createdId);
    } else if (state.role === 'ADMIN') {
      closeModal();
      showToast('success', 'Member Added', `${name} (${createdId}) created.`);
      await window.loadAdminMembers(true);
    } else {
      state.staffTab = 'SCAN';
      await window.lookupCustomerForStaff(createdId);
      showToast('success', 'Player Registered', `${name} (${createdId})${familySlot > 1 ? ` (Family #${familySlot})` : ''} created and ready to verify.`);
    }
  } catch (err) {
    if (err?.code === 'pdvr/already-registered') {
      if (isSelfRegister) {
        state.customerTab = 'CARD';
        showToast('info', 'Number Already Registered', 'Sign in under My Card using your Mobile Number and 4-digit PIN.');
      } else {
        showToast('error', 'Already Registered', 'A pass already exists for this mobile number (or deleted user must self-register with original PIN).');
      }
    } else if (!isSelfRegister && state.staffProfile && isNetworkOrOfflineError(err)) {
      state.isOffline = true;
      await queueOfflineWalkInRegistration({ name, mobile, pin, photo: state.regPhoto, refClean, nowIso });
    } else {
      showToast('error', 'Registration Failed', err.message || 'Please try again.');
    }
  } finally {
    state.busy = false;
    render();
  }
};

window.openAddFamilyMemberModal = () => {
  const cust = state.activeCustomer || state.customerFamilyCards[0];
  if (!cust || !state.authUser || state.authUser.isAnonymous) {
    return showToast('error', 'Sign In Required', 'Open your main loyalty card first.');
  }
  if (!navigator.onLine || state.isOffline) {
    return showToast('error', 'Internet Required', 'Connect briefly to add a family member, or ask booth staff offline.');
  }
  state.regPhoto = '';
  state.regRefCode = '';
  openModal(`
    <form onsubmit="submitAddFamilyMember(event)" class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-black text-slate-900">Add Family Member</h3>
          <p class="text-xs text-slate-500">Uses mobile <strong>${escapeHtml(cust.mobile)}</strong> — no new PIN required.</p>
        </div>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>

      <div class="flex items-center gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
        <div id="reg-preview-box" class="w-20 h-20 rounded-2xl bg-white border-2 border-dashed border-indigo-300 flex items-center justify-center overflow-hidden flex-shrink-0">
          <span class="text-xs font-bold text-slate-400">Selfie</span>
        </div>
        <div class="space-y-2">
          <label class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl vr-gradient text-xs font-bold text-white cursor-pointer shadow-sm">
            ${ICONS.camera}<span>Take Selfie</span>
            <input type="file" accept="image/*" capture="user" onchange="handlePhotoSelect(this)" class="hidden" />
          </label>
          <p class="text-[11px] font-bold text-slate-600">Required for booth verification.</p>
        </div>
      </div>

      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Member Full Name *</label>
        <input id="fam-name" type="text" required placeholder="Child / family member name"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white" />
      </div>

      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Registered Mobile (Locked)</label>
        <input type="text" value="${escapeHtml(cust.mobile)}" disabled
          class="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-slate-600" />
      </div>

      <div>
        <label class="text-xs font-bold text-indigo-700 block mb-1">Friend's Member ID (Optional)</label>
        <input id="fam-ref" type="text" value="PDVR-" oninput="formatLoyaltyInput(this)" placeholder="PDVR-1001"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:outline-none focus:border-indigo-500" />
      </div>

      <button type="submit" ${state.busy ? 'disabled' : ''} class="w-full py-3.5 rounded-2xl vr-gradient text-white font-black text-sm shadow-md">
        ${state.busy ? 'Creating Card...' : 'Create Family Card (No PIN)'}
      </button>
    </form>
  `);
};

window.submitAddFamilyMember = async (e) => {
  e.preventDefault();
  const baseCust = state.activeCustomer || state.customerFamilyCards[0];
  if (!db || !state.authUser || !baseCust || state.busy) return;
  const name = document.getElementById('fam-name')?.value.trim() || '';
  const rawRef = document.getElementById('fam-ref')?.value.trim() || '';
  const refClean = rawRef.toUpperCase() === 'PDVR-' ? '' : normalizeMemberOrMobile(rawRef);

  if (!name) return showToast('error', 'Missing Name', 'Enter the family member name.');
  if (!state.regPhoto) return showToast('error', 'Selfie Required', 'Take a selfie for booth verification.');

  state.busy = true;
  render();
  const nowIso = new Date().toISOString();
  const dayKey = getDayKey();

  try {
    let referrerId = null;
    if (refClean) {
      if (refClean.startsWith('PDVR-')) {
        const refCodeSnap = await readWithTimeout(trackedGetDoc(doc(db, 'referralCodes', refClean)), 3500);
        if (refCodeSnap.exists()) referrerId = refClean;
      }
      if (!referrerId) {
        showToast('error', 'Referrer Not Found', `No member found matching "${refClean}".`);
        return;
      }
    }

    const { createdId, createdCustomer } = await createCustomerAuthAndRecord({
      name,
      mobile: baseCust.mobile,
      pin: baseCust.passPin || '',
      photo: state.regPhoto,
      referrerId,
      isSelfRegister: true,
      nowIso,
      dayKey,
      existingOwnerUid: state.authUser.uid,
      skipUidMap: true
    });

    state.regPhoto = '';
    rememberFamilyMemberIdsLocal(state.authUser.uid, [baseCust.id, createdId]);
    state.customerFamilyCards = sortFamilyCards([...state.customerFamilyCards, createdCustomer]);
    await setOfflineMeta('cached_family_cards', state.customerFamilyCards);

    closeModal();
    state.customerPassId = createdId;
    state.activeCustomer = createdCustomer;
    state.customerTab = 'CARD';
    safeReplaceUrl(`member=${createdId}`);
    subscribeToCustomerCard(createdId);
    showToast('success', 'Family Member Added', `${name} (${createdId}) added under ${baseCust.mobile}!`);
  } catch (err) {
    showToast('error', 'Could Not Add Member', err.message || 'Please try again.');
  } finally {
    state.busy = false;
    render();
  }
};

window.selectCustomerFamilyCard = (memberId) => {
  const card = state.customerFamilyCards.find(c => c.id === memberId);
  state.customerPassId = memberId;
  state.activeCustomer = card || null;
  state.customerTab = 'CARD';
  state.pendingReferralsLoadedFor = '';
  safeReplaceUrl(`member=${memberId}`);
  if (navigator.onLine && !state.isOffline && state.authUser && !state.authUser.isAnonymous) {
    subscribeToCustomerCard(memberId);
  } else if (card) {
    setOfflineMeta('cached_customer_pass', card);
  }
  render();
};

window.openFamilyChooser = () => {
  if (state.customerUnsub) {
    state.customerUnsub();
    state.customerUnsub = null;
  }
  state.customerPassId = '';
  state.activeCustomer = null;
  state.customerTab = 'CARD';
  try { localStorage.removeItem('pdvr_last_member_id'); } catch { }
  safeReplaceUrl('');
  render();
};

window.customerSignIn = async (e) => {
  e.preventDefault();
  if (!db || !auth || state.busy) return;
  if (!navigator.onLine || state.isOffline) {
    return showToast('error', 'Internet Required', 'Connect to internet to sign in on a new device. Already-signed-in cards work offline.');
  }
  const rawLogin = document.getElementById('cust-login-mobile').value.trim().replace(/[^0-9.]/g, '');
  const baseDigits = rawLogin.split('.')[0] || '';
  const pin = document.getElementById('cust-login-pin').value.trim();
  if (baseDigits.length < 10 || !/^\d{10,15}(\.\d{1,2})?$/.test(rawLogin)) {
    return showToast('error', 'Invalid Mobile', 'Enter your registered 10-digit mobile number.');
  }
  if (pin.length < 4) return showToast('error', 'PIN Required', 'Enter your 4-digit Pass PIN.');

  state.busy = true;
  render();
  try {
    const cred = await signInWithEmailAndPassword(auth, toInternalEmail(rawLogin, 'customer'), toInternalPin(pin));
    const cards = await loadCustomerFamilyCards(cred.user);

    if (cards.length > 1) {
      state.customerFamilyCards = cards;
      state.customerPassId = '';
      state.activeCustomer = null;
      state.customerTab = 'CARD';
      state.pendingReferralsLoadedFor = '';
      safeReplaceUrl('');
      showToast('info', `${cards.length} Family Passes Found`, 'Select which member card to open.');
      return;
    }

    let memberId = cards[0]?.id || '';
    if (!memberId) {
      const mapSnap = await trackedGetDoc(doc(db, 'customerUidMap', cred.user.uid));
      if (!mapSnap.exists()) {
        await signOut(auth);
        return showToast('error', 'Pass Not Found', 'No loyalty pass linked to this mobile number.');
      }
      memberId = mapSnap.data().memberId;
    }

    state.customerPassId = memberId;
    state.customerTab = 'CARD';
    state.pendingReferralsLoadedFor = '';
    safeReplaceUrl(`member=${memberId}`);
    subscribeToCustomerCard(memberId);
  } catch (err) {
    if (isNetworkOrOfflineError(err)) {
      state.isOffline = true;
      showToast('error', 'Network Unavailable', 'Signal too weak to verify login. Please try again when connected.');
    } else {
      showToast('error', 'Sign In Failed', 'Incorrect Mobile Number or Pass PIN.');
    }
  } finally {
    state.busy = false;
    render();
  }
};

window.switchCustomerPass = async () => {
  if (state.customerUnsub) {
    state.customerUnsub();
    state.customerUnsub = null;
  }
  state.customerPassId = '';
  state.activeCustomer = null;
  state.customerFamilyCards = [];
  state.pendingReferrals = [];
  state.pendingReferralsLoadedFor = '';
  state.selectedMenuIds = [];
  saveMenuSelection([], null);
  await setOfflineMeta('cached_customer_pass', null);
  await setOfflineMeta('cached_family_cards', null);
  try { localStorage.removeItem('pdvr_last_member_id'); } catch { }
  try { await signOut(auth); } catch { }
  safeReplaceUrl('');
  render();
};

// =========================================================================
// 11. STAFF ACTIONS (Lookup, Verify, Stamp + Referral Qualification, Redeem, Offline Sync)
// =========================================================================
function computeOfflineMemberPreview(baseCust, queue = state.offlineQueue) {
  if (!baseCust) return null;
  const pendingForMember = (queue || []).filter(
    (q) => q.customerId === baseCust.id && (q.type === 'PAID_PLAY' || q.type === 'FREE_REDEEMED')
  );
  if (pendingForMember.length === 0 && !baseCust.isOfflineTemp) return baseCust;

  let stamps = Number(baseCust.stamps || 0);
  let bankedFreePlays = Number(baseCust.bankedFreePlays || 0);
  let paidPlays = Number(baseCust.paidPlays || 0);
  let freeRedeemed = Number(baseCust.freeRedeemed || 0);
  const extraHistory = [];

  for (const q of pendingForMember) {
    if (q.type === 'PAID_PLAY') {
      const next = applyStampsToAccount(stamps, bankedFreePlays, 1);
      stamps = next.stamps;
      bankedFreePlays = next.bankedFreePlays;
      paidPlays += 1;
      extraHistory.unshift({
        id: q.txnId || q.queueId,
        type: 'PAID_PLAY',
        delta: '+1 Stamp (Pending Sync)',
        stampsAfter: stamps,
        staffId: q.staffId,
        staffName: q.staffName,
        time: q.createdAt,
        note: 'Pending offline sync'
      });
    } else if (q.type === 'FREE_REDEEMED' && bankedFreePlays > 0) {
      bankedFreePlays -= 1;
      freeRedeemed += 1;
      extraHistory.unshift({
        id: q.txnId || q.queueId,
        type: 'FREE_REDEEMED',
        delta: '1 Free Play Used (Pending Sync)',
        stampsAfter: stamps,
        staffId: q.staffId,
        staffName: q.staffName,
        time: q.createdAt,
        note: 'Pending offline sync'
      });
    }
  }

  return {
    ...baseCust,
    stamps,
    bankedFreePlays,
    freeReady: bankedFreePlays > 0,
    paidPlays,
    freeRedeemed,
    recentHistory: [...extraHistory, ...(baseCust.recentHistory || [])].slice(0, 40),
    pendingOfflineCount: pendingForMember.length + (baseCust.isOfflineTemp ? 1 : 0)
  };
}

let staffScanAlertTimer = null;

window.dismissStaffScanAlert = () => {
  if (staffScanAlertTimer) {
    clearTimeout(staffScanAlertTimer);
    staffScanAlertTimer = null;
  }
  state.staffScanAlert = null;
  render();
};

async function triggerStaffScanAlert(cust) {
  if (!cust) return;
  if (staffScanAlertTimer) {
    clearTimeout(staffScanAlertTimer);
    staffScanAlertTimer = null;
  }

  let familyMatches = [];
  try {
    if (cust.mobile) {
      if (navigator.onLine && !state.isOffline && !String(cust.id).startsWith('OFFLINE-')) {
        familyMatches = await readWithTimeout(findCustomersByIdOrMobile(cust.mobile), 2000).catch(() => []);
      }
      if (familyMatches.length === 0) {
        familyMatches = await findOfflineCustomersByIdOrMobile(cust.mobile);
      }
    }
  } catch { }

  if (familyMatches.length === 0) familyMatches = [cust];
  const sorted = sortFamilyCards(familyMatches);
  const idx = sorted.findIndex(m => m.id === cust.id);
  const personIndex = idx >= 0 ? idx + 1 : 1;
  const totalOnMobile = sorted.length;

  state.staffScanAlert = {
    customer: cust,
    personIndex,
    totalOnMobile
  };

  staffScanAlertTimer = setTimeout(() => {
    staffScanAlertTimer = null;
    if (state.staffScanAlert) {
      state.staffScanAlert = null;
      render();
    }
  }, 3000);
}

window.lookupCustomerForStaff = async (overrideQuery, bypassCache = false, opts = {}) => {
  if (!db || state.busy) return;
  const qVal = overrideQuery || document.getElementById('staff-search-input')?.value || '';
  if (!qVal.trim()) return showToast('error', 'Enter ID or Mobile', 'Scan QR or type Member ID / mobile number.');

  const cacheKey = normalizeMemberOrMobile(qVal);
  const isDirectIdOrQr = Boolean(opts.fromQrScan) || cacheKey.startsWith('PDVR-') || cacheKey.startsWith('OFFLINE-');
  const canQueryLive = navigator.onLine && !state.isOffline && !cacheKey.startsWith('OFFLINE-');
  // Only short-circuit from RAM cache when searching offline by unique Member ID
  if (!canQueryLive && !bypassCache && cacheKey.startsWith('PDVR-') && state.staffLookupCache[cacheKey]) {
    const cachedFound = computeOfflineMemberPreview(state.staffLookupCache[cacheKey]);
    state.staffSearchMatches = [];
    state.scannedCustomer = cachedFound;
    state.verifiedToken = null;
    state.rejected = false;
    if (isDirectIdOrQr) await triggerStaffScanAlert(cachedFound);
    render();
    return;
  }

  state.busy = true;
  render();
  try {
    let matches = [];
    let usedOfflineFallback = false;

    if (canQueryLive) {
      try {
        matches = await readWithTimeout(findCustomersByIdOrMobile(qVal), 3500);
        if (matches.length > 0) {
          await saveCustomersToOfflineDirectory(matches, false);
          await refreshOfflineMetaState();
        }
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          state.isOffline = true;
          usedOfflineFallback = true;
        } else {
          throw err;
        }
      }
    } else {
      usedOfflineFallback = true;
    }

    if (matches.length === 0 && usedOfflineFallback) {
      matches = await findOfflineCustomersByIdOrMobile(qVal);
    }

    if (matches.length === 0) {
      state.staffSearchMatches = [];
      state.scannedCustomer = null;
      state.verifiedToken = null;
      state.rejected = false;
      showToast(
        'error',
        usedOfflineFallback ? 'Not in Offline Cache' : 'Not Found',
        usedOfflineFallback
          ? `No cached player matches "${qVal.trim()}". Tap Refresh when online.`
          : `No member matches "${qVal.trim()}".`
      );
    } else if (matches.length === 1) {
      const found = matches[0];
      const preview = computeOfflineMemberPreview(found);
      state.staffLookupCache[found.id] = found;
      state.staffSearchMatches = [];
      state.scannedCustomer = preview;
      state.verifiedToken = null;
      state.rejected = false;
      if (isDirectIdOrQr) await triggerStaffScanAlert(preview);
      if (usedOfflineFallback && !isDirectIdOrQr) {
        showToast('info', 'Loaded from Offline Cache', `${found.name} loaded cleanly offline.`);
      }
    } else {
      matches.forEach(m => { state.staffLookupCache[m.id] = m; });
      state.staffSearchMatches = matches.map(m => computeOfflineMemberPreview(m));
      state.scannedCustomer = null;
      state.verifiedToken = null;
      state.rejected = false;
      showToast('info', `${matches.length} Family / Matching Players`, 'Pick the player below to verify or stamp.');
    }
  } catch (err) {
    showToast('error', 'Search Error', err.message);
  } finally {
    state.busy = false;
    render();
  }
};

window.verifyCustomerPhoto = () => {
  state.verifiedToken = 'TOK-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  state.rejected = false;
  showToast('success', 'Customer Verified', 'Photo confirmed. Stamp & Redeem unlocked.');
  render();
};

window.rejectCustomerPhoto = () => {
  const rejectedName = state.scannedCustomer?.name || 'Player';
  state.verifiedToken = null;
  state.rejected = false;
  state.scannedCustomer = null;
  showToast('error', 'Verification Rejected', `${rejectedName} rejected. Card cleared for next scan.`);
  render();
};

// Helper: add N stamps cleanly without ever losing a 9th/overflow free play
function applyStampsToAccount(stamps, bankedFreePlays, deltaStamps) {
  const total = Math.max(0, (bankedFreePlays * 9) + stamps + deltaStamps);
  const nextBanked = Math.floor(total / 9);
  const nextStamps = total % 9;
  return {
    stamps: nextStamps,
    bankedFreePlays: nextBanked,
    freeReady: nextBanked > 0
  };
}

async function executePaidPlayTransaction(custId, staff, nowIso, dayKey, txnId) {
  let updatedCustomerSnapshot = null;
  let updatedReferrerSnapshot = null;
  let createdMainTxn = null;
  let bonusGrantedToReferrer = false;
  let bonusInfo = '';

  await runTransaction(db, async (tx) => {
    const custRef = doc(db, 'customers', custId);
    const custSnap = await tx.get(custRef);
    if (!custSnap.exists()) throw new Error('Customer record no longer exists.');
    const cust = custSnap.data();

    const refIdNormalized = normalizeMemberOrMobile(cust.referredBy || '');
    let referrerRef = null;
    let referrer = null;
    if (refIdNormalized && refIdNormalized.startsWith('PDVR-') && refIdNormalized !== cust.id && !cust.referredByRewarded) {
      referrerRef = doc(db, 'customers', refIdNormalized);
      const refSnap = await tx.get(referrerRef);
      if (refSnap.exists()) referrer = refSnap.data();
    }

    const custCurrentStamps = getCurrentCardStampTypes(cust);
    const custPaidOnCardBefore = custCurrentStamps.filter(t => t === 'paid').length;
    const paidCounters = applyStampsToAccount(cust.stamps || 0, cust.bankedFreePlays || 0, 1);
    const paidStampChange = paidCounters.stamps - (cust.stamps || 0);
    const paidBankedChange = paidCounters.bankedFreePlays - (cust.bankedFreePlays || 0);

    const prevCustCycleCount = Number(cust.cycleRefCount || 0);
    const prevCustCycleClaimed = Boolean(cust.cycleRefClaimed);
    let nextCustCycleCount = paidBankedChange > 0 ? 0 : prevCustCycleCount;
    let nextCustCycleClaimed = paidBankedChange > 0 ? false : prevCustCycleClaimed;

    const paidHistEntry = {
      id: txnId,
      type: 'PAID_PLAY',
      delta: paidBankedChange > 0 ? '+1 Stamp (Free Play Unlocked)' : '+1 Stamp',
      stampsAfter: paidCounters.stamps,
      staffId: staff.staffId,
      staffName: staff.displayName,
      time: nowIso,
      note: ''
    };

    // Release any ON_HOLD referral stamps once this customer earns a Paid stamp on their card
    let finalCustCounters = { ...paidCounters };
    const custReferralsList = [...(cust.referralsList || [])];
    const onHoldRefs = custReferralsList.filter(r => r.status === 'ON_HOLD');
    const releasedRefHistEntries = [];
    const releasedNames = [];
    let releasedCount = 0;

    if (onHoldRefs.length > 0 && ((cust.paidPlays || 0) === 0 || custPaidOnCardBefore === 0 || paidBankedChange > 0)) {
      const slotsAvailable = Math.max(0, 3 - (nextCustCycleClaimed ? 3 : nextCustCycleCount));
      let releasedInBatch = 0;
      for (const rel of onHoldRefs) {
        if (releasedInBatch >= slotsAvailable) {
          rel.status = 'CYCLE_CAPPED';
          continue;
        }
        releasedInBatch += 1;
        releasedCount += 1;
        finalCustCounters = applyStampsToAccount(finalCustCounters.stamps, finalCustCounters.bankedFreePlays, 1);
        const cardCompletedOnRel = finalCustCounters.stamps === 0 && finalCustCounters.bankedFreePlays > paidCounters.bankedFreePlays;
        const slotIndex = nextCustCycleCount + 1;
        const relTxnId = 'TXN-REL-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

        rel.status = 'QUALIFIED';
        rel.qualifiedAt = rel.qualifiedAt || nowIso;
        rel.releasedAt = nowIso;
        releasedNames.push(rel.refereeName || rel.refereeId);

        if (cardCompletedOnRel) {
          nextCustCycleCount = 0;
          nextCustCycleClaimed = false;
        } else {
          nextCustCycleCount = slotIndex;
          nextCustCycleClaimed = slotIndex >= 3;
        }

        releasedRefHistEntries.push({
          id: relTxnId,
          type: 'REFERRAL_BONUS',
          delta: '+1 Stamp (Held Referral)',
          stampsAfter: finalCustCounters.stamps,
          staffId: 'SYSTEM',
          staffName: 'Held Referral Released',
          time: nowIso,
          note: `Held referral unlocked via ${rel.refereeName} (${rel.refereeId}) | by ${txnId}`
        });

        tx.set(doc(db, 'transactions', relTxnId), {
          id: relTxnId,
          customerId: cust.id,
          customerName: cust.name,
          type: 'REFERRAL_BONUS',
          delta: '+1 Stamp (Held Referral)',
          stampChange: 1,
          bankedChange: cardCompletedOnRel ? 1 : 0,
          staffId: staff.staffId,
          staffName: staff.displayName,
          time: nowIso,
          dayKey,
          undone: false,
          undoneBy: null,
          undoReason: null,
          qualifiedReferrerId: null,
          note: `Held referral ${slotIndex}/3 via ${rel.refereeName} (${rel.refereeId}) | by ${txnId}`
        });
      }
    }

    const totalCustBankedGain = finalCustCounters.bankedFreePlays - (cust.bankedFreePlays || 0);
    const customerPopups = [...(cust.unreadPopups || [])];
    if (releasedCount > 0) {
      customerPopups.push({
        id: 'POP-REL-' + Date.now(),
        iconType: 'gift',
        badge: 'PAID + HELD REFERRAL UNLOCKED',
        title: `+1 Paid & +${releasedCount} Referral Stamp${releasedCount > 1 ? 's' : ''}`,
        message: `Your 1st paid VR play unlocked ${releasedCount} held referral stamp(s) from ${releasedNames.join(', ')}! Current card: ${finalCustCounters.stamps}/9.${totalCustBankedGain > 0 ? ' Free VR Play READY!' : ''}`,
        createdAt: nowIso
      });
    } else if (totalCustBankedGain > 0) {
      customerPopups.push({
        id: 'POP-' + Date.now(),
        iconType: 'gift',
        badge: 'FREE PLAY UNLOCKED',
        title: '10th VR Play FREE Ready',
        message: `Great job ${cust.name}! You collected 9 stamps and unlocked a FREE VR play! Your next card is now open for 3 new referrals.`,
        createdAt: nowIso
      });
    } else {
      customerPopups.push({
        id: 'POP-' + Date.now(),
        iconType: 'bolt',
        badge: 'STAMP ADDED',
        title: `+1 Stamp (${finalCustCounters.stamps}/9)`,
        message: `Paid play recorded. ${9 - finalCustCounters.stamps} more stamp(s) until your next FREE VR play.`,
        createdAt: nowIso
      });
    }

    const shouldQualifyReferral = Boolean(referrer && referrerRef && !cust.referredByRewarded);
    const refHasCompletedCardWaiting = Boolean(referrer) && (referrer.stamps || 0) === 0 && (referrer.bankedFreePlays || 0) > 0;
    const refCurrentStamps = Boolean(referrer) ? getCurrentCardStampTypes(referrer) : [];
    const refStampsOnCard = refCurrentStamps.filter(t => t === 'ref').length;
    const refPaidStampsOnCard = refCurrentStamps.filter(t => t === 'paid').length;
    const refStaleClaim = Boolean(referrer?.cycleRefClaimed) && (refHasCompletedCardWaiting || refStampsOnCard === 0);
    const refPrevCount = shouldQualifyReferral
      ? (refHasCompletedCardWaiting || refStaleClaim ? 0 : Math.min(3, Number(referrer.cycleRefCount || 0)))
      : 0;
    const refOnHoldCount = shouldQualifyReferral
      ? (referrer.referralsList || []).filter(r => r.status === 'ON_HOLD').length
      : 0;
    const refEffectiveUsed = refPrevCount + refOnHoldCount;
    const refAlreadyClaimed = shouldQualifyReferral && !refHasCompletedCardWaiting && !refStaleClaim && (Boolean(referrer.cycleRefClaimed) || refEffectiveUsed >= 3);
    // Referrer must have at least 1 Paid stamp on their active card before receiving a referral stamp immediately;
    // otherwise hold this referral stamp in ON_HOLD until the referrer completes their 1st paid stamp!
    const refHasAtLeastOnePaidStamp = Boolean(referrer) && (referrer.paidPlays || 0) >= 1 && !refHasCompletedCardWaiting && refPaidStampsOnCard >= 1;
    const holdForFirstPaidPlay = shouldQualifyReferral && !refAlreadyClaimed && !refHasAtLeastOnePaidStamp;
    const refNextCount = shouldQualifyReferral && !refAlreadyClaimed && !holdForFirstPaidPlay ? (refPrevCount + 1) : refPrevCount;
    const grantBonusStamp = shouldQualifyReferral && !refAlreadyClaimed && !holdForFirstPaidPlay && refNextCount <= 3;
    const countedInCycle = grantBonusStamp;
    bonusGrantedToReferrer = grantBonusStamp;

    updatedCustomerSnapshot = {
      ...cust,
      stamps: finalCustCounters.stamps,
      bankedFreePlays: finalCustCounters.bankedFreePlays,
      freeReady: finalCustCounters.freeReady,
      paidPlays: (cust.paidPlays || 0) + 1,
      referredByRewarded: cust.referredByRewarded || shouldQualifyReferral,
      qualifiedReferrals: (cust.qualifiedReferrals || 0) + releasedCount,
      cycleRefCount: nextCustCycleCount,
      cycleRefClaimed: nextCustCycleClaimed,
      referralsList: custReferralsList,
      recentHistory: [...releasedRefHistEntries.slice().reverse(), paidHistEntry, ...(cust.recentHistory || [])].slice(0, 40),
      unreadPopups: customerPopups.slice(-20),
      updatedAt: nowIso
    };

    tx.update(custRef, {
      stamps: updatedCustomerSnapshot.stamps,
      bankedFreePlays: updatedCustomerSnapshot.bankedFreePlays,
      freeReady: updatedCustomerSnapshot.freeReady,
      paidPlays: updatedCustomerSnapshot.paidPlays,
      referredByRewarded: updatedCustomerSnapshot.referredByRewarded,
      qualifiedReferrals: updatedCustomerSnapshot.qualifiedReferrals,
      cycleRefCount: nextCustCycleCount,
      cycleRefClaimed: nextCustCycleClaimed,
      referralsList: updatedCustomerSnapshot.referralsList,
      recentHistory: updatedCustomerSnapshot.recentHistory,
      unreadPopups: updatedCustomerSnapshot.unreadPopups,
      updatedAt: nowIso
    });

    createdMainTxn = {
      id: txnId,
      customerId: cust.id,
      customerName: cust.name,
      type: 'PAID_PLAY',
      delta: '+1 Stamp',
      stampChange: paidStampChange,
      bankedChange: paidBankedChange,
      staffId: staff.staffId,
      staffName: staff.displayName,
      time: nowIso,
      dayKey,
      undone: false,
      undoneBy: null,
      undoReason: null,
      qualifiedReferrerId: shouldQualifyReferral ? referrer.id : null,
      qualifiedBonusGranted: grantBonusStamp,
      qualifiedCountedInCycle: countedInCycle,
      prevCycleRefCount: prevCustCycleCount,
      prevCycleRefClaimed: prevCustCycleClaimed,
      note: releasedCount > 0 ? `Released ${releasedCount} held referral(s)` : ''
    };
    tx.set(doc(db, 'transactions', txnId), createdMainTxn);

    if (releasedCount > 0) {
      bonusInfo += ` Unlocked ${releasedCount} held referral stamp(s) (${releasedNames.join(', ')})!`;
    }

      // Qualify referral when the referred player completes their 1st paid play;
      // Grant +1 stamp immediately for each of up to 3 referrals per card ONCE referrer has >=1 Paid stamp,
      // otherwise put on ON_HOLD until referrer completes their 1st paid game.
      if (shouldQualifyReferral) {
        const refEntryStatus = refAlreadyClaimed ? 'CYCLE_CAPPED' : (holdForFirstPaidPlay ? 'ON_HOLD' : 'QUALIFIED');
        const updatedRefList = (referrer.referralsList || []).map(item =>
          item.refereeId === cust.id
            ? { ...item, status: refEntryStatus, qualifiedAt: nowIso }
            : item
        );
        if (!updatedRefList.some(item => item.refereeId === cust.id)) {
          updatedRefList.push({
            refereeId: cust.id,
            refereeName: cust.name,
            status: refEntryStatus,
            joinedAt: cust.joined,
            qualifiedAt: nowIso
          });
        }

        const refPopups = [...(referrer.unreadPopups || [])];
        let refNext = {
          stamps: referrer.stamps || 0,
          bankedFreePlays: referrer.bankedFreePlays || 0,
          freeReady: Boolean(referrer.freeReady)
        };
        let nextRefCycleCount = refHasCompletedCardWaiting || refStaleClaim ? 0 : refNextCount;
        let nextRefCycleClaimed = refHasCompletedCardWaiting || refStaleClaim ? false : Boolean(referrer.cycleRefClaimed);
        let nextRefHistory = [...(referrer.recentHistory || [])];

        if (grantBonusStamp) {
          const bonusTxnId = 'TXN-REF-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
          refNext = applyStampsToAccount(referrer.stamps || 0, referrer.bankedFreePlays || 0, 1);
          const refCompletedCard = (refNext.bankedFreePlays - (referrer.bankedFreePlays || 0)) > 0;

          nextRefCycleCount = refCompletedCard ? 0 : refNextCount;
          nextRefCycleClaimed = refCompletedCard ? false : (refNextCount >= 3);

          refPopups.push({
            id: 'POP-REF-' + Date.now(),
            iconType: 'gift',
            badge: `REFERRAL STAMP (${refNextCount}/3)`,
            title: '+1 Referral Stamp Received',
            message: `${cust.name} completed their 1st paid VR play! You received +1 stamp (${refNextCount}/3 referrals used on this card).${refCompletedCard ? ' 9/9 stamps complete — Free VR Play unlocked & 3 new referral slots opened!' : refNextCount >= 3 ? ' Max 3 referrals reached for this card — finish remaining paid plays for Free Play.' : ` Refer ${3 - refNextCount} more friend(s) for more stamps on this card.`}`,
            createdAt: nowIso
          });

          const refHistEntry = {
            id: bonusTxnId,
            type: 'REFERRAL_BONUS',
            delta: '+1 Stamp (Referral)',
            stampsAfter: refNext.stamps,
            staffId: 'SYSTEM',
            staffName: 'Referral Stamp',
            time: nowIso,
            note: `Referral ${refNextCount}/3: ${cust.name} (${cust.id})`
          };
          nextRefHistory = [refHistEntry, ...nextRefHistory].slice(0, 40);

          tx.set(doc(db, 'transactions', bonusTxnId), {
            id: bonusTxnId,
            customerId: referrer.id,
            customerName: referrer.name,
            type: 'REFERRAL_BONUS',
            delta: '+1 Stamp (Referral)',
            stampChange: refNext.stamps - (referrer.stamps || 0),
            bankedChange: refNext.bankedFreePlays - (referrer.bankedFreePlays || 0),
            staffId: staff.staffId,
            staffName: staff.displayName,
            time: nowIso,
            dayKey,
            undone: false,
            undoneBy: null,
            undoReason: null,
            qualifiedReferrerId: null,
            note: `Referral ${refNextCount}/3 via ${cust.name} (${cust.id})`
          });

          bonusInfo += ` ${referrer.name} (${referrer.id}) got +1 Referral Stamp (${refNextCount}/3)!`;
        } else if (holdForFirstPaidPlay) {
          refPopups.push({
            id: 'POP-REFHOLD-' + Date.now(),
            iconType: 'bolt',
            badge: 'REFERRAL ON HOLD',
            title: `${cust.name} Played! Stamp Held`,
            message: `${cust.name} finished their 1st paid play. Complete your 1st Paid VR game to automatically unlock this held referral stamp!`,
            createdAt: nowIso
          });
          bonusInfo += ` ${referrer.name} (${referrer.id}) referral ON HOLD until ${referrer.name} plays 1st paid game.`;
        } else {
          bonusInfo += ` ${referrer.name} already used all 3 referrals on this card (no extra stamp).`;
        }

      const refUpdatedFields = {
        stamps: refNext.stamps,
        bankedFreePlays: refNext.bankedFreePlays,
        freeReady: refNext.freeReady,
        qualifiedReferrals: (referrer.qualifiedReferrals || 0) + (countedInCycle ? 1 : 0),
        cycleRefCount: nextRefCycleCount,
        cycleRefClaimed: nextRefCycleClaimed,
        referralsList: updatedRefList,
        recentHistory: nextRefHistory,
        unreadPopups: refPopups.slice(-20),
        updatedAt: nowIso
      };
      updatedReferrerSnapshot = { ...referrer, ...refUpdatedFields };
      tx.update(referrerRef, refUpdatedFields);
      tx.delete(doc(db, 'customers', referrer.id, 'pendingReferrals', cust.id));
    }

    const totalRefDeltaStats = releasedCount + (grantBonusStamp ? 1 : 0);
    tx.set(doc(db, 'stats', 'summary'), {
      totalMembers: increment(0),
      totalPaidPlays: increment(1),
      totalFreeRedeemed: increment(0),
      totalReferralBonuses: increment(totalRefDeltaStats),
      updatedAt: nowIso
    }, { merge: true });

    tx.set(doc(db, 'stats_daily', dayKey), {
      dayKey,
      newSignups: increment(0),
      paidPlays: increment(1),
      freeRedeemed: increment(0),
      referralBonuses: increment(totalRefDeltaStats),
      updatedAt: nowIso
    }, { merge: true });
  });

  const toCache = [];
  if (updatedCustomerSnapshot) toCache.push(updatedCustomerSnapshot);
  if (updatedReferrerSnapshot) {
    toCache.push(updatedReferrerSnapshot);
    state.staffLookupCache[updatedReferrerSnapshot.id] = updatedReferrerSnapshot;
  }
  if (toCache.length > 0) {
    await saveCustomersToOfflineDirectory(toCache, false);
  }
  return { updatedCustomerSnapshot, updatedReferrerSnapshot, createdMainTxn, bonusGrantedToReferrer, bonusInfo };
}

async function queueOfflineStampAction(cust, staff, nowIso, dayKey, txnId, { clearScanned = true } = {}) {
  await addOfflineQueueItem({
    queueId: 'Q-' + txnId,
    type: 'PAID_PLAY',
    customerId: cust.id,
    customerName: cust.name,
    delta: '+1 Stamp',
    staffId: staff.staffId,
    staffName: staff.displayName,
    createdAt: nowIso,
    dayKey,
    txnId,
    createdAtMs: Date.now()
  });
  await refreshOfflineMetaState();
  const baseCust = state.offlineDirectory.find(c => c.id === cust.id) || state.staffLookupCache[cust.id] || cust;
  const preview = computeOfflineMemberPreview(baseCust, state.offlineQueue);
  if (clearScanned) {
    state.verifiedToken = null;
    state.rejected = false;
    state.scannedCustomer = null;
  } else if (state.scannedCustomer?.id === cust.id) {
    state.scannedCustomer = preview;
  }
  showToast('info', `Saved Offline (+1 Stamp)`, `${cust.name} (${preview.stamps}/9${preview.bankedFreePlays > 0 ? ` • ${preview.bankedFreePlays} Free` : ''}) queued. Auto-syncs when online.`);
}

async function performPaidPlayForCustomer(cust, { clearScanned = true } = {}) {
  if (!cust || !state.staffProfile || state.busy) return;
  state.busy = true;
  render();

  const staff = state.staffProfile;
  const custId = cust.id;
  const nowIso = new Date().toISOString();
  const dayKey = getDayKey();
  const txnId = 'TXN-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();

  try {
    if (!navigator.onLine || state.isOffline || custId.startsWith('OFFLINE-')) {
      await queueOfflineStampAction(cust, staff, nowIso, dayKey, txnId, { clearScanned });
      return;
    }

    const { updatedCustomerSnapshot, createdMainTxn, bonusGrantedToReferrer, bonusInfo } =
      await executePaidPlayTransaction(custId, staff, nowIso, dayKey, txnId);

    if (clearScanned) {
      state.verifiedToken = null;
      state.rejected = false;
      state.scannedCustomer = null;
    } else if (state.scannedCustomer?.id === updatedCustomerSnapshot.id) {
      state.scannedCustomer = updatedCustomerSnapshot;
    }
    state.staffLookupCache[updatedCustomerSnapshot.id] = updatedCustomerSnapshot;
    if (updatedCustomerSnapshot.mobile) state.staffLookupCache[updatedCustomerSnapshot.mobile] = updatedCustomerSnapshot;
    await refreshOfflineMetaState();
    trackFirebaseOps(2, bonusGrantedToReferrer ? 5 : 4);
    if (createdMainTxn) state.shiftTxns.unshift(createdMainTxn);
    state.adminOverviewLoaded = false;
    state.adminTxnsLoaded = false;

    showToast(
      'success',
      `+1 Stamp Added to ${updatedCustomerSnapshot.name} (${updatedCustomerSnapshot.stamps}/9)`,
      (updatedCustomerSnapshot.bankedFreePlays > 0 ? `${updatedCustomerSnapshot.bankedFreePlays} Free Play(s) Ready! ` : 'Ready for next player.') + bonusInfo
    );
  } catch (err) {
    if (isNetworkOrOfflineError(err)) {
      state.isOffline = true;
      await queueOfflineStampAction(cust, staff, nowIso, dayKey, txnId, { clearScanned });
    } else {
      showToast('error', 'Stamp Failed', err.message || 'Could not save stamp.');
    }
  } finally {
    state.busy = false;
    render();
  }
}

window.addPaidStamp = async () => {
  if (!state.verifiedToken || !state.scannedCustomer || !state.staffProfile || state.busy) {
    return showToast('error', 'Verification Needed', 'Verify customer photo first.');
  }
  await performPaidPlayForCustomer(state.scannedCustomer, { clearScanned: true });
};

function findLocalOrCachedPlayer(memberId) {
  return (
    state.staffLookupCache[memberId] ||
    state.offlineDirectory.find(c => c.id === memberId) ||
    state.staffSearchMatches.find(c => c.id === memberId)
  );
}

window.selectPlayerFromList = (memberId) => {
  const base = findLocalOrCachedPlayer(memberId);
  if (!base) return showToast('error', 'Not Found', 'Player record not found in cache.');
  const preview = computeOfflineMemberPreview(base, state.offlineQueue);
  state.staffLookupCache[base.id] = base;
  state.staffSearchMatches = [];
  state.scannedCustomer = preview;
  state.verifiedToken = 'TOK-LIST-' + Date.now();
  state.rejected = false;
  state.staffTab = 'SCAN';
  render();
};

window.quickStampFromList = async (memberId) => {
  const base = findLocalOrCachedPlayer(memberId);
  if (!base) return showToast('error', 'Not Found', 'Player record not found in cache.');
  const preview = computeOfflineMemberPreview(base, state.offlineQueue);
  await performPaidPlayForCustomer(preview, { clearScanned: false });
  if (state.staffSearchMatches.length > 0) {
    state.staffSearchMatches = state.staffSearchMatches.map(m =>
      m.id === memberId ? computeOfflineMemberPreview(findLocalOrCachedPlayer(memberId) || m, state.offlineQueue) : m
    );
    render();
  }
};

async function executeRedeemFreeTransaction(custId, staff, nowIso, dayKey, txnId) {
  let updatedCustomerSnapshot = null;
  let createdTxn = null;

  await runTransaction(db, async (tx) => {
    const custRef = doc(db, 'customers', custId);
    const custSnap = await tx.get(custRef);
    if (!custSnap.exists()) throw new Error('Customer not found.');
    const cust = custSnap.data();

    const currentBanked = cust.bankedFreePlays || 0;
    if (currentBanked <= 0) throw new Error('No free plays available.');

    const nextBanked = currentBanked - 1;
    const nextFreeReady = nextBanked > 0;

    const histEntry = {
      id: txnId,
      type: 'FREE_REDEEMED',
      delta: '1 Free Play Used',
      stampsAfter: cust.stamps || 0,
      staffId: staff.staffId,
      staffName: staff.displayName,
      time: nowIso,
      note: ''
    };

    const popups = [...(cust.unreadPopups || []), {
      id: 'POP-FREE-' + Date.now(),
      iconType: 'gift',
      badge: 'FREE PLAY REDEEMED',
      title: 'Enjoy Your Free VR Play',
      message: `Your free VR session has been redeemed. Current card progress: ${cust.stamps || 0}/9 stamps.`,
      createdAt: nowIso
    }].slice(-20);

    updatedCustomerSnapshot = {
      ...cust,
      bankedFreePlays: nextBanked,
      freeReady: nextFreeReady,
      freeRedeemed: (cust.freeRedeemed || 0) + 1,
      recentHistory: [histEntry, ...(cust.recentHistory || [])].slice(0, 40),
      unreadPopups: popups,
      updatedAt: nowIso
    };

    tx.update(custRef, {
      bankedFreePlays: nextBanked,
      freeReady: nextFreeReady,
      freeRedeemed: updatedCustomerSnapshot.freeRedeemed,
      recentHistory: updatedCustomerSnapshot.recentHistory,
      unreadPopups: popups,
      updatedAt: nowIso
    });

    createdTxn = {
      id: txnId,
      customerId: cust.id,
      customerName: cust.name,
      type: 'FREE_REDEEMED',
      delta: '1 Free Play Used',
      stampChange: 0,
      bankedChange: -1,
      staffId: staff.staffId,
      staffName: staff.displayName,
      time: nowIso,
      dayKey,
      undone: false,
      undoneBy: null,
      undoReason: null,
      qualifiedReferrerId: null
    };
    tx.set(doc(db, 'transactions', txnId), createdTxn);

    tx.set(doc(db, 'stats', 'summary'), {
      totalMembers: increment(0),
      totalPaidPlays: increment(0),
      totalFreeRedeemed: increment(1),
      totalReferralBonuses: increment(0),
      updatedAt: nowIso
    }, { merge: true });

    tx.set(doc(db, 'stats_daily', dayKey), {
      dayKey,
      newSignups: increment(0),
      paidPlays: increment(0),
      freeRedeemed: increment(1),
      referralBonuses: increment(0),
      updatedAt: nowIso
    }, { merge: true });
  });

  if (updatedCustomerSnapshot) {
    await saveCustomersToOfflineDirectory([updatedCustomerSnapshot], false);
  }
  return { updatedCustomerSnapshot, createdTxn };
}

async function queueOfflineRedeemAction(cust, staff, nowIso, dayKey, txnId) {
  await addOfflineQueueItem({
    queueId: 'Q-' + txnId,
    type: 'FREE_REDEEMED',
    customerId: cust.id,
    customerName: cust.name,
    delta: '1 Free Play Used',
    staffId: staff.staffId,
    staffName: staff.displayName,
    createdAt: nowIso,
    dayKey,
    txnId,
    createdAtMs: Date.now()
  });
  await refreshOfflineMetaState();
  state.verifiedToken = null;
  state.rejected = false;
  state.scannedCustomer = null;
  showToast('info', 'Free Play Saved Offline', `${cust.name}'s redemption queued. Will sync when online.`);
}

window.redeemFreePlay = async () => {
  if (!state.verifiedToken || !state.scannedCustomer || !state.staffProfile || state.busy) {
    return showToast('error', 'Verification Needed', 'Verify customer photo first.');
  }
  if ((state.scannedCustomer.bankedFreePlays || 0) <= 0) {
    return showToast('error', 'Not Eligible', 'No free plays available on this card.');
  }

  state.busy = true;
  render();

  const staff = state.staffProfile;
  const cust = state.scannedCustomer;
  const custId = cust.id;
  const nowIso = new Date().toISOString();
  const dayKey = getDayKey();
  const txnId = 'TXN-FREE-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

  try {
    if (!navigator.onLine || state.isOffline || custId.startsWith('OFFLINE-')) {
      await queueOfflineRedeemAction(cust, staff, nowIso, dayKey, txnId);
      return;
    }

    const { updatedCustomerSnapshot, createdTxn } =
      await executeRedeemFreeTransaction(custId, staff, nowIso, dayKey, txnId);

    state.verifiedToken = null;
    state.rejected = false;
    state.scannedCustomer = null;
    state.staffLookupCache[updatedCustomerSnapshot.id] = updatedCustomerSnapshot;
    if (updatedCustomerSnapshot.mobile) state.staffLookupCache[updatedCustomerSnapshot.mobile] = updatedCustomerSnapshot;
    await refreshOfflineMetaState();
    trackFirebaseOps(1, 4);
    if (createdTxn) state.shiftTxns.unshift(createdTxn);
    state.adminOverviewLoaded = false;
    state.adminTxnsLoaded = false;

    showToast('success', 'Free Play Redeemed', `${updatedCustomerSnapshot.name} redeemed 1 free VR session. Ready for next player.`);
  } catch (err) {
    if (isNetworkOrOfflineError(err)) {
      state.isOffline = true;
      await queueOfflineRedeemAction(cust, staff, nowIso, dayKey, txnId);
    } else {
      showToast('error', 'Redeem Failed', err.message || 'Could not redeem free play.');
    }
  } finally {
    state.busy = false;
    render();
  }
};

window.syncBoothDirectory = async (silent = false) => {
  if (!db || !state.staffProfile || state.offlineSyncing) return;
  if (!navigator.onLine || state.isOffline) {
    if (!silent) showToast('error', 'No Internet', 'Connect to internet first to download player cache.');
    return;
  }
  state.offlineSyncing = true;
  render();
  try {
    const snaps = await trackedGetDocs(collection(db, 'customers'));
    const remoteCustomers = snaps.docs.map(d => d.data());
    const existingLocal = await getAllOfflineDirectory();
    const queue = await getOfflineQueue();
    const pendingTempIds = new Set(queue.filter(q => q.type === 'REGISTER_OFFLINE').map(q => q.tempId));
    const localTempCustomers = existingLocal.filter(c => c.isOfflineTemp && pendingTempIds.has(c.id));

    await saveCustomersToOfflineDirectory([...remoteCustomers, ...localTempCustomers], true);
    const nowIso = new Date().toISOString();
    state.staffLastAutoSyncMs = Date.now();
    await setOfflineMeta('lastOfflineSyncAt', nowIso);
    await refreshOfflineMetaState();
    if (!silent) {
      showToast('success', 'Live Players Synced', `${remoteCustomers.length} player passes updated & saved for offline use.`);
    }
  } catch (err) {
    if (!silent) showToast('error', 'Cache Sync Failed', err.message || 'Could not download players.');
  } finally {
    state.offlineSyncing = false;
    render();
  }
};

window.syncOfflineQueue = async (silent = false) => {
  if (!db || !state.staffProfile || state.offlineSyncing) return;
  if (!navigator.onLine || state.isOffline) {
    if (!silent) showToast('error', 'Still Offline', 'Waiting for internet connection to sync.');
    return;
  }

  state.offlineSyncing = true;
  render();
  let syncedCount = 0;
  let failedCount = 0;
  const tempIdMap = {};

  try {
    const queue = await getOfflineQueue();
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      try {
        if (item.type === 'REGISTER_OFFLINE') {
          const existingCandidates = await findCustomersByIdOrMobile(item.mobile);
          const exactSameChild = existingCandidates.find(
            c => c.joined === item.createdAt && c.nameLower === String(item.name || '').trim().toLowerCase()
          );
          let resolvedId = '';
          if (exactSameChild) {
            resolvedId = exactSameChild.id;
            await saveCustomersToOfflineDirectory([exactSameChild], false);
          } else {
            let referrerId = null;
            const rawRef = normalizeMemberOrMobile(item.referrerRaw || '');
            const mappedRef = tempIdMap[rawRef] || rawRef;
            if (mappedRef) {
              if (mappedRef.startsWith('PDVR-')) {
                const refCodeSnap = await trackedGetDoc(doc(db, 'referralCodes', mappedRef));
                if (refCodeSnap.exists()) referrerId = mappedRef;
              } else {
                const refCust = await findCustomerByIdOrMobile(mappedRef);
                if (refCust) referrerId = refCust.id;
              }
            }
            const sharedOwnerUid = existingCandidates.find(c => c.ownerUid)?.ownerUid || '';
            const res = await createCustomerAuthAndRecord({
              name: item.name,
              mobile: item.mobile,
              pin: item.pin,
              photo: item.photo,
              referrerId,
              isSelfRegister: false,
              nowIso: item.createdAt || new Date().toISOString(),
              dayKey: item.dayKey || getDayKey(),
              existingOwnerUid: sharedOwnerUid,
              skipUidMap: Boolean(sharedOwnerUid)
            });
            resolvedId = res.createdId;
          }

          tempIdMap[item.tempId] = resolvedId;
          await deleteOfflineDirectoryCustomer(item.tempId);
          for (let j = i + 1; j < queue.length; j++) {
            if (queue[j].customerId === item.tempId) {
              queue[j].customerId = resolvedId;
              await addOfflineQueueItem(queue[j]);
            }
          }
          await removeOfflineQueueItem(item.queueId);
          syncedCount++;
        } else if (item.type === 'PAID_PLAY') {
          const targetId = tempIdMap[item.customerId] || item.customerId;
          if (!targetId || targetId.startsWith('OFFLINE-')) {
            throw new Error('Offline registration must sync first.');
          }
          const staff = { staffId: item.staffId, displayName: item.staffName };
          const res = await executePaidPlayTransaction(
            targetId,
            staff,
            item.createdAt || new Date().toISOString(),
            item.dayKey || getDayKey(),
            item.txnId
          );
          if (res.updatedCustomerSnapshot) {
            state.staffLookupCache[res.updatedCustomerSnapshot.id] = res.updatedCustomerSnapshot;
          }
          await removeOfflineQueueItem(item.queueId);
          syncedCount++;
        } else if (item.type === 'FREE_REDEEMED') {
          const targetId = tempIdMap[item.customerId] || item.customerId;
          const staff = { staffId: item.staffId, displayName: item.staffName };
          const res = await executeRedeemFreeTransaction(
            targetId,
            staff,
            item.createdAt || new Date().toISOString(),
            item.dayKey || getDayKey(),
            item.txnId
          );
          if (res.updatedCustomerSnapshot) {
            state.staffLookupCache[res.updatedCustomerSnapshot.id] = res.updatedCustomerSnapshot;
          }
          await removeOfflineQueueItem(item.queueId);
          syncedCount++;
        }
      } catch (itemErr) {
        if (isNetworkOrOfflineError(itemErr)) {
          state.isOffline = true;
          break;
        }
        failedCount++;
      }
    }

    if (syncedCount > 0) {
      await setOfflineMeta('lastOfflineSyncAt', new Date().toISOString());
      state.staffLookupCache = {};
      state.shiftLoaded = false;
      state.adminOverviewLoaded = false;
      state.adminTxnsLoaded = false;
    }
    await refreshOfflineMetaState();

    if (syncedCount > 0 && failedCount === 0) {
      showToast('success', 'Offline Queue Synced', `${syncedCount} offline action(s) saved to Firebase.`);
    } else if (syncedCount > 0 || failedCount > 0) {
      showToast('info', 'Sync Finished', `${syncedCount} synced, ${failedCount} failed (check Shift queue).`);
    } else if (!silent) {
      showToast('info', 'Nothing Pending', 'All offline actions are already synced.');
    }
  } finally {
    state.offlineSyncing = false;
    render();
    if (syncedCount > 0 && navigator.onLine && !state.isOffline && state.staffProfile) {
      window.syncBoothDirectory?.(true);
    }
  }
};

window.cancelOfflineQueueItem = async (queueId) => {
  const queue = await getOfflineQueue();
  const target = queue.find(q => q.queueId === queueId);
  if (!target) return;
  if (target.type === 'REGISTER_OFFLINE') {
    const hasDependentStamps = queue.some(q => q.queueId !== queueId && q.customerId === target.tempId);
    if (hasDependentStamps) {
      return showToast('error', 'Remove Stamps First', 'Remove pending stamps for this offline player before deleting their registration.');
    }
    await deleteOfflineDirectoryCustomer(target.tempId);
    if (state.scannedCustomer?.id === target.tempId) {
      state.scannedCustomer = null;
      state.verifiedToken = null;
    }
  }
  await removeOfflineQueueItem(queueId);
  await refreshOfflineMetaState();
  if (state.scannedCustomer && state.staffLookupCache[state.scannedCustomer.id]) {
    state.scannedCustomer = computeOfflineMemberPreview(state.staffLookupCache[state.scannedCustomer.id]);
  }
  showToast('info', 'Offline Item Removed', 'Pending offline action removed from queue.');
  render();
};

window.promptUndoTransaction = (txnId) => {
  openModal(`
    <form onsubmit="confirmUndoTransaction(event, '${escapeHtml(txnId)}')" class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-black text-slate-900">Undo Transaction</h3>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <p class="text-xs text-slate-600 leading-relaxed">
        This will safely reverse the stamp or free play change on the customer's card and log a VOID audit entry.
      </p>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Reason for Undo *</label>
        <input id="undo-reason-input" type="text" required placeholder="e.g. Accidental double tap"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <button type="button" onclick="closeModal()" class="py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm">Cancel</button>
        <button type="submit" class="py-3 rounded-2xl bg-rose-600 text-white font-extrabold text-sm">Confirm Undo</button>
      </div>
    </form>
  `);
};

window.confirmUndoTransaction = async (e, txnId) => {
  e.preventDefault();
  const reason = document.getElementById('undo-reason-input').value.trim();
  closeModal();
  if (!reason || !state.staffProfile || state.busy) return;

  state.busy = true;
  render();
  const staff = state.staffProfile;
  const nowIso = new Date().toISOString();
  const voidTxnId = 'TXN-VOID-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

  try {
    await runTransaction(db, async (tx) => {
      const txnRef = doc(db, 'transactions', txnId);
      const txnSnap = await tx.get(txnRef);
      if (!txnSnap.exists()) throw new Error('Transaction not found.');
      const txn = txnSnap.data();
      if (txn.undone) throw new Error('Transaction was already undone.');
      if (txn.type !== 'PAID_PLAY' && txn.type !== 'FREE_REDEEMED') {
        throw new Error('Only Paid Play or Free Redeemed transactions can be undone here.');
      }

      const custRef = doc(db, 'customers', txn.customerId);
      const custSnap = await tx.get(custRef);
      if (!custSnap.exists()) throw new Error('Customer not found.');
      const cust = custSnap.data();

      let referrerRef = null;
      let referrer = null;
      if (txn.qualifiedReferrerId) {
        referrerRef = doc(db, 'customers', txn.qualifiedReferrerId);
        const rSnap = await tx.get(referrerRef);
        if (rSnap.exists()) referrer = rSnap.data();
      }

      let nextCounters = { stamps: cust.stamps || 0, bankedFreePlays: cust.bankedFreePlays || 0, freeReady: Boolean(cust.freeReady) };
      let nextPaidPlays = cust.paidPlays || 0;
      let nextFreeRedeemed = cust.freeRedeemed || 0;
      let releasedBackToHoldCount = 0;
      let updatedOwnReferralsList = cust.referralsList || [];
      let updatedOwnQualifiedRefs = cust.qualifiedReferrals || 0;
      const releasedReversalVoids = [];

      if (txn.type === 'PAID_PLAY') {
        const releasedForThisTxn = (cust.recentHistory || []).filter(
          h => h.type === 'REFERRAL_BONUS' && String(h.note || '').includes(`| by ${txn.id}`)
        );
        releasedBackToHoldCount = releasedForThisTxn.length;
        nextCounters = applyStampsToAccount(cust.stamps || 0, cust.bankedFreePlays || 0, -(1 + releasedBackToHoldCount));
        nextPaidPlays = Math.max(0, nextPaidPlays - 1);

        if (releasedBackToHoldCount > 0) {
          const releasedIds = new Set();
          releasedForThisTxn.forEach(h => {
            const m = String(h.note || '').match(/\((PDVR-\d+|OFFLINE-[A-Z0-9]+)\)/);
            if (m) releasedIds.add(m[1]);
            releasedReversalVoids.push({
              id: voidTxnId + '-REL-' + releasedReversalVoids.length,
              type: 'VOID',
              delta: 'Referral Bonus Reversed',
              stampsAfter: nextCounters.stamps,
              staffId: staff.staffId,
              staffName: staff.displayName,
              time: nowIso,
              note: reason
            });
          });
          updatedOwnReferralsList = (cust.referralsList || []).map(item =>
            releasedIds.has(item.refereeId) ? { ...item, status: 'ON_HOLD' } : item
          );
          updatedOwnQualifiedRefs = Math.max(0, updatedOwnQualifiedRefs - releasedBackToHoldCount);
        }
      } else if (txn.type === 'FREE_REDEEMED') {
        const restoredBanked = (cust.bankedFreePlays || 0) + 1;
        nextCounters = { stamps: cust.stamps || 0, bankedFreePlays: restoredBanked, freeReady: restoredBanked > 0 };
        nextFreeRedeemed = Math.max(0, nextFreeRedeemed - 1);
      }

      const voidHist = {
        id: voidTxnId,
        type: 'VOID',
        delta: `Undid ${txn.type}`,
        stampsAfter: nextCounters.stamps,
        staffId: staff.staffId,
        staffName: staff.displayName,
        time: nowIso,
        note: reason
      };

      tx.update(custRef, {
        stamps: nextCounters.stamps,
        bankedFreePlays: nextCounters.bankedFreePlays,
        freeReady: nextCounters.freeReady,
        paidPlays: nextPaidPlays,
        freeRedeemed: nextFreeRedeemed,
        qualifiedReferrals: updatedOwnQualifiedRefs,
        referralsList: updatedOwnReferralsList,
        referredByRewarded: txn.qualifiedReferrerId ? false : cust.referredByRewarded,
        cycleRefCount: txn.type === 'PAID_PLAY' && txn.prevCycleRefCount !== undefined ? txn.prevCycleRefCount : (cust.cycleRefCount || 0),
        cycleRefClaimed: txn.type === 'PAID_PLAY' && txn.prevCycleRefClaimed !== undefined ? txn.prevCycleRefClaimed : Boolean(cust.cycleRefClaimed),
        recentHistory: [...releasedReversalVoids, voidHist, ...(cust.recentHistory || [])].slice(0, 40),
        updatedAt: nowIso
      });

      // If this paid play had qualified a referral, reverse its cycle count / referral stamp cleanly
      const reversedBonusStamp = Boolean(referrer && referrerRef && txn.qualifiedBonusGranted);
      if (referrer && referrerRef) {
        const wasCounted = txn.qualifiedCountedInCycle !== false && Boolean(txn.qualifiedBonusGranted || txn.qualifiedCountedInCycle);
        const refRev = reversedBonusStamp
          ? applyStampsToAccount(referrer.stamps || 0, referrer.bankedFreePlays || 0, -1)
          : {
            stamps: referrer.stamps || 0,
            bankedFreePlays: referrer.bankedFreePlays || 0,
            freeReady: Boolean(referrer.freeReady)
          };
        const revList = (referrer.referralsList || []).filter(item => item.refereeId !== cust.id);
        const revHistAfter = reversedBonusStamp
          ? [{
            id: voidTxnId + '-REF',
            type: 'VOID',
            delta: 'Referral Bonus Reversed',
            stampsAfter: refRev.stamps,
            staffId: staff.staffId,
            staffName: staff.displayName,
            time: nowIso,
            note: reason
          }, ...(referrer.recentHistory || [])].slice(0, 40)
          : (referrer.recentHistory || []);
        const rolledBackCompletedCard = reversedBonusStamp && refRev.bankedFreePlays < (referrer.bankedFreePlays || 0);
        const revCycleCount = rolledBackCompletedCard
          ? Math.min(2, getCurrentCardStampTypes({
            ...referrer,
            stamps: refRev.stamps,
            bankedFreePlays: refRev.bankedFreePlays,
            recentHistory: revHistAfter
          }).filter(t => t === 'ref').length)
          : wasCounted
            ? Math.max(0, Number(referrer.cycleRefCount || 0) - 1)
            : Number(referrer.cycleRefCount || 0);
        const revCycleClaimed = revCycleCount >= 3;

        tx.update(referrerRef, {
          stamps: refRev.stamps,
          bankedFreePlays: refRev.bankedFreePlays,
          freeReady: refRev.freeReady,
          qualifiedReferrals: Math.max(0, (referrer.qualifiedReferrals || 0) - (wasCounted ? 1 : 0)),
          cycleRefCount: revCycleCount,
          cycleRefClaimed: revCycleClaimed,
          referralsList: revList,
          recentHistory: revHistAfter,
          updatedAt: nowIso
        });
        tx.set(doc(db, 'customers', referrer.id, 'pendingReferrals', cust.id), {
          refereeId: cust.id,
          refereeName: cust.name,
          status: 'PENDING',
          joinedAt: cust.joined || nowIso
        });
      }

      tx.update(txnRef, {
        undone: true,
        undoneBy: staff.staffId,
        undoReason: reason,
        undoneAt: nowIso
      });

      tx.set(doc(db, 'transactions', voidTxnId), {
        id: voidTxnId,
        customerId: cust.id,
        customerName: cust.name,
        type: 'VOID',
        delta: `Undid ${txn.id}`,
        stampChange: nextCounters.stamps - (cust.stamps || 0),
        bankedChange: nextCounters.bankedFreePlays - (cust.bankedFreePlays || 0),
        staffId: staff.staffId,
        staffName: staff.displayName,
        time: nowIso,
        dayKey: getDayKey(),
        undone: false,
        undoneBy: null,
        undoReason: null,
        qualifiedReferrerId: null,
        note: reason
      });

      const txnDay = txn.dayKey || getDayKey();
      if (txn.type === 'PAID_PLAY') {
        const totalRefUndo = (reversedBonusStamp ? 1 : 0) + releasedBackToHoldCount;
        tx.set(doc(db, 'stats', 'summary'), {
          totalMembers: increment(0),
          totalPaidPlays: increment(-1),
          totalFreeRedeemed: increment(0),
          totalReferralBonuses: increment(-totalRefUndo),
          updatedAt: nowIso
        }, { merge: true });
        tx.set(doc(db, 'stats_daily', txnDay), {
          dayKey: txnDay,
          newSignups: increment(0),
          paidPlays: increment(-1),
          freeRedeemed: increment(0),
          referralBonuses: increment(-totalRefUndo),
          updatedAt: nowIso
        }, { merge: true });
      } else if (txn.type === 'FREE_REDEEMED') {
        tx.set(doc(db, 'stats', 'summary'), {
          totalMembers: increment(0),
          totalPaidPlays: increment(0),
          totalFreeRedeemed: increment(-1),
          totalReferralBonuses: increment(0),
          updatedAt: nowIso
        }, { merge: true });
        tx.set(doc(db, 'stats_daily', txnDay), {
          dayKey: txnDay,
          newSignups: increment(0),
          paidPlays: increment(0),
          freeRedeemed: increment(-1),
          referralBonuses: increment(0),
          updatedAt: nowIso
        }, { merge: true });
      }
    });

    // Update local caches
    state.shiftTxns = state.shiftTxns.map(t => t.id === txnId ? { ...t, undone: true, undoReason: reason } : t);
    state.adminTxns = state.adminTxns.map(t => t.id === txnId ? { ...t, undone: true, undoReason: reason } : t);
    if (state.scannedCustomer) {
      const fresh = await findCustomerByIdOrMobile(state.scannedCustomer.id);
      if (fresh) state.scannedCustomer = fresh;
    }
    state.adminOverviewLoaded = false;
    showToast('success', 'Transaction Undone', 'Card balance and reports updated.');
  } catch (err) {
    showToast('error', 'Undo Failed', err.message || 'Could not reverse transaction.');
  } finally {
    state.busy = false;
    render();
  }
};

async function loadStaffShiftTxns(force = false) {
  if (!db || !state.staffProfile || (state.shiftLoaded && !force)) return;
  try {
    const snaps = await trackedGetDocs(query(collection(db, 'transactions'), orderBy('time', 'desc'), limit(50)));
    const myId = state.staffProfile.staffId;
    state.shiftTxns = snaps.docs.map(d => d.data()).filter(t => t.staffId === myId);
    state.shiftLoaded = true;
    render();
  } catch { }
}

// =========================================================================
// 12. ADMIN DATA LOADERS & ACTIONS (Minimized Reads + Export/Import)
// =========================================================================
async function loadAdminOverview(force = false) {
  if (!db || (state.adminOverviewLoaded && !force)) return;
  try {
    const summarySnap = await trackedGetDoc(doc(db, 'stats', 'summary'));
    state.adminSummary = summarySnap.exists()
      ? summarySnap.data()
      : { totalMembers: 0, totalPaidPlays: 0, totalFreeRedeemed: 0, totalReferralBonuses: 0 };

    // Cache past 6 immutable days locally so Admin refreshes only read TODAY (1 read instead of 7)
    let pastCache = {};
    try { pastCache = JSON.parse(localStorage.getItem('pdvr_daily_cache_v1') || '{}'); } catch { }
    const todayKey = getDayKey();

    const dailyPromises = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(Date.now() - i * 86400000);
      const dk = getDayKey(dt);
      const label = dt.toLocaleDateString(undefined, { weekday: 'short' });
      if (dk !== todayKey && pastCache[dk]) {
        dailyPromises.push(Promise.resolve({ dayKey: dk, label, ...pastCache[dk] }));
      } else {
        dailyPromises.push(trackedGetDoc(doc(db, 'stats_daily', dk)).then(s => {
          const dData = s.exists()
            ? s.data()
            : { newSignups: 0, paidPlays: 0, freeRedeemed: 0, referralBonuses: 0 };
          if (dk !== todayKey) {
            pastCache[dk] = dData;
            try { localStorage.setItem('pdvr_daily_cache_v1', JSON.stringify(pastCache)); } catch { }
          }
          return { dayKey: dk, label, ...dData };
        }));
      }
    }
    state.adminDaily = await Promise.all(dailyPromises);

    // Cache Top 10 Leaderboard for 3 minutes to cut repeated reads
    const nowMs = Date.now();
    if (force || !state.adminLeaderboardAt || (nowMs - state.adminLeaderboardAt > 180000)) {
      const lbSnap = await trackedGetDocs(query(collection(db, 'customers'), orderBy('qualifiedReferrals', 'desc'), limit(10)));
      state.adminLeaderboard = lbSnap.docs.map(d => d.data()).filter(c => (c.qualifiedReferrals || 0) > 0);
      state.adminLeaderboardAt = nowMs;
    }

    state.adminOverviewLoaded = true;
    render();
  } catch (err) {
    showToast('error', 'Load Error', err.message);
  }
}

window.loadAdminMembers = async (reset = false) => {
  if (!db) return;
  if (!reset && state.adminMembersLoaded && !state.adminMembersCursor) return;
  if (reset) state.adminAllMembersCache = null;
  try {
    const constraints = [orderBy('joined', 'desc'), limit(25)];
    if (!reset && state.adminMembersCursor) {
      constraints.push(startAfter(state.adminMembersCursor));
    }
    const snaps = await trackedGetDocs(query(collection(db, 'customers'), ...constraints));
    const rows = snaps.docs.map(d => d.data());
    state.adminMembers = reset ? rows : [...state.adminMembers, ...rows];
    state.adminMembersCursor = snaps.docs.length === 25 ? snaps.docs[snaps.docs.length - 1] : null;
    state.adminMembersMode = 'LIST';
    state.adminMembersLoaded = true;
    render();
  } catch (err) {
    showToast('error', 'Members Error', err.message);
  }
};

window.searchAdminMembers = async (e) => {
  if (e) e.preventDefault();
  const raw = document.getElementById('admin-member-search')?.value.trim() || '';
  state.adminMembersSearch = raw;
  if (!raw) return window.loadAdminMembers(true);

  try {
    if (!Array.isArray(state.adminAllMembersCache)) {
      const snaps = await trackedGetDocs(query(collection(db, 'customers'), orderBy('joined', 'desc'), limit(500)));
      state.adminAllMembersCache = snaps.docs.map(d => d.data());
    }
    const qLower = raw.toLowerCase();
    const qDigits = raw.replace(/\D/g, '');
    let matches = state.adminAllMembersCache.filter(c => {
      const nameStr = (c.nameLower || String(c.name || '').toLowerCase());
      const idStr = String(c.id || '').toLowerCase();
      const mobStr = String(c.mobile || '');
      if (nameStr.includes(qLower)) return true;
      if (idStr.includes(qLower)) return true;
      if (qDigits && (mobStr.includes(qDigits) || idStr.includes(qDigits))) return true;
      return false;
    });
    if (matches.length === 0) {
      const direct = await findCustomerByIdOrMobile(raw);
      if (direct) matches = [direct];
    }
    state.adminMembers = matches;
    state.adminMembersMode = 'SEARCH';
    state.adminMembersCursor = null;
    render();
  } catch (err) {
    showToast('error', 'Search Error', err.message);
  }
};

window.loadAdminStaff = async (force = false) => {
  if (!db || (state.adminStaffLoaded && !force)) return;
  try {
    const snaps = await trackedGetDocs(collection(db, 'staffUsers'));
    state.adminStaffList = snaps.docs.map(d => d.data());
    state.adminStaffLoaded = true;
    render();
  } catch (err) {
    showToast('error', 'Staff Load Error', err.message);
  }
};

window.loadAdminTxns = async (reset = false) => {
  if (!db) return;
  try {
    const constraints = [orderBy('time', 'desc'), limit(25)];
    if (!reset && state.adminTxnsCursor) constraints.push(startAfter(state.adminTxnsCursor));
    const snaps = await trackedGetDocs(query(collection(db, 'transactions'), ...constraints));
    const rows = snaps.docs.map(d => d.data());
    state.adminTxns = reset ? rows : [...state.adminTxns, ...rows];
    state.adminTxnsCursor = snaps.docs.length === 25 ? snaps.docs[snaps.docs.length - 1] : null;
    state.adminTxnsLoaded = true;
    render();
  } catch (err) {
    showToast('error', 'Transactions Error', err.message);
  }
};

window.createStaffAccount = async (e) => {
  e.preventDefault();
  if (!secondaryAuth || !db || state.busy) return;
  const staffId = document.getElementById('new-staff-id').value.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const displayName = document.getElementById('new-staff-name').value.trim();
  const password = document.getElementById('new-staff-pw').value;

  if (staffId.length < 2) return showToast('error', 'Invalid Staff ID', 'Use at least 2 letters/numbers.');
  if (!displayName) return showToast('error', 'Name Required', 'Enter staff display name.');
  if (password.length < 4) return showToast('error', 'PIN Too Short', 'Minimum 4 digits/characters required.');

  state.busy = true;
  render();
  try {
    const email = toInternalEmail(staffId, 'staff');
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email, toInternalPin(password));
    const nowIso = new Date().toISOString();
    await setDoc(doc(db, 'staffUsers', cred.user.uid), {
      uid: cred.user.uid,
      staffId,
      displayName,
      passPin: String(password).slice(0, 32),
      role: 'staff',
      active: true,
      createdAt: nowIso
    });
    await signOut(secondaryAuth);
    showToast('success', 'Staff Created', `${displayName} (${staffId}) can now sign in at Staff Booth.`);
    await window.loadAdminStaff(true);
  } catch (err) {
    showToast('error', 'Create Staff Failed', err.message || 'Could not create staff login.');
  } finally {
    state.busy = false;
    render();
  }
};

window.toggleStaffActive = async (uid, currentActive) => {
  try {
    await updateDoc(doc(db, 'staffUsers', uid), {
      active: !currentActive,
      updatedAt: new Date().toISOString()
    });
    showToast('info', 'Staff Updated', `Account ${!currentActive ? 'enabled' : 'disabled'}.`);
    await window.loadAdminStaff(true);
  } catch (err) {
    showToast('error', 'Update Failed', err.message);
  }
};

window.deleteStaffRecord = (uid, staffId) => {
  showConfirmModal({
    title: 'Remove Staff Access?',
    message: `Remove ${staffId} from active staff? They will immediately lose access to the Staff Booth.`,
    confirmLabel: 'Remove Staff',
    danger: true,
    onConfirm: async () => {
      await deleteDoc(doc(db, 'staffUsers', uid));
      showToast('success', 'Staff Removed', `${staffId} has been removed.`);
      await window.loadAdminStaff(true);
    }
  });
};

window.openEditCustomerModal = (memberId) => {
  const cust = state.adminMembers.find(c => c.id === memberId) || state.adminLeaderboard.find(c => c.id === memberId);
  if (!cust) return;
  openModal(`
    <form onsubmit="saveEditedCustomer(event, '${escapeHtml(cust.id)}')" class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-black text-slate-900">Edit ${escapeHtml(cust.id)}</h3>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
        <input id="edit-cust-name" type="text" required value="${escapeHtml(cust.name)}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Mobile Number</label>
        <input id="edit-cust-mobile" type="tel" required value="${escapeHtml(cust.mobile)}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Saved Pass PIN (Recovery)</label>
        <input id="edit-cust-pin" type="text" maxlength="20" value="${escapeHtml(cust.passPin || '')}" placeholder="Pass PIN" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Stamps (0-8)</label>
          <input id="edit-cust-stamps" type="number" min="0" max="8" required value="${Number(cust.stamps || 0)}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Free Plays Ready</label>
          <input id="edit-cust-banked" type="number" min="0" required value="${Number(cust.bankedFreePlays || 0)}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
        </div>
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Update Photo (Optional)</label>
        <input id="edit-cust-photo" type="file" accept="image/*" class="w-full text-xs text-slate-600" />
      </div>
      <div class="grid grid-cols-2 gap-2.5 pt-1">
        <button type="button" onclick="closeModal()" class="py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm">Cancel</button>
        <button type="submit" class="py-3 rounded-2xl vr-gradient text-white font-extrabold text-sm">Save Changes</button>
      </div>
    </form>
  `);
};

window.saveEditedCustomer = async (e, memberId) => {
  e.preventDefault();
  const name = document.getElementById('edit-cust-name').value.trim();
  const mobile = document.getElementById('edit-cust-mobile').value.replace(/\D/g, '');
  const passPinVal = (document.getElementById('edit-cust-pin')?.value || '').trim().slice(0, 32);
  const stamps = Math.max(0, Math.min(8, parseInt(document.getElementById('edit-cust-stamps').value, 10) || 0));
  const bankedFreePlays = Math.max(0, parseInt(document.getElementById('edit-cust-banked').value, 10) || 0);
  const photoFile = document.getElementById('edit-cust-photo').files?.[0];
  if (!name || mobile.length < 10) return showToast('error', 'Invalid Input', 'Enter valid name & 10-digit mobile.');

  let newPhoto = null;
  if (photoFile) newPhoto = await compressPhotoFile(photoFile);
  closeModal();

  try {
    const custRef = doc(db, 'customers', memberId);
    const snap = await getDoc(custRef);
    if (!snap.exists()) return;
    const prev = snap.data();
    const nowIso = new Date().toISOString();
    const admin = state.staffProfile;

    const hist = {
      id: 'ADJ-' + Date.now(),
      type: 'ADMIN_ADJUST',
      delta: `Stamps: ${stamps}/9, Free: ${bankedFreePlays}`,
      stampsAfter: stamps,
      staffId: admin.staffId,
      staffName: admin.displayName,
      time: nowIso,
      note: 'Admin profile/stamp update'
    };

    const startedNewCycle = bankedFreePlays > (prev.bankedFreePlays || 0) || (stamps === 0 && (prev.stamps || 0) > 0);
    await updateDoc(custRef, {
      name,
      nameLower: name.toLowerCase(),
      mobile,
      passPin: passPinVal || prev.passPin || null,
      photo: newPhoto || prev.photo,
      stamps,
      bankedFreePlays,
      freeReady: bankedFreePlays > 0,
      ...(startedNewCycle ? { cycleRefCount: 0, cycleRefClaimed: false } : {}),
      recentHistory: [hist, ...(prev.recentHistory || [])].slice(0, 40),
      updatedAt: nowIso
    });
    state.adminAllMembersCache = null;
    showToast('success', 'Customer Updated', `${name} (${memberId}) saved.`);
    await window.loadAdminMembers(true);
  } catch (err) {
    showToast('error', 'Save Failed', err.message);
  }
};

async function batchDeleteRefs(refs) {
  for (let i = 0; i < refs.length; i += 400) {
    const chunk = refs.slice(i, i + 400);
    const batch = writeBatch(db);
    chunk.forEach(ref => batch.delete(ref));
    await batch.commit();
    trackFirebaseOps(0, chunk.length);
  }
}

window.confirmDeleteCustomer = (memberId, memberName) => {
  showConfirmModal({
    title: `Delete ${memberName}?`,
    message: `Permanently delete ${memberName} (${memberId}), all their stamps, and all their Activity transactions? This cannot be undone.`,
    confirmLabel: 'Delete Permanently',
    danger: true,
    onConfirm: async () => {
      try {
        const custSnap = await trackedGetDoc(doc(db, 'customers', memberId));
        const custData = custSnap.exists() ? custSnap.data() : null;

        const [txnSnaps, pendSnaps] = await Promise.all([
          trackedGetDocs(query(collection(db, 'transactions'), where('customerId', '==', memberId))),
          trackedGetDocs(collection(db, 'customers', memberId, 'pendingReferrals')).catch(() => ({ docs: [] }))
        ]);

        let paidSub = 0;
        let freeSub = 0;
        let refBonusSub = 0;
        const refsToDelete = [];

        txnSnaps.docs.forEach(d => {
          refsToDelete.push(d.ref);
          const t = d.data();
          if (!t.undone) {
            if (t.type === 'PAID_PLAY') paidSub += 1;
            else if (t.type === 'FREE_REDEEMED') freeSub += 1;
            else if (t.type === 'REFERRAL_BONUS') refBonusSub += 1;
          }
        });
        pendSnaps.docs.forEach(d => refsToDelete.push(d.ref));
        refsToDelete.push(doc(db, 'customers', memberId));
        refsToDelete.push(doc(db, 'referralCodes', memberId));
        if (custData?.ownerUid) {
          refsToDelete.push(doc(db, 'customerUidMap', custData.ownerUid));
        }

        await batchDeleteRefs(refsToDelete);

        const sumSnap = await trackedGetDoc(doc(db, 'stats', 'summary'));
        if (sumSnap.exists()) {
          const s = sumSnap.data();
          await trackedSetDoc(doc(db, 'stats', 'summary'), {
            totalMembers: Math.max(0, (s.totalMembers || 0) - 1),
            totalPaidPlays: Math.max(0, (s.totalPaidPlays || 0) - paidSub),
            totalFreeRedeemed: Math.max(0, (s.totalFreeRedeemed || 0) - freeSub),
            totalReferralBonuses: Math.max(0, (s.totalReferralBonuses || 0) - refBonusSub),
            updatedAt: new Date().toISOString()
          });
        }

        state.adminTxns = state.adminTxns.filter(t => t.customerId !== memberId);
        delete state.expandedActivityCards[memberId];
        state.adminAllMembersCache = null;
        if (state.scannedCustomer?.id === memberId) {
          state.scannedCustomer = null;
          state.verifiedToken = null;
          state.rejected = false;
        }
        delete state.staffLookupCache[memberId];
        if (custData?.mobile) delete state.staffLookupCache[custData.mobile];
        state.adminLeaderboard = [];
        state.adminOverviewLoaded = false;
        state.adminTxnsLoaded = false;

        showToast('success', 'Member Deleted', `${memberName} and all their activity records removed.`);
        await window.loadAdminMembers(true);
      } catch (err) {
        showToast('error', 'Delete Failed', err.message || 'Could not delete member.');
      }
    }
  });
};

window.promptClearAllData = () => {
  openModal(`
    <form onsubmit="executeClearAllData(event)" class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-black text-rose-700">Clear All Business Data?</h3>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <div class="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 text-xs text-rose-900 leading-relaxed">
        A full <strong>JSON backup will download automatically first</strong>, then this will permanently delete <strong>ALL members, stamps, free plays, referrals, and transaction activity</strong> from Cloud &amp; Cache, and reset Member IDs back to <strong>PDVR-1001</strong>. Your Admin &amp; Staff logins will stay active.
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Type <span class="font-mono text-rose-700">DELETE ALL</span> to confirm</label>
        <input id="clear-all-confirm-input" type="text" required placeholder="Type DELETE ALL"
          class="w-full bg-slate-50 border border-rose-300 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold focus:outline-none focus:border-rose-500" />
      </div>
      <div class="grid grid-cols-2 gap-2.5 pt-1">
        <button type="button" onclick="closeModal()" class="py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm">Cancel</button>
        <button type="submit" class="py-3 rounded-2xl bg-rose-600 text-white font-extrabold text-sm">Clear Everything</button>
      </div>
    </form>
  `);
};

window.executeClearAllData = async (e) => {
  e.preventDefault();
  const typed = document.getElementById('clear-all-confirm-input')?.value.trim();
  if (typed !== 'DELETE ALL') {
    return showToast('error', 'Confirmation Mismatch', 'Type DELETE ALL exactly to proceed.');
  }
  closeModal();
  if (!db || state.busy) return;
  state.busy = true;
  render();

  try {
    const [custSnaps, txnSnaps, dailySnaps] = await Promise.all([
      trackedGetDocs(collection(db, 'customers')),
      trackedGetDocs(collection(db, 'transactions')),
      trackedGetDocs(collection(db, 'stats_daily'))
    ]);

    // 1. Automatically download full JSON DB backup BEFORE wiping Cloud & Cache
    const backupPayload = {
      exportedAt: new Date().toISOString(),
      reason: 'pre-clear-backup',
      customers: custSnaps.docs.map(d => d.data()),
      transactions: txnSnaps.docs.map(d => d.data()),
      dailyStats: dailySnaps.docs.map(d => d.data())
    };
    downloadFile(
      `pdvr-backup-${getDayKey()}-pre-clear.json`,
      JSON.stringify(backupPayload, null, 2),
      'application/json'
    );
    await new Promise(r => setTimeout(r, 250));

    // 2. Wipe Cloud Firestore data
    const refsToDelete = [];
    for (const d of custSnaps.docs) {
      const c = d.data();
      refsToDelete.push(d.ref);
      refsToDelete.push(doc(db, 'referralCodes', d.id));
      if (c.ownerUid) refsToDelete.push(doc(db, 'customerUidMap', c.ownerUid));
      try {
        const pendSnaps = await trackedGetDocs(collection(db, 'customers', d.id, 'pendingReferrals'));
        pendSnaps.docs.forEach(p => refsToDelete.push(p.ref));
      } catch { }
    }
    txnSnaps.docs.forEach(d => refsToDelete.push(d.ref));
    dailySnaps.docs.forEach(d => refsToDelete.push(d.ref));

    await batchDeleteRefs(refsToDelete);

    const nowIso = new Date().toISOString();
    await trackedSetDoc(doc(db, 'stats', 'summary'), {
      totalMembers: 0,
      totalPaidPlays: 0,
      totalFreeRedeemed: 0,
      totalReferralBonuses: 0,
      updatedAt: nowIso
    });
    await trackedSetDoc(doc(db, 'counters', 'main'), { nextMemberNumber: 1001 });

    // 3. Wipe local IndexedDB cache, offline queue, and cached browser storage
    await Promise.all([
      saveCustomersToOfflineDirectory([], true),
      clearOfflineQueue(),
      setOfflineMeta('cached_customer_pass', null),
      setOfflineMeta('lastOfflineSyncAt', null)
    ]);
    try {
      localStorage.removeItem('pdvr_daily_cache_v1');
      localStorage.removeItem('pdvr_last_member_id');
      localStorage.removeItem(MENU_STORAGE_KEY);
    } catch { }
    await refreshOfflineMetaState();

    state.adminMembers = [];
    state.adminAllMembersCache = null;
    state.adminMembersCursor = null;
    state.adminMembersSearch = '';
    state.adminMembersMode = 'LIST';
    state.adminTxns = [];
    state.adminTxnsCursor = null;
    state.expandedActivityCards = {};
    state.adminSummary = { totalMembers: 0, totalPaidPlays: 0, totalFreeRedeemed: 0, totalReferralBonuses: 0 };
    state.adminDaily = [];
    state.adminLeaderboard = [];
    state.staffLookupCache = {};
    state.shiftTxns = [];
    state.scannedCustomer = null;
    state.verifiedToken = null;
    state.rejected = false;
    state.staffLastAutoSyncMs = 0;
    state.adminOverviewLoaded = false;
    state.adminMembersLoaded = false;
    state.adminTxnsLoaded = false;
    state.shiftLoaded = false;

    showToast('success', 'Backup Saved & Data Cleared', 'JSON backup downloaded; cloud database and local caches wiped clean.');
  } catch (err) {
    showToast('error', 'Clear Failed', err.message || 'Could not clear all data.');
  } finally {
    state.busy = false;
    render();
  }
};

window.viewCustomerDetailAdmin = async (memberId) => {
  const snap = await trackedGetDoc(doc(db, 'customers', memberId));
  if (!snap.exists()) return;
  const c = snap.data();
  let pendingRows = [];
  try {
    const pSnap = await trackedGetDocs(collection(db, 'customers', memberId, 'pendingReferrals'));
    pendingRows = pSnap.docs.map(d => d.data());
  } catch { }
  const qualRefs = c.referralsList || [];
  const qualIds = new Set(qualRefs.map(r => r.refereeId));
  const refs = [...pendingRows.filter(p => !qualIds.has(p.refereeId)), ...qualRefs];
  const hist = c.recentHistory || [];
  openModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <img src="${c.photo}" class="w-12 h-12 rounded-2xl object-cover border border-slate-200" />
          <div>
            <h3 class="text-base font-black text-slate-900">${escapeHtml(c.name)}</h3>
            <p class="text-xs font-mono text-indigo-600">${escapeHtml(c.id)} • ${escapeHtml(c.mobile)}</p>
            <p class="text-[11px] font-mono font-bold text-amber-700 mt-0.5">Pass PIN: ${escapeHtml(c.passPin || 'Not saved')}</p>
            ${c.referredBy ? `<p class="text-[11px] font-bold text-emerald-700 mt-0.5">Referred By: ${escapeHtml(c.referredBy)} (${c.referredByRewarded ? 'Rewarded' : 'Pending 1st Play'})</p>` : ''}
          </div>
        </div>
        <button onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-200"><p class="text-[10px] text-slate-500 font-bold">STAMPS</p><p class="text-base font-black">${c.stamps}/9</p></div>
        <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200"><p class="text-[10px] text-amber-700 font-bold">FREE READY</p><p class="text-base font-black text-amber-700">${c.bankedFreePlays || 0}</p></div>
        <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200"><p class="text-[10px] text-emerald-700 font-bold">REFERRALS</p><p class="text-base font-black text-emerald-700">${c.qualifiedReferrals || 0}</p></div>
      </div>
      <div>
        <h4 class="text-xs font-extrabold uppercase text-slate-500 mb-2">Recent Activity (${hist.length})</h4>
        <div class="space-y-1.5 max-h-44 overflow-y-auto">
          ${hist.length === 0 ? '<p class="text-xs text-slate-400">No plays yet.</p>' : hist.map(h => `
            <div class="flex justify-between items-center text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div>
                <span class="font-bold text-slate-900">${escapeHtml(h.type)}</span>
                <span class="text-slate-400 ml-1.5">${escapeHtml(formatShortTime(h.time))}</span>
              </div>
              <span class="font-bold text-indigo-600">${escapeHtml(h.delta)}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div>
        <h4 class="text-xs font-extrabold uppercase text-slate-500 mb-2">Referrals (${refs.length})</h4>
        <div class="space-y-1.5 max-h-36 overflow-y-auto">
          ${refs.length === 0 ? '<p class="text-xs text-slate-400">No referrals yet.</p>' : refs.map(r => `
            <div class="flex justify-between items-center text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span class="font-bold text-slate-800">${escapeHtml(r.refereeName)} (${escapeHtml(r.refereeId)})</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${r.status === 'QUALIFIED' ? 'bg-emerald-100 text-emerald-700' : r.status === 'ON_HOLD' ? 'bg-amber-200 text-amber-950' : 'bg-amber-100 text-amber-700'}">${r.status === 'ON_HOLD' ? 'ON HOLD (1ST PAID)' : escapeHtml(r.status)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `);
};

window.saveAdminSettings = async (e) => {
  e.preventDefault();
  const price = Math.max(0, Number(document.getElementById('setting-price').value) || 0);
  try {
    await updateDoc(doc(db, 'config', 'setup'), {
      adminInitialized: true,
      defaultPlayPrice: price,
      updatedAt: new Date().toISOString()
    });
    state.defaultPlayPrice = price;
    showToast('success', 'Settings Saved', `Standard play price set to ${price > 0 ? price : 'Not tracked'}.`);
    render();
  } catch (err) {
    showToast('error', 'Save Failed', err.message);
  }
};

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

window.exportDataBackup = async (format) => {
  if (!db) return;
  showToast('info', 'Preparing Export', 'Downloading records...');
  try {
    const custSnaps = await trackedGetDocs(collection(db, 'customers'));
    const customers = custSnaps.docs.map(d => d.data());

    if (format === 'CSV') {
      const headers = ['ID', 'Name', 'Mobile', 'Stamps', 'FreePlaysReady', 'PaidPlays', 'FreeRedeemed', 'QualifiedReferrals', 'ReferredBy', 'Joined'];
      const csvRows = [headers.join(',')];
      customers.forEach(c => {
        csvRows.push([
          c.id,
          `"${String(c.name || '').replace(/"/g, '""')}"`,
          c.mobile,
          c.stamps || 0,
          c.bankedFreePlays || 0,
          c.paidPlays || 0,
          c.freeRedeemed || 0,
          c.qualifiedReferrals || 0,
          c.referredBy || '',
          c.joined || ''
        ].join(','));
      });
      downloadFile(`pdvr-members-${getDayKey()}.csv`, csvRows.join('\n'), 'text/csv;charset=utf-8;');
    } else {
      const txnSnaps = await trackedGetDocs(collection(db, 'transactions'));
      const transactions = txnSnaps.docs.map(d => d.data());
      const payload = {
        exportedAt: new Date().toISOString(),
        customers,
        transactions
      };
      downloadFile(`pdvr-backup-${getDayKey()}.json`, JSON.stringify(payload, null, 2), 'application/json');
    }
    showToast('success', 'Export Complete', `${customers.length} member(s) exported.`);
  } catch (err) {
    showToast('error', 'Export Failed', err.message);
  }
};

window.handleImportJSON = (input) => {
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const list = Array.isArray(parsed.customers) ? parsed.customers : [];
      if (list.length === 0) return showToast('error', 'Invalid Backup', 'No customers array found in JSON.');
      showConfirmModal({
        title: 'Import Backup Data?',
        message: `This will restore/overwrite ${list.length} customer records in Firebase. Continue?`,
        confirmLabel: 'Import Now',
        danger: true,
        onConfirm: async () => {
          let maxNum = 1000;
          for (const c of list) {
            if (!c.id) continue;
            const num = parseInt(String(c.id).replace('PDVR-', ''), 10);
            if (!isNaN(num) && num > maxNum) maxNum = num;
            await trackedSetDoc(doc(db, 'customers', c.id), {
              ...c,
              nameLower: String(c.name || '').toLowerCase(),
              bankedFreePlays: c.bankedFreePlays ?? (c.freeReady ? 1 : 0),
              qualifiedReferrals: c.qualifiedReferrals ?? 0,
              referralsList: c.referralsList ?? [],
              recentHistory: c.recentHistory ?? [],
              unreadPopups: c.unreadPopups ?? [],
              referredByRewarded: Boolean(c.referredByRewarded),
              updatedAt: new Date().toISOString()
            });
            await trackedSetDoc(doc(db, 'referralCodes', c.id), { id: c.id, active: true });
          }
          await setDoc(doc(db, 'counters', 'main'), { nextMemberNumber: maxNum + 1 });
          state.adminAllMembersCache = null;
          state.adminMembersLoaded = false;
          state.adminOverviewLoaded = false;
          showToast('success', 'Import Complete', `${list.length} members restored.`);
          await window.loadAdminMembers(true);
        }
      });
    } catch {
      showToast('error', 'Invalid JSON', 'Selected file is not valid JSON.');
    }
  };
  reader.readAsText(file);
};

// =========================================================================
// 13. SHARE & COPY HELPERS
// =========================================================================
window.copyText = (text, label) => {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast('success', `${label} Copied`, text)).catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
};

function fallbackCopy(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('success', `${label} Copied`, text);
}

window.shareWhatsApp = (memberId) => {
  const inviteUrl = getPortalUrl(`ref=${memberId}`);
  const msg = `Hey! Play VR games at PDVR Gaming and collect stamps for a FREE 10th play! Register with my link (${memberId}): ${inviteUrl}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
};

window.nativeShareInvite = async (memberId) => {
  const inviteUrl = getPortalUrl(`ref=${memberId}`);
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'PDVR Gaming VIP Invite',
        text: `Join PDVR Gaming with my Member ID ${memberId}!`,
        url: inviteUrl
      });
      return;
    } catch { }
  }
  window.copyText(inviteUrl, 'Referral Invite Link');
};

// =========================================================================
// 14. RENDER COMPONENTS
// =========================================================================
function renderFirebaseNotConfigured() {
  return `
    <div class="max-w-sm mx-auto app-card rounded-3xl p-6 text-center space-y-2 mt-10">
      <h2 class="text-base font-black text-slate-900">Service Unavailable</h2>
      <p class="text-xs text-slate-500">App configuration is missing. Please contact the administrator.</p>
    </div>
  `;
}

function renderAuthErrorBanner() {
  if (!state.authError) return '';
  return `
    <div class="max-w-md mx-auto mb-4 bg-rose-50 border border-rose-300 text-rose-900 rounded-2xl p-4 text-xs leading-relaxed">
      <p class="font-extrabold">Connection Blocked (Firebase 403)</p>
      <p class="mt-1">${escapeHtml(state.authError)}</p>
    </div>
  `;
}

function renderMinimalLogin(roleLabel, expectedRole) {
  const isSetup = expectedRole === 'admin' && state.adminInitialized === false;
  if (isSetup) {
    return `
      ${renderAuthErrorBanner()}
      <form onsubmit="handleFirstTimeAdminSetup(event)" class="max-w-sm mx-auto mt-6 app-card rounded-3xl p-6 space-y-4">
        <div class="text-center space-y-1">
          <div class="w-12 h-12 rounded-2xl vr-gradient text-white flex items-center justify-center mx-auto">${ICONS.shield}</div>
          <h2 class="text-lg font-black text-slate-900 pt-1">Owner First-Time Setup</h2>
          <p class="text-xs text-slate-500">Create your private Admin login. This screen disappears once saved.</p>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Admin User ID</label>
          <input id="setup-username" type="text" required autocomplete="username" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Display Name</label>
          <input id="setup-name" type="text" required placeholder="Owner" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">PIN / Password (min 4 characters)</label>
          <input id="setup-password" type="password" required minlength="4" autocomplete="new-password" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm" />
        </div>
        <button type="submit" ${state.busy ? 'disabled' : ''} class="w-full py-3.5 rounded-2xl vr-gradient text-white font-black text-sm shadow-md">
          ${state.busy ? 'Creating...' : 'Create Owner Account'}
        </button>
        <button type="button" onclick="switchPortal('CUSTOMER')" class="w-full text-xs font-bold text-slate-400 hover:text-slate-600 pt-1">
          Back to Member Pass
        </button>
      </form>
    `;
  }

  return `
    ${renderAuthErrorBanner()}
    <form onsubmit="handlePortalLogin(event, '${expectedRole}')" class="max-w-sm mx-auto mt-8 app-card rounded-3xl p-6 space-y-4">
      <div class="text-center space-y-1">
        <div class="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto">${ICONS.shield}</div>
        <h2 class="text-lg font-black text-slate-900 pt-1">${escapeHtml(roleLabel)}</h2>
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">${expectedRole === 'admin' ? 'Admin User ID' : 'Staff User ID'}</label>
        <input id="login-id" type="text" required autocomplete="username"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white" />
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">PIN / Password</label>
        <input id="login-pw" type="password" required autocomplete="current-password"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white" />
      </div>
      <button type="submit" ${state.busy ? 'disabled' : ''} class="w-full py-3.5 rounded-2xl vr-gradient text-white font-black text-sm shadow-md">
        ${state.busy ? 'Signing In...' : 'Sign In'}
      </button>
      <button type="button" onclick="switchPortal('CUSTOMER')" class="w-full text-xs font-bold text-slate-400 hover:text-slate-600 pt-1">
        Back to Member Pass
      </button>
    </form>
  `;
}

function isStandalonePWA() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function getCurrentCardStampTypes(cust) {
  const banked = cust.bankedFreePlays || 0;
  const stamps = cust.stamps || 0;
  const targetCount = (banked > 0 && stamps === 0) ? 9 : stamps;
  if (targetCount <= 0) return [];

  const chronological = [...(cust.recentHistory || [])].reverse();
  let slots = [];

  for (const h of chronological) {
    if (h.type === 'PAID_PLAY') {
      if (slots.length >= 9) slots = ['paid'];
      else slots.push('paid');
    } else if (h.type === 'REFERRAL_BONUS') {
      if (slots.length >= 9) slots = ['ref'];
      else slots.push('ref');
    } else if (h.type === 'VOID') {
      if (h.delta === 'Undid PAID_PLAY' || h.delta === 'Referral Bonus Reversed') {
        if (slots.length > 0) slots.pop();
        else if (typeof h.stampsAfter === 'number' && h.stampsAfter > 0) {
          slots = Array(Math.min(9, h.stampsAfter)).fill('paid');
        }
      }
    } else if (h.type === 'ADMIN_ADJUST' && typeof h.stampsAfter === 'number') {
      const target = Math.max(0, Math.min(9, h.stampsAfter));
      if (slots.length > target) slots = slots.slice(0, target);
      while (slots.length < target) slots.push('paid');
    }
  }

  if (slots.length > targetCount) {
    slots = slots.slice(-targetCount);
  }
  while (slots.length < targetCount) {
    slots.unshift('paid');
  }
  return slots;
}

function renderBottomInstallLink() {
  if (isStandalonePWA()) return '';
  return `
    <button type="button" onclick="triggerPWAInstall()"
      class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 text-xs font-bold shadow-sm transition">
      ${ICONS.download}<span>Install App</span>
    </button>
  `;
}

function getEffectiveCycleStatus(cust, stampTypes) {
  const banked = cust.bankedFreePlays || 0;
  const stamps = cust.stamps || 0;
  const showAllNine = banked > 0 && stamps === 0;
  const types = stampTypes || getCurrentCardStampTypes(cust);
  const refStampsOnCard = types.filter(t => t === 'ref').length;
  const rawCount = Number(cust.cycleRefCount || 0);
  const rawClaimed = Boolean(cust.cycleRefClaimed);

  if (showAllNine) {
    return {
      cycleClaimed: refStampsOnCard >= 3,
      cycleCount: Math.min(3, refStampsOnCard)
    };
  }
  if (rawClaimed && refStampsOnCard === 0) {
    return { cycleClaimed: false, cycleCount: 0 };
  }
  const cycleCount = Math.min(3, Math.max(refStampsOnCard, rawCount));
  return {
    cycleClaimed: rawClaimed || cycleCount >= 3,
    cycleCount
  };
}

function renderLoyaltyCard(cust) {
  const banked = cust.bankedFreePlays || 0;
  const stamps = cust.stamps || 0;
  const showAllNine = banked > 0 && stamps === 0;
  const directPassUrl = getPortalUrl(`member=${cust.id}`);
  const stampTypes = getCurrentCardStampTypes(cust);
  const paidStampCount = stampTypes.filter(t => t === 'paid').length;
  const refStampCount = stampTypes.filter(t => t === 'ref').length;
  const completedCards = (cust.freeRedeemed || 0) + banked;
  const usingCardNumber = showAllNine ? Math.max(1, completedCards) : (completedCards + 1);
  const { cycleClaimed, cycleCount } = getEffectiveCycleStatus(cust, stampTypes);

  let boxesHTML = '';
  for (let i = 1; i <= 9; i++) {
    const kind = stampTypes[i - 1] || null;
    if (kind === 'paid') {
      boxesHTML += `<div class="aspect-square rounded-xl overflow-hidden border border-slate-900 bg-slate-950 shadow-sm relative" title="Paid Play Stamp #${i}">
           <img src="./pdvr_logo-D3KNpztM.png" alt="Paid Stamp" class="w-full h-full object-cover" />
         </div>`;
    } else if (kind === 'ref') {
      boxesHTML += `<div class="aspect-square rounded-xl border-2 border-indigo-500 bg-indigo-600 text-white shadow-sm flex flex-col items-center justify-center p-1" title="Referral Bonus Stamp #${i}">
           <img src="./pdvr_logo-D3KNpztM.png" alt="Referral Stamp" class="w-6 h-6 rounded-md object-cover border border-white/40" />
           <span class="text-[8px] font-black tracking-wide leading-none mt-0.5">REFER</span>
         </div>`;
    } else {
      boxesHTML += `<div class="aspect-square rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm border border-[#E2D6BE] bg-white/75 text-[#9C8B6C]">
           ${i}
         </div>`;
    }
  }
  boxesHTML += `
    <div class="aspect-square rounded-xl flex flex-col items-center justify-center font-black text-[10px] ${banked > 0
      ? 'bg-amber-400 border border-amber-500 text-slate-950 shadow-sm'
      : 'bg-amber-50/70 border border-dashed border-amber-500/50 text-amber-800'
    }">
      ${ICONS.gift}<span class="mt-0.5 leading-none">FREE</span>
    </div>`;

  const remainingLabel = showAllNine || banked > 0 ? 'Free Ready' : `${9 - stamps} left`;

  renderRealQR(`qr-pass-${cust.id}`, directPassUrl, 86);

  const hasSwitch = state.customerFamilyCards.length > 1;
  const onHoldCount = (cust.referralsList || []).filter(r => r.status === 'ON_HOLD').length;

  return `
    <div class="max-w-md mx-auto space-y-3">
      ${state.isOffline ? `
        <div class="bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] font-bold text-amber-900">
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0"></span>
            Offline Mode — Saved Pass Ready for Booth Scan
          </span>
        </div>
      ` : ''}

      <!-- Dynamic Top Action Bar Directly Above Digital Loyalty Card -->
      <div class="grid grid-cols-2 gap-2 items-stretch">
        <button type="button" onclick="state.customerTab='MENU'; render();"
          class="bg-white border border-indigo-200 hover:border-indigo-400 rounded-2xl p-3 shadow-sm flex flex-col justify-between text-left transition min-w-0">
          <p class="text-[11px] font-black uppercase tracking-tight text-slate-900 leading-snug">
            CHOOSE YOUR VR EXPERIENCE
          </p>
          <span class="mt-2 inline-flex items-center gap-1 w-fit px-2.5 py-1 rounded-xl vr-gradient text-white text-[10px] font-black shadow-sm">
            ${ICONS.gamepad}<span>VR Menu</span>
          </span>
        </button>

        <div class="grid ${hasSwitch ? 'grid-cols-2 gap-1.5' : 'grid-cols-1'} min-w-0">
          <button type="button" onclick="openAddFamilyMemberModal()"
            class="bg-white border border-indigo-200 hover:border-indigo-400 rounded-2xl p-2 shadow-sm flex flex-col items-center justify-center text-center transition min-w-0">
            <span class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center flex-shrink-0">${ICONS.userPlus}</span>
            <span class="text-[10px] font-black text-slate-900 leading-tight mt-1">Add a Member</span>
          </button>
          ${hasSwitch ? `
            <button type="button" onclick="openFamilyChooser()"
              class="bg-white border border-amber-300 hover:border-amber-400 rounded-2xl p-2 shadow-sm flex flex-col items-center justify-center text-center transition min-w-0">
              <span class="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">${ICONS.users}</span>
              <span class="text-[10px] font-black text-slate-900 leading-tight mt-1">Switch Member</span>
            </button>
          ` : ''}
        </div>
      </div>

      <div class="rounded-3xl overflow-hidden border border-[#E2D6BE] shadow-sm bg-[#F5EFE2] text-slate-900">
        <!-- Warm Cream Split Header: Left Photo + Details + Bold Amber ID | Right Tap-to-Zoom QR -->
        <div class="bg-[#EADFC8] px-4 py-4 border-b border-[#DFD2B6] flex items-center justify-between gap-3">
          <div class="min-w-0 flex-1 space-y-2">
            <div class="inline-flex items-center gap-1.5">
              <img src="./pdvr_logo-D3KNpztM.png" alt="PDVR" class="w-5 h-5 rounded-md object-cover border border-white/80" />
              <span class="text-[10px] font-black uppercase tracking-[0.18em] text-[#6E5F44]">PDVR Gaming</span>
            </div>
            <div class="flex items-center gap-2.5">
              <img src="${cust.photo || makeDefaultAvatar(cust.name)}" alt="${escapeHtml(cust.name)}"
                class="w-12 h-12 rounded-2xl object-cover border-2 border-white shadow-sm bg-slate-100 flex-shrink-0" />
              <div class="min-w-0">
                <h2 class="text-base font-bold text-slate-950 leading-snug break-words">
                  ${escapeHtml(cust.name)}
                </h2>
                <p class="text-xs font-mono font-bold text-[#6E5F44] truncate">${escapeHtml(cust.mobile || '')}</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              <span class="inline-block bg-amber-400 text-slate-950 border border-amber-500 px-3.5 py-1.5 rounded-xl font-mono text-base font-black tracking-wider shadow-sm">
                ${escapeHtml(cust.id)}
              </span>
              <span class="text-[11px] font-bold ${banked > 0 ? 'text-amber-800' : 'text-[#6E5F44]'}">${remainingLabel}</span>
            </div>
          </div>
          <button type="button" onclick="openLargeQRModal('${escapeHtml(escapeJsArg(cust.id))}', '${escapeHtml(escapeJsArg(cust.name))}')"
            class="bg-white p-2.5 rounded-2xl border border-[#D8C9AA] shadow-sm flex flex-col items-center justify-center flex-shrink-0 hover:scale-[1.02] transition cursor-pointer">
            <div id="qr-pass-${escapeHtml(cust.id)}" class="flex items-center justify-center"></div>
            <span class="text-[10px] font-bold text-slate-500 mt-1 leading-none">Tap to zoom</span>
          </button>
        </div>

        <!-- Middle Stamps & Bottom Message -->
        <div class="p-4 space-y-3.5">
          ${banked > 0 ? `
            <div class="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 flex items-center justify-between">
              <div class="flex items-center gap-2.5 text-amber-900">
                ${ICONS.gift}
                <div>
                  <p class="text-xs font-black">${banked} Free VR Play${banked > 1 ? 's' : ''} Available</p>
                  <p class="text-[11px] text-amber-700">Tap QR above &amp; show staff to redeem</p>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">READY</span>
            </div>
          ` : ''}

          <div class="grid grid-cols-2 gap-2">
            <div class="rounded-xl bg-white/80 border border-[#E2D6BE] px-3 py-2 flex items-center justify-between">
              <span class="text-[10px] font-bold uppercase tracking-wider text-[#827357]">Using Now</span>
              <span class="text-xs font-black text-slate-950">Card #${usingCardNumber}</span>
            </div>
            <div class="rounded-xl bg-white/80 border border-[#E2D6BE] px-3 py-2 flex items-center justify-between">
              <span class="text-[10px] font-bold uppercase tracking-wider text-[#827357]">Completed</span>
              <span class="text-xs font-black ${completedCards > 0 ? 'text-emerald-700' : 'text-slate-950'}">${completedCards} Card${completedCards === 1 ? '' : 's'}</span>
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-[11px] font-bold text-[#6E5F44]">
              <span>${paidStampCount} Paid • ${refStampCount} Referred</span>
              <span>${stampTypes.length}/9 Stamps</span>
            </div>
            <div class="grid grid-cols-5 gap-2">${boxesHTML}</div>
          </div>

          <div class="rounded-2xl p-3 border ${onHoldCount > 0 ? 'bg-amber-50 border-amber-300' : (cycleClaimed ? 'bg-emerald-50/90 border-emerald-200' : 'bg-white/75 border-[#E2D6BE]')}">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-extrabold uppercase ${onHoldCount > 0 ? 'text-amber-900' : (cycleClaimed ? 'text-emerald-800' : 'text-[#6F6249]')}">Referral Stamps (1 Each • Max 3)</span>
              <span class="px-2.5 py-0.5 rounded-full bg-white text-[10px] font-extrabold border ${onHoldCount > 0 ? 'text-amber-800 border-amber-300' : (cycleClaimed ? 'text-emerald-700 border-emerald-200' : 'text-[#6F6249] border-[#D8C9AA]')}">
                ${onHoldCount > 0 ? `${onHoldCount} ON HOLD` : (showAllNine ? `${cycleCount}/3 USED` : (cycleClaimed ? '3/3 MAXED' : `${cycleCount} / 3 USED`))}
              </span>
            </div>
            <p class="text-[11px] text-slate-600 mt-1 leading-relaxed">
              ${onHoldCount > 0
      ? `${onHoldCount} referral stamp(s) are ON HOLD! Play 1 paid VR game on this card to unlock your Paid stamp + held Referral stamp(s).`
      : showAllNine
        ? 'Card complete! Your next card can earn up to 3 new referral stamps (6 paid + 3 refer = Free).'
        : cycleClaimed
          ? 'All 3 referral stamps earned on this card! Finish remaining paid plays to unlock Free Play & start 3 new referrals.'
          : `Refer ${3 - cycleCount} more friend(s) — earn +1 stamp for each friend's 1st paid play after your 1st paid play (6 paid + 3 refer = Free).`}
            </p>
          </div>
        </div>
      </div>

      <!-- Selected VR Experience Summary (shown when items picked from VR Menu) -->
      ${(() => {
      const selectedItems = getAllMenuItemsFlat().filter(it => state.selectedMenuIds.includes(it.id));
      if (selectedItems.length === 0) return '';
      const totalAmt = selectedItems.reduce((sum, it) => sum + it.price, 0);
      return `
          <div class="bg-white border border-indigo-200 rounded-2xl p-3.5 shadow-sm space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-black uppercase tracking-wider text-indigo-700">Selected VR Play (${selectedItems.length})</span>
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-black">Rs. ${totalAmt}</span>
                <button onclick="state.customerTab='MENU'; render();" class="text-[11px] font-extrabold text-indigo-600 underline">Change</button>
                <button onclick="clearMenuSelection()" class="text-[11px] font-extrabold text-rose-600 underline">Clear</button>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${selectedItems.map(it => `
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-800">
                  ${escapeHtml(it.name)} <span class="text-slate-500">(Rs. ${it.price} • ${escapeHtml(it.ageLabel)})</span>
                </span>
              `).join('')}
            </div>
          </div>
        `;
    })()}

      <!-- Two Clean Bottom Action Tiles (Apple Wallet Style) -->
      <div class="grid grid-cols-2 gap-3">
        <button onclick="shareWhatsApp('${escapeHtml(escapeJsArg(cust.id))}')"
          class="bg-white border border-slate-200 rounded-2xl p-4 text-left hover:border-emerald-300 shadow-sm transition space-y-2">
          <span class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">${ICONS.share}</span>
          <div>
            <p class="text-xs font-black text-slate-900 leading-snug">Invite on WhatsApp</p>
            <p class="text-[11px] text-slate-500 mt-0.5">Earn +1 stamp per friend</p>
          </div>
        </button>
        <button onclick="nativeShareInvite('${escapeHtml(escapeJsArg(cust.id))}')"
          class="bg-white border border-slate-200 rounded-2xl p-4 text-left hover:border-[#B9A47C] shadow-sm transition space-y-2">
          <span class="w-8 h-8 rounded-full bg-[#F5EFE2] text-[#6E5F44] flex items-center justify-center">${ICONS.copy}</span>
          <div>
            <p class="text-xs font-black text-slate-900 leading-snug">Share Invite Link</p>
            <p class="text-[11px] text-slate-500 mt-0.5 font-mono">${escapeHtml(cust.id)}</p>
          </div>
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-4 pt-1">
        ${renderBottomInstallLink()}
        <button onclick="switchCustomerPass()" class="text-xs font-bold text-slate-500 hover:text-slate-800 underline">
          Sign Out / Different Mobile
        </button>
      </div>
    </div>
  `;
}

function renderFamilyMemberChooser() {
  const cards = sortFamilyCards(state.customerFamilyCards);
  const mobileLabel = cards[0]?.mobile || '';
  return `
    <div class="max-w-md mx-auto space-y-4 mt-2">
      <div class="app-card rounded-3xl p-5 space-y-4">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <h2 class="text-lg font-black text-slate-900">Select Member Card</h2>
            <p class="text-xs font-mono font-bold text-indigo-600 truncate">${escapeHtml(mobileLabel)} • ${cards.length} Registered</p>
          </div>
          <button type="button" onclick="openAddFamilyMemberModal()"
            class="px-3 py-2 rounded-xl vr-gradient text-white text-xs font-extrabold whitespace-nowrap flex items-center gap-1 shadow-sm">
            ${ICONS.userPlus}<span>Add Member</span>
          </button>
        </div>

        <p class="text-xs text-slate-500 leading-relaxed">
          Tap the player whose VR stamp card &amp; QR code you want to open right now.
        </p>

        <div class="space-y-2.5">
          ${cards.map((fc, idx) => `
            <button type="button" onclick="selectCustomerFamilyCard('${escapeHtml(escapeJsArg(fc.id))}')"
              class="w-full p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-300 transition flex items-center justify-between gap-3 text-left">
              <div class="flex items-center gap-3 min-w-0">
                <div class="relative flex-shrink-0">
                  <img src="${fc.photo || makeDefaultAvatar(fc.name)}" alt="${escapeHtml(fc.name)}"
                    class="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm bg-white" />
                  <span class="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-full bg-slate-900 text-white text-[9px] font-black">#${idx + 1}</span>
                </div>
                <div class="min-w-0">
                  <p class="text-sm font-black text-slate-900 truncate">${escapeHtml(fc.name)}</p>
                  <p class="text-[11px] font-mono font-bold text-slate-500 truncate">${escapeHtml(fc.mobile || '')}</p>
                  <div class="flex flex-wrap items-center gap-1.5 mt-1">
                    <span class="px-2 py-0.5 rounded-lg bg-amber-300 text-slate-950 font-mono text-[10px] font-black">${escapeHtml(fc.id)}</span>
                    <span class="text-[11px] font-extrabold ${(fc.bankedFreePlays || 0) > 0 ? 'text-amber-700' : 'text-indigo-700'}">
                      ${fc.stamps || 0}/9 Stamps${(fc.bankedFreePlays || 0) > 0 ? ` • ${fc.bankedFreePlays} Free` : ''}
                    </span>
                  </div>
                </div>
              </div>
              <span class="px-3 py-1.5 rounded-xl vr-gradient text-white text-xs font-black flex-shrink-0">Open</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="text-center pb-4">
        <button onclick="switchCustomerPass()" class="text-xs font-bold text-slate-500 hover:text-slate-800 underline">
          Sign Out / Sign In with Another Mobile
        </button>
      </div>
    </div>
  `;
}

function renderRegistrationForm(isSelfRegister) {
  return `
    <form onsubmit="submitRegistration(event, ${isSelfRegister})" class="max-w-md mx-auto app-card rounded-3xl p-5 space-y-4">
      <div>
        <h2 class="text-lg font-black text-slate-900">${isSelfRegister ? 'Create Your PDVR Pass' : 'Register New Player'}</h2>
        <p class="text-xs text-slate-500 mt-0.5">Collect 9 paid VR plays and get your 10th VR play FREE.</p>
      </div>

      <div class="flex items-center gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
        <div id="reg-preview-box" class="w-20 h-20 rounded-2xl bg-white border-2 border-dashed border-indigo-300 flex items-center justify-center overflow-hidden flex-shrink-0">
          ${state.regPhoto ? `<img src="${state.regPhoto}" class="w-full h-full object-cover" />` : `<span class="text-xs font-bold text-slate-400">Selfie</span>`}
        </div>
        <div class="space-y-2">
          <div class="flex flex-wrap gap-2">
            <label class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl vr-gradient text-xs font-bold text-white cursor-pointer shadow-sm">
              ${ICONS.camera}<span>Take Selfie</span>
              <input id="reg-photo-input" type="file" accept="image/*" capture="user" onchange="handlePhotoSelect(this)" class="hidden" />
            </label>
          </div>
          <p class="text-[11px] font-bold text-slate-600">A photo is required for staff verification.</p>
        </div>
      </div>

      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
        <input id="reg-name" type="text" required placeholder="Enter full name"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white" />
      </div>

      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Mobile Number *</label>
        <input id="reg-mobile" type="tel" required placeholder="Enter a valid mobile no. to log in the PDVR Pass."
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white" />
      </div>

      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Create 4-Digit Pass PIN *</label>
        <input id="reg-pin" type="password" inputmode="numeric" required minlength="4" maxlength="12" autocomplete="new-password" placeholder="4-digit PIN (protects your pass)"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white" />
      </div>

      <div>
        <label class="text-xs font-bold text-indigo-700 block mb-1">Friend's Member ID (Optional)</label>
        <input id="reg-ref" type="text" value="${escapeHtml(state.regRefCode || 'PDVR-')}" oninput="formatLoyaltyInput(this)" placeholder="PDVR-1001"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-mono font-bold focus:outline-none focus:border-indigo-500 focus:bg-white" />
        <p class="text-[11px] text-slate-500 mt-1">Gives your friend +1 stamp after your first paid VR play (max 3 per card).</p>
      </div>

      <button type="submit" ${state.busy ? 'disabled' : ''} class="w-full py-3.5 rounded-2xl vr-gradient text-white font-black text-sm shadow-md">
        ${state.busy ? 'Creating Pass...' : 'Create Digital Pass'}
      </button>
    </form>
  `;
}

window.toggleMenuSelection = (itemId) => {
  const idx = state.selectedMenuIds.indexOf(itemId);
  if (idx >= 0) {
    state.selectedMenuIds = state.selectedMenuIds.filter(id => id !== itemId);
  } else {
    state.selectedMenuIds = [...state.selectedMenuIds, itemId];
  }
  saveMenuSelection(state.selectedMenuIds);
  render();
};

window.clearMenuSelection = () => {
  state.selectedMenuIds = [];
  saveMenuSelection([]);
  render();
};

function renderVRMenu(cust) {
  const filter = state.menuCategoryFilter || 'ALL';
  const visibleCats = filter === 'ALL' ? VR_MENU_CATEGORIES : VR_MENU_CATEGORIES.filter(c => c.id === filter);
  const selectedItems = getAllMenuItemsFlat().filter(it => state.selectedMenuIds.includes(it.id));
  const totalSelectedPrice = selectedItems.reduce((sum, it) => sum + it.price, 0);

  return `
    <div class="max-w-md mx-auto space-y-4">
      <div class="app-card rounded-3xl p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h2 class="text-base font-black text-slate-900">PDVR Experience Menu</h2>
            <p class="text-[11px] text-slate-500">Pick your VR experiences &amp; show your pass at the booth.</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-black flex-shrink-0">15 Games</span>
        </div>

        <div class="grid grid-cols-4 gap-1.5">
          <button onclick="state.menuCategoryFilter='ALL'; render();"
            class="py-2 px-1.5 rounded-xl text-[10px] font-extrabold border transition ${filter === 'ALL' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200'}">
            All (15)
          </button>
          ${VR_MENU_CATEGORIES.map(cat => `
            <button onclick="state.menuCategoryFilter='${cat.id}'; render();"
              class="py-2 px-1 rounded-xl text-[10px] font-extrabold border transition ${filter === cat.id ? cat.pillActive : 'bg-slate-50 text-slate-600 border-slate-200'}">
              ${cat.id === '360' ? '360' : cat.id === 'gaming' ? 'Gaming' : 'Edu'} ₹${cat.price}
            </button>
          `).join('')}
        </div>

        ${selectedItems.length > 0 ? `
          <div class="rounded-2xl bg-indigo-50 border border-indigo-200 p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-indigo-900">${selectedItems.length} Selected • Total Rs. ${totalSelectedPrice}</span>
              <div class="flex items-center gap-2">
                <button onclick="clearMenuSelection()" class="text-[11px] font-bold text-rose-600">Clear</button>
                <button onclick="state.customerTab='${cust ? 'CARD' : 'REGISTER'}'; render();"
                  class="px-2.5 py-1 rounded-lg vr-gradient text-white text-[11px] font-black">
                  ${cust ? 'Show on Card' : 'Create Pass'}
                </button>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${selectedItems.map(it => `
                <button onclick="toggleMenuSelection('${it.id}')"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-[10px] font-bold text-slate-800">
                  <span>${escapeHtml(it.name)}</span>
                  <span class="text-rose-600 font-black">x</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      ${visibleCats.map(cat => `
        <div class="app-card rounded-3xl p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-black text-slate-900">${escapeHtml(cat.title)}</h3>
            <span class="px-3 py-1 rounded-xl border text-xs font-black ${cat.accent}">
              Rs. ${cat.price} / play
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            ${cat.items.map(it => {
    const isSelected = state.selectedMenuIds.includes(it.id);
    return `
                <div class="rounded-2xl overflow-hidden border transition flex flex-col justify-between ${isSelected ? 'border-indigo-600 ring-2 ring-indigo-500/30 bg-indigo-50/30' : 'border-slate-200 bg-white'}">
                  <div>
                    <div class="px-2.5 py-1.5 flex items-center justify-end border-b border-slate-100 bg-slate-50">
                      <span class="px-2 py-0.5 rounded-full text-[9px] font-black ${it.strict18 ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-amber-100 text-amber-800'}">
                        ${escapeHtml(it.ageLabel)}
                      </span>
                    </div>
                    <div class="aspect-[16/10] bg-slate-100 overflow-hidden">
                      <img src="${encodeURI(it.image)}" alt="${escapeHtml(it.name)}" loading="lazy" class="w-full h-full object-cover" />
                    </div>
                    <div class="p-2.5 pb-1.5">
                      <p class="text-xs font-black text-slate-900 leading-snug">${escapeHtml(it.name)}</p>
                      <p class="text-[10px] font-bold text-indigo-600 mt-0.5">Rs. ${cat.price}</p>
                    </div>
                  </div>
                  <div class="px-2.5 pb-2.5">
                    <button type="button" onclick="toggleMenuSelection('${it.id}')"
                      class="w-full py-1.5 rounded-xl text-[11px] font-extrabold border transition flex items-center justify-center gap-1 ${isSelected ? 'vr-gradient text-white border-transparent shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'}">
                      ${isSelected ? `${ICONS.check}<span>Selected</span>` : `<span>Select</span>`}
                    </button>
                  </div>
                </div>
              `;
  }).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderCustomerPortal(root, nav, badge, subtitle) {
  if (badge) {
    badge.textContent = 'Member Pass';
    badge.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200';
  }
  if (subtitle) subtitle.textContent = 'Digital Loyalty Card & VR Menu';

  const cust = state.activeCustomer;
  nav.classList.remove('hidden');
  nav.innerHTML = `
    <div class="max-w-md mx-auto grid grid-cols-5 gap-0.5 px-1.5 pt-1.5">
      ${[
      ['CARD', 'My Card', ICONS.card],
      ['MENU', 'VR Menu', ICONS.gamepad],
      ['HISTORY', 'History', ICONS.history],
      ['REFERRALS', 'Referrals', ICONS.users],
      ['REGISTER', 'New Pass', ICONS.userPlus]
    ].map(([tab, label, icon]) => `
        <button onclick="state.customerTab='${tab}'; render();"
          class="flex flex-col items-center py-1.5 rounded-xl text-[10px] font-bold transition ${state.customerTab === tab ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
      }">
          ${icon}<span class="mt-0.5 truncate max-w-full">${label}</span>
        </button>
      `).join('')}
    </div>
  `;

  if (state.customerTab === 'MENU') {
    root.innerHTML = renderVRMenu(cust);
    return;
  }

  if (state.customerTab === 'REGISTER') {
    root.innerHTML = `
      ${renderAuthErrorBanner()}
      ${renderRegistrationForm(true)}
<div class="text-center mt-6 pb-4 space-y-3">
  <div>${renderBottomInstallLink()}</div>
  <div class="text-[11px] font-semibold text-slate-400 space-x-3">
    <button onclick="switchPortal('STAFF')" class="hover:text-slate-600">Staff Login</button>
    <span>•</span>
    <button onclick="switchPortal('ADMIN')" class="hover:text-slate-600">Admin Login</button>
  </div>
</div>
`;
    return;
  }

  if (!cust) {
    if (state.customerFamilyCards.length > 0 && (state.isOffline || (state.authUser && !state.authUser.isAnonymous))) {
      root.innerHTML = renderFamilyMemberChooser();
      return;
    }
    root.innerHTML = `
      ${renderAuthErrorBanner()}
      ${state.isOffline ? `
        <div class="max-w-md mx-auto mt-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs font-bold text-amber-900">
          Offline Mode: Connect briefly once to open a card on this device. Already-opened cards &amp; the VR Menu work offline.
        </div>
      ` : ''}
      <form onsubmit="customerSignIn(event)" class="max-w-md mx-auto app-card rounded-3xl p-6 space-y-4 mt-4">
        <div>
          <h2 class="text-lg font-black text-slate-900">Sign In to Your Loyalty Card</h2>
          <p class="text-xs text-slate-500 mt-0.5">Enter your registered Mobile Number and 4-digit Pass PIN.</p>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Registered Mobile Number</label>
          <input id="cust-login-mobile" type="text" inputmode="decimal" required autocomplete="tel" placeholder="10-digit mobile (or .2 for family #2)"
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">4-Digit Pass PIN</label>
          <input id="cust-login-pin" type="password" inputmode="numeric" required minlength="4" autocomplete="current-password" placeholder="Enter your Pass PIN"
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white" />
        </div>
        <button type="submit" ${state.busy ? 'disabled' : ''} class="w-full py-3.5 rounded-2xl vr-gradient text-white font-black text-sm shadow-md">
          ${state.busy ? 'Signing In...' : 'Open My Card'}
        </button>
      </form>
      <div class="text-center mt-6 pb-4 space-y-3">
        <div>${renderBottomInstallLink()}</div>
        <div class="text-[11px] font-semibold text-slate-400 space-x-3">
          <button onclick="switchPortal('STAFF')" class="hover:text-slate-600">Staff Login</button>
          <span>•</span>
          <button onclick="switchPortal('ADMIN')" class="hover:text-slate-600">Admin Login</button>
        </div>
      </div>
`;
    return;
  }

  if (state.customerTab === 'CARD') {
    root.innerHTML = renderLoyaltyCard(cust);
  } else if (state.customerTab === 'HISTORY') {
    const hist = cust.recentHistory || [];
    root.innerHTML = `
      <div class="max-w-md mx-auto app-card rounded-3xl p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-black text-slate-900">Gaming & Stamp History</h2>
          <span class="text-xs font-bold text-indigo-600">${cust.paidPlays || 0} Paid Plays</span>
        </div>
        <div class="grid grid-cols-2 gap-2.5 text-center">
          <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <p class="text-[10px] font-bold text-slate-500 uppercase">Paid Plays</p>
            <p class="text-xl font-black text-slate-900 mt-0.5">${cust.paidPlays || 0}</p>
          </div>
          <div class="bg-amber-50 p-3 rounded-2xl border border-amber-200">
            <p class="text-[10px] font-bold text-amber-700 uppercase">Free Redeemed</p>
            <p class="text-xl font-black text-amber-700 mt-0.5">${cust.freeRedeemed || 0}</p>
          </div>
        </div>
        ${hist.length === 0 ? `<p class="text-xs text-slate-500 text-center py-6">No plays recorded yet.</p>` : `
          <div class="space-y-2">
            ${hist.map(h => `
              <div class="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl p-3">
                <div>
                  <p class="text-xs font-extrabold text-slate-900">${escapeHtml(h.type.replace('_', ' '))}</p>
                  <p class="text-[11px] text-slate-500">${escapeHtml(formatShortTime(h.time))}${h.note ? ' • ' + escapeHtml(h.note) : ''}</p>
                </div>
                <span class="text-xs font-extrabold text-indigo-600">${escapeHtml(h.delta)}</span>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  } else if (state.customerTab === 'REFERRALS') {
    loadMyPendingReferrals(cust.id);
    const qualifiedRefs = cust.referralsList || [];
    const qualifiedIds = new Set(qualifiedRefs.map(r => r.refereeId));
    const pendingOnly = (state.pendingReferrals || []).filter(p => !qualifiedIds.has(p.refereeId));
    const refs = [...pendingOnly, ...qualifiedRefs];
    const { cycleClaimed, cycleCount } = getEffectiveCycleStatus(cust);
    const inviteUrl = getPortalUrl(`ref=${cust.id}`);

    root.innerHTML = `
      <div class="max-w-md mx-auto space-y-4">
        <div class="app-card rounded-3xl p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-black text-slate-900">Referral Stamp Rewards</h2>
            <span class="px-2.5 py-1 rounded-full border text-xs font-extrabold ${cycleClaimed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
      }">
              ${cycleClaimed ? 'Max Used (3/3)' : `${cycleCount} / 3 This Card`}
            </span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">
            Share your link or Member ID (<strong>${escapeHtml(cust.id)}</strong>). Earn <strong>+1 stamp</strong> for each friend who joins and completes their <strong>1st paid VR play</strong> — up to <strong>3 referral stamps per card</strong> (requires at least <strong>1 paid play</strong> on your card first; otherwise held until your 1st paid game).
          </p>
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <button onclick="shareWhatsApp('${escapeHtml(escapeJsArg(cust.id))}')"
              class="py-3 rounded-2xl bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5">
              ${ICONS.share}<span>WhatsApp</span>
            </button>
            <button onclick="copyText('${escapeHtml(escapeJsArg(inviteUrl))}', 'Referral Link')"
              class="py-3 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-extrabold flex items-center justify-center gap-1.5">
              ${ICONS.copy}<span>Copy Link</span>
            </button>
          </div>
        </div>

        <div class="app-card rounded-3xl p-5 space-y-3">
          <h3 class="text-sm font-black text-slate-900">Referral History (${refs.length})</h3>
          ${refs.length === 0 ? `<p class="text-xs text-slate-500 text-center py-4">No referrals yet. Share your link above.</p>` : `
            <div class="space-y-2">
              ${refs.map(r => `
                <div class="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl p-3">
                  <div>
                    <p class="text-xs font-extrabold text-slate-900">${escapeHtml(r.refereeName)}</p>
                    <p class="text-[11px] text-slate-500 font-mono">${escapeHtml(r.refereeId)}</p>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold ${r.status === 'QUALIFIED'
          ? 'bg-emerald-100 text-emerald-700'
          : r.status === 'ON_HOLD'
            ? 'bg-amber-200 text-amber-950'
            : r.status === 'CYCLE_CAPPED'
              ? 'bg-slate-200 text-slate-700'
              : 'bg-amber-100 text-amber-700'
        }">
                    ${r.status === 'CYCLE_CAPPED' ? 'CARD CAP REACHED' : r.status === 'ON_HOLD' ? 'ON HOLD (PLAY 1ST PAID)' : escapeHtml(r.status)}
                  </span>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  }
}

function renderStaffOfflineBar() {
  const pending = state.offlineQueue.length;
  const offline = state.isOffline;
  const lastSyncLabel = state.lastOfflineSyncAt ? formatShortTime(state.lastOfflineSyncAt) : 'Not synced yet';
  return `
    <div class="app-card rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border ${offline ? 'border-amber-300 bg-amber-50/70' : 'border-slate-200'}">
      <div class="min-w-0 flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full flex-shrink-0 ${offline ? 'bg-amber-500' : 'bg-emerald-500'}"></span>
        <div class="min-w-0">
          <p class="text-xs font-black text-slate-900 leading-tight">
            ${offline ? `Offline Mode • ${state.offlineDirCount} Cached` : `Live • ${state.offlineDirCount} Players`}
            ${pending > 0 ? `<span class="ml-1 px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] font-black">${pending} Pending</span>` : ''}
          </p>
          <p class="text-[10px] text-slate-500 truncate">${offline ? 'Last sync' : 'Synced'}: ${escapeHtml(lastSyncLabel)}</p>
        </div>
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        ${pending > 0 && !offline ? `
          <button type="button" onclick="syncOfflineQueue()" ${state.offlineSyncing ? 'disabled' : ''}
            class="px-2.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-[11px] font-black flex items-center gap-1 whitespace-nowrap">
            ${ICONS.refresh}<span>${state.offlineSyncing ? 'Syncing...' : `Sync Now (${pending})`}</span>
          </button>
        ` : ''}
        <button type="button" onclick="syncBoothDirectory()" ${state.offlineSyncing || offline ? 'disabled' : ''}
          class="px-2.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap ${offline ? 'opacity-50' : ''}">
          ${ICONS.refresh}<span>${state.offlineSyncing ? 'Syncing...' : 'Refresh'}</span>
        </button>
      </div>
    </div>
  `;
}

function getSortedBoothPlayers() {
  const dir = Array.isArray(state.offlineDirectory) ? state.offlineDirectory : [];
  const enriched = dir.map(c => computeOfflineMemberPreview(c, state.offlineQueue));
  enriched.sort((a, b) => {
    if (Boolean(a.isOfflineTemp) !== Boolean(b.isOfflineTemp)) return a.isOfflineTemp ? -1 : 1;
    if ((a.pendingOfflineCount || 0) !== (b.pendingOfflineCount || 0)) {
      return (b.pendingOfflineCount || 0) - (a.pendingOfflineCount || 0);
    }
    return String(b.joined || b.updatedAt || '').localeCompare(String(a.joined || a.updatedAt || ''));
  });
  return enriched;
}

function renderOfflinePlayerRow(p) {
  const safeId = escapeHtml(escapeJsArg(p.id));
  return `
    <div class="p-3 rounded-2xl border ${p.isOfflineTemp ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-200'} flex items-center justify-between gap-2.5">
      <div onclick="selectPlayerFromList('${safeId}')" class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
        <img src="${p.photo}" alt="${escapeHtml(p.name)}" class="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-white flex-shrink-0" />
        <div class="min-w-0">
          <p class="text-xs font-black text-slate-900 truncate">${escapeHtml(p.name)}</p>
          <p class="text-[11px] font-mono font-bold text-slate-600 truncate">${escapeHtml(p.mobile || '')}</p>
          <div class="flex flex-wrap items-center gap-1 mt-0.5">
            <span class="px-1.5 py-0.5 rounded-md font-mono text-[10px] font-extrabold ${p.isOfflineTemp ? 'bg-amber-200 text-amber-950' : 'bg-indigo-100 text-indigo-800'}">
              ${escapeHtml(p.id)}
            </span>
            <span class="text-[10px] font-extrabold ${(p.bankedFreePlays || 0) > 0 ? 'text-amber-700' : 'text-indigo-700'}">
              ${p.stamps || 0}/9${(p.bankedFreePlays || 0) > 0 ? ` • ${p.bankedFreePlays} Free` : ''}
            </span>
            ${p.pendingOfflineCount > 0 ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[9px] font-black">${p.pendingOfflineCount} Queued</span>` : ''}
          </div>
        </div>
      </div>
      <div class="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 flex-shrink-0">
        <button type="button" onclick="quickStampFromList('${safeId}')" ${state.busy ? 'disabled' : ''}
          class="px-2.5 py-1.5 rounded-xl vr-gradient text-white text-[11px] font-black shadow-sm whitespace-nowrap flex items-center gap-1">
          ${ICONS.bolt}<span>+1 Stamp</span>
        </button>
        <button type="button" onclick="selectPlayerFromList('${safeId}')"
          class="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-bold whitespace-nowrap">
          Open
        </button>
      </div>
    </div>
  `;
}

function renderStaffPortal(root, nav, badge, subtitle) {
  if (badge) {
    badge.textContent = 'Staff Booth';
    badge.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200';
  }

  if (!state.staffProfile) {
    if (subtitle) subtitle.textContent = 'Staff Authentication Required';
    nav.classList.add('hidden');
    root.innerHTML = renderMinimalLogin('Staff Booth Sign In', 'staff');
    return;
  }

  if (subtitle) subtitle.textContent = `${state.staffProfile.displayName} (${state.staffProfile.staffId}) • v10`;
  const allPlayers = getSortedBoothPlayers();
  const offlineCreatedPlayers = allPlayers.filter(p => p.isOfflineTemp);

  nav.classList.remove('hidden');
  nav.innerHTML = `
    <div class="max-w-md mx-auto grid grid-cols-5 gap-0.5 px-1 pt-1.5">
      ${[
      ['SCAN', 'Scan', ICONS.qr],
      ['PLAYERS', offlineCreatedPlayers.length > 0 ? `Players (${offlineCreatedPlayers.length})` : 'Players', ICONS.users],
      ['REGISTER', 'Register', ICONS.userPlus],
      ['SHIFT', 'Shift', ICONS.history]
    ].map(([tab, label, icon]) => `
        <button onclick="switchStaffTab('${tab}')"
          class="flex flex-col items-center py-1.5 rounded-xl text-[10px] font-bold transition ${state.staffTab === tab ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
      }">
          ${icon}<span class="mt-0.5 truncate max-w-full">${label}</span>
        </button>
      `).join('')}
      <button onclick="handleSignOut()" class="flex flex-col items-center py-1.5 rounded-xl text-[10px] font-bold text-rose-600">
        ${ICONS.logout}<span class="mt-0.5 truncate max-w-full">Sign Out</span>
      </button>
    </div>
  `;

  if (state.staffTab === 'PLAYERS') {
    const q = String(state.staffPlayersSearch || '').trim().toLowerCase();
    const filter = state.staffPlayersFilter || 'ALL';
    const pendingCount = allPlayers.filter(p => p.pendingOfflineCount > 0).length;
    const filtered = allPlayers.filter(p => {
      if (filter === 'OFFLINE_CREATED' && !p.isOfflineTemp) return false;
      if (filter === 'PENDING' && !(p.pendingOfflineCount > 0)) return false;
      if (!q) return true;
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.mobile || '').toLowerCase().includes(q) ||
        String(p.id || '').toLowerCase().includes(q)
      );
    });

    root.innerHTML = `
      <div class="max-w-lg mx-auto space-y-4">
        ${renderStaffOfflineBar()}

        <div class="app-card rounded-3xl p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-black text-slate-900">Booth Players List</h2>
              <p class="text-[11px] text-slate-500">Select any player or tap +1 Stamp directly offline.</p>
            </div>
            <button type="button" onclick="switchStaffTab('REGISTER')"
              class="px-3 py-1.5 rounded-xl vr-gradient text-white text-xs font-extrabold whitespace-nowrap">
              + New Player
            </button>
          </div>

          <input id="staff-players-search" type="text" value="${escapeHtml(state.staffPlayersSearch)}"
            oninput="state.staffPlayersSearch=this.value; render(); setTimeout(()=>{const el=document.getElementById('staff-players-search'); if(el){el.focus(); el.setSelectionRange(el.value.length, el.value.length);}},0);"
            placeholder="Filter by name, phone number, or ID..."
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white" />

          <div class="grid grid-cols-3 gap-1.5">
            <button type="button" onclick="state.staffPlayersFilter='ALL'; render();"
              class="py-1.5 px-2 rounded-xl text-[11px] font-extrabold border ${filter === 'ALL' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200'}">
              All (${allPlayers.length})
            </button>
            <button type="button" onclick="state.staffPlayersFilter='OFFLINE_CREATED'; render();"
              class="py-1.5 px-2 rounded-xl text-[11px] font-extrabold border ${filter === 'OFFLINE_CREATED' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-50 text-slate-600 border-slate-200'}">
              Offline (${offlineCreatedPlayers.length})
            </button>
            <button type="button" onclick="state.staffPlayersFilter='PENDING'; render();"
              class="py-1.5 px-2 rounded-xl text-[11px] font-extrabold border ${filter === 'PENDING' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}">
              Queued (${pendingCount})
            </button>
          </div>

          ${filtered.length === 0 ? `
            <p class="text-xs text-slate-500 text-center py-6">
              ${allPlayers.length === 0 ? 'No players cached yet. Tap Sync Cache online or register walk-in players.' : 'No players match your filter.'}
            </p>
          ` : `
            <div class="space-y-2.5">
              ${filtered.map(p => renderOfflinePlayerRow(p)).join('')}
            </div>
          `}
        </div>
      </div>
    `;
    return;
  }

  if (state.staffTab === 'REGISTER') {
    root.innerHTML = `
      <div class="max-w-lg mx-auto space-y-4">
        ${renderStaffOfflineBar()}
        ${renderRegistrationForm(false)}
        ${offlineCreatedPlayers.length > 0 ? `
          <div class="app-card rounded-3xl p-4 space-y-3 border border-amber-200 bg-amber-50/30">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-black text-slate-900">Offline Created Players (${offlineCreatedPlayers.length})</h3>
                <p class="text-[11px] text-slate-500">Tap +1 Stamp anytime while they play, or keep registering more.</p>
              </div>
              <button type="button" onclick="switchStaffTab('PLAYERS')" class="text-xs font-extrabold text-indigo-600 whitespace-nowrap">View All</button>
            </div>
            <div class="space-y-2">
              ${offlineCreatedPlayers.map(p => renderOfflinePlayerRow(p)).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    return;
  }

  if (state.staffTab === 'SHIFT') {
    if (!state.shiftLoaded && navigator.onLine && !state.isOffline) loadStaffShiftTxns();
    root.innerHTML = `
      <div class="max-w-lg mx-auto space-y-4">
        ${renderStaffOfflineBar()}

        ${state.offlineQueue.length > 0 ? `
          <div class="app-card rounded-3xl p-5 space-y-3 border border-amber-200 bg-amber-50/40">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-black text-amber-950">Pending Offline Queue (${state.offlineQueue.length})</h2>
              ${!state.isOffline ? `
                <button onclick="syncOfflineQueue()" ${state.offlineSyncing ? 'disabled' : ''}
                  class="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs font-black">
                  ${state.offlineSyncing ? 'Syncing...' : 'Sync All Now'}
                </button>
              ` : `<span class="text-[11px] font-bold text-amber-800">Waiting for signal</span>`}
            </div>
            <div class="space-y-2">
              ${state.offlineQueue.map(q => `
                <div class="flex items-center justify-between gap-2 bg-white border border-amber-200 rounded-2xl p-3">
                  <div class="min-w-0">
                    <p class="text-xs font-extrabold text-slate-900 truncate">
                      ${escapeHtml(q.type === 'REGISTER_OFFLINE' ? q.name : q.customerName)}
                      <span class="font-mono text-indigo-600">(${escapeHtml(q.type === 'REGISTER_OFFLINE' ? q.tempId : q.customerId)})</span>
                    </p>
                    <p class="text-[11px] text-slate-500">
                      ${escapeHtml(q.type)} • ${escapeHtml(q.type === 'REGISTER_OFFLINE' ? 'New Player Walk-in' : q.delta)} • ${escapeHtml(formatShortTime(q.createdAt))}
                    </p>
                  </div>
                  <button onclick="cancelOfflineQueueItem('${escapeHtml(escapeJsArg(q.queueId))}')"
                    class="px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-[11px] font-extrabold flex-shrink-0">
                    Remove
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="app-card rounded-3xl p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-black text-slate-900">My Shift Activity</h2>
            <button onclick="loadStaffShiftTxns(true)" class="text-xs font-bold text-indigo-600">Refresh</button>
          </div>
          ${state.shiftTxns.length === 0 ? `<p class="text-xs text-slate-500 text-center py-6">No transactions recorded in recent shift.</p>` : `
            <div class="space-y-2">
              ${state.shiftTxns.map(t => `
                <div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3 ${t.undone ? 'opacity-60' : ''}">
                  <div class="min-w-0">
                    <p class="text-xs font-extrabold text-slate-900 truncate">
                      ${escapeHtml(t.customerName)} <span class="font-mono text-indigo-600">(${escapeHtml(t.customerId)})</span>
                    </p>
                    <p class="text-[11px] text-slate-500">
                      ${escapeHtml(t.type)} • ${escapeHtml(t.delta)} • ${escapeHtml(formatShortTime(t.time))}
                      ${t.undone ? ' • UNDONE' : ''}
                    </p>
                  </div>
                  ${!t.undone && (t.type === 'PAID_PLAY' || t.type === 'FREE_REDEEMED') ? `
                    <button onclick="promptUndoTransaction('${escapeHtml(t.id)}')"
                      class="px-2.5 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 text-[11px] font-extrabold flex items-center gap-1 flex-shrink-0">
                      ${ICONS.undo}<span>Undo</span>
                    </button>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
    return;
  }

  // Staff SCAN Tab
  const c = state.scannedCustomer;
  const isVerified = Boolean(state.verifiedToken);
  const scanAlert = state.staffScanAlert;

  root.innerHTML = `
    ${scanAlert ? `
      <div class="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 animate-pop">
        <div class="max-w-sm w-full bg-white rounded-3xl p-5 shadow-2xl border-2 border-indigo-500 text-center space-y-3.5">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase tracking-wider">
              Card #${scanAlert.personIndex}${scanAlert.totalOnMobile > 1 ? ` of ${scanAlert.totalOnMobile} Family` : ''}
            </span>
            <span class="text-[10px] font-bold text-slate-400">Auto-closes in 3s</span>
          </div>
          <img src="${scanAlert.customer.photo || makeDefaultAvatar(scanAlert.customer.name)}" alt="${escapeHtml(scanAlert.customer.name)}"
            class="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-200 mx-auto shadow-sm" />
          <div class="space-y-1">
            <p class="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
              This card is #${scanAlert.personIndex} Person ID
            </p>
            <h3 class="text-xl font-black text-slate-900">${escapeHtml(scanAlert.customer.name)}</h3>
            <p class="inline-block px-3 py-1 rounded-xl bg-amber-300 text-slate-950 font-mono text-sm font-black">
              ${escapeHtml(scanAlert.customer.id)}
            </p>
            <p class="text-xs font-mono font-bold text-slate-600 pt-0.5">${escapeHtml(scanAlert.customer.mobile || '')}</p>
          </div>
          <button type="button" onclick="dismissStaffScanAlert()"
            class="w-full py-3 rounded-2xl vr-gradient text-white font-black text-sm shadow-md">
            Verify &amp; Give Stamp
          </button>
        </div>
      </div>
    ` : ''}
    <div class="max-w-lg mx-auto space-y-4">
      ${renderStaffOfflineBar()}
      <div class="app-card rounded-3xl p-5 space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-xs font-extrabold uppercase text-slate-500">1. Scan QR or Find Member</span>
        <button onclick="toggleCameraQRScanner()"
          class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold ${state.qrScannerRunning ? 'bg-rose-600 text-white' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
    }">
          ${ICONS.camera}<span>${state.qrScannerRunning ? 'Stop Camera' : 'Scan QR'}</span>
        </button>
      </div>

      ${state.qrScannerRunning ? `
          <div class="rounded-2xl overflow-hidden border-2 border-indigo-500 bg-black">
            <div id="qr-reader" class="w-full"></div>
          </div>
        ` : ''}

      <div class="flex gap-2">
        <input id="staff-search-input" type="text" value="${escapeHtml(c ? c.id : 'PDVR-')}"
          oninput="formatLoyaltyInput(this)"
          onkeydown="if(event.key==='Enter') lookupCustomerForStaff()"
          placeholder="Member ID or Mobile"
          class="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-mono font-bold focus:outline-none focus:border-indigo-500 focus:bg-white" />
        <button onclick="lookupCustomerForStaff()" ${state.busy ? 'disabled' : ''}
          class="px-5 py-3 rounded-xl bg-slate-900 text-white font-black text-sm">
          Find
        </button>
      </div>
    </div>

      ${c ? `
        <div class="app-card rounded-3xl p-5 space-y-4 animate-pop">
          <div class="flex items-center gap-4 border-b border-slate-200 pb-4">
            <img src="${c.photo}" alt="${escapeHtml(c.name)}" class="w-24 h-24 rounded-2xl object-cover border-2 border-indigo-200 bg-slate-100 flex-shrink-0" />
            <div class="min-w-0 space-y-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 font-mono text-xs font-extrabold text-indigo-700">${escapeHtml(c.id)}</span>
                ${c.pendingOfflineCount > 0 ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-black text-amber-900">${c.pendingOfflineCount} Pending Sync</span>` : ''}
              </div>
              <h3 class="text-lg font-black text-slate-900 truncate">${escapeHtml(c.name)}</h3>
              <p class="text-xs font-mono text-slate-500">${escapeHtml(maskMobile(c.mobile))}</p>
              <p class="text-xs font-extrabold ${(c.bankedFreePlays || 0) > 0 ? 'text-amber-600' : 'text-indigo-600'}">
                Stamps: ${c.stamps || 0}/9 ${(c.bankedFreePlays || 0) > 0 ? `• ${c.bankedFreePlays} Free Play(s) Ready` : ''}
              </p>
            </div>
          </div>

          <div>
            <p class="text-xs font-extrabold text-slate-500 uppercase mb-2">2. Verify Player Photo</p>
            <div class="grid grid-cols-2 gap-2.5">
              <button onclick="verifyCustomerPhoto()"
                class="py-3 rounded-2xl font-extrabold text-sm border flex items-center justify-center gap-1.5 ${isVerified ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
      }">
                ${ICONS.check}<span>Verify</span>
              </button>
              <button onclick="rejectCustomerPhoto()"
                class="py-3 rounded-2xl font-extrabold text-sm border flex items-center justify-center gap-1.5 ${state.rejected ? 'bg-rose-600 text-white border-rose-600' : 'bg-rose-50 text-rose-700 border-rose-200'
      }">
                ${ICONS.x}<span>Reject</span>
              </button>
            </div>
          </div>

          <div class="${isVerified ? '' : 'opacity-40 pointer-events-none'} transition space-y-2">
            <p class="text-xs font-extrabold text-slate-500 uppercase">3. Record Session</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button onclick="addPaidStamp()" ${state.busy ? 'disabled' : ''}
                class="py-3.5 rounded-2xl vr-gradient text-white font-black text-sm shadow-md flex items-center justify-center gap-1.5">
                ${ICONS.bolt}<span>Add +1 Paid Play Stamp</span>
              </button>
              <button onclick="redeemFreePlay()" ${(c.bankedFreePlays || 0) > 0 && !state.busy ? '' : 'disabled'}
                class="py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-1.5 ${(c.bankedFreePlays || 0) > 0 ? 'bg-amber-400 text-slate-950 shadow-md' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
      }">
                ${ICONS.gift}<span>Redeem Free Play</span>
              </button>
            </div>
          </div>
        </div>
      ` : `
        ${state.staffSearchMatches.length > 0 ? `
          <div class="app-card rounded-3xl p-4 space-y-3 border border-indigo-200 bg-indigo-50/40">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-black text-slate-900">Multiple Players Found (${state.staffSearchMatches.length})</h3>
                <p class="text-[11px] text-slate-500">Same phone family pass — tap +1 Stamp or Open for the child playing now.</p>
              </div>
              <button type="button" onclick="state.staffSearchMatches=[]; render();" class="text-xs font-bold text-slate-500 whitespace-nowrap">Clear</button>
            </div>
            <div class="space-y-2">
              ${state.staffSearchMatches.map(p => renderOfflinePlayerRow(p)).join('')}
            </div>
          </div>
        ` : ''}
        ${offlineCreatedPlayers.length > 0 ? `
          <div class="app-card rounded-3xl p-4 space-y-3 border border-amber-200 bg-amber-50/30">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-black text-slate-900">Offline Created Players (${offlineCreatedPlayers.length})</h3>
                <p class="text-[11px] text-slate-500">Tap +1 Stamp directly when their turn finishes.</p>
              </div>
              <button type="button" onclick="switchStaffTab('PLAYERS')" class="text-xs font-extrabold text-indigo-600 whitespace-nowrap">All Players</button>
            </div>
            <div class="space-y-2">
              ${offlineCreatedPlayers.slice(0, 6).map(p => renderOfflinePlayerRow(p)).join('')}
            </div>
          </div>
        ` : state.staffSearchMatches.length === 0 ? `
          <div class="app-card rounded-3xl p-8 text-center text-slate-500">
            <p class="text-sm font-bold text-slate-800">Ready to Scan</p>
            <p class="text-xs mt-1">Scan a player's QR code, enter Member ID / Mobile above, or pick from the Players tab.</p>
          </div>
        ` : ''}
      `}
    </div>
  `;
}

window.switchStaffTab = async (tab) => {
  await stopCameraScanner();
  state.staffTab = tab;
  render();
  if ((tab === 'PLAYERS' || tab === 'SCAN') && navigator.onLine && !state.isOffline && (Date.now() - (state.staffLastAutoSyncMs || 0) > 15000)) {
    window.syncBoothDirectory?.(true);
  }
};

function renderAdminPortal(root, nav, badge, subtitle) {
  if (badge) {
    badge.textContent = 'Admin HQ';
    badge.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200';
  }

  if (!state.staffProfile || state.staffProfile.role !== 'admin') {
    if (subtitle) subtitle.textContent = 'Admin Authentication Required';
    nav.classList.add('hidden');
    root.innerHTML = renderMinimalLogin('Admin HQ Sign In', 'admin');
    return;
  }

  if (subtitle) subtitle.textContent = `${state.staffProfile.displayName} • Management • v10`;
  nav.classList.remove('hidden');
  nav.innerHTML = `
    <div class="max-w-2xl mx-auto grid grid-cols-6 gap-0.5 px-1.5 pt-1.5">
      ${[
      ['OVERVIEW', 'Reports', ICONS.chart],
      ['MEMBERS', 'Members', ICONS.users],
      ['STAFF', 'Staff', ICONS.shield],
      ['ACTIVITY', 'Activity', ICONS.history],
      ['USAGE', 'Usage', ICONS.gauge],
      ['SETTINGS', 'Setup', ICONS.settings]
    ].map(([tab, label, icon]) => `
        <button onclick="switchAdminTab('${tab}')"
          class="flex flex-col items-center py-1.5 rounded-xl text-[10px] font-bold transition ${state.adminTab === tab ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
      }">
          ${icon}<span class="mt-0.5">${label}</span>
        </button>
      `).join('')}
    </div>
  `;

  if (state.adminTab === 'OVERVIEW') {
    if (!state.adminOverviewLoaded) loadAdminOverview();
    const s = state.adminSummary || { totalMembers: 0, totalPaidPlays: 0, totalFreeRedeemed: 0, totalReferralBonuses: 0 };
    const daily = state.adminDaily || [];
    const todayStats = daily[daily.length - 1] || { paidPlays: 0, newSignups: 0, freeRedeemed: 0 };
    const maxBar = Math.max(1, ...daily.map(d => d.paidPlays || 0));
    const price = state.defaultPlayPrice || 0;
    const weekPlays = daily.reduce((acc, d) => acc + (d.paidPlays || 0), 0);

    root.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-black text-slate-900">Business Overview</h2>
          <button onclick="loadAdminOverview(true)" class="text-xs font-bold text-indigo-600">Refresh</button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="app-card rounded-2xl p-4">
            <p class="text-[11px] font-bold text-slate-500">Total Members</p>
            <p class="text-2xl font-black text-slate-900 mt-1">${s.totalMembers}</p>
          </div>
          <div class="app-card rounded-2xl p-4">
            <p class="text-[11px] font-bold text-slate-500">Paid Plays (Today / All)</p>
            <p class="text-2xl font-black text-indigo-600 mt-1">${todayStats.paidPlays} <span class="text-sm text-slate-400">/ ${s.totalPaidPlays}</span></p>
          </div>
          <div class="app-card rounded-2xl p-4">
            <p class="text-[11px] font-bold text-slate-500">Free Plays Redeemed</p>
            <p class="text-2xl font-black text-amber-600 mt-1">${s.totalFreeRedeemed}</p>
          </div>
          <div class="app-card rounded-2xl p-4">
            <p class="text-[11px] font-bold text-slate-500">${price > 0 ? 'Weekly Est. Revenue' : 'Referral Bonuses'}</p>
            <p class="text-2xl font-black text-emerald-600 mt-1">${price > 0 ? (weekPlays * price) : s.totalReferralBonuses}</p>
          </div>
        </div>

        <div class="app-card rounded-3xl p-5 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-black text-slate-900">Last 7 Days Paid Plays</h3>
              <p class="text-xs text-slate-500">${weekPlays} plays this week • ${daily.reduce((a, d) => a + (d.newSignups || 0), 0)} new signups</p>
            </div>
            ${price > 0 ? `<span class="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Today: ${todayStats.paidPlays * price}</span>` : ''}
          </div>
          <div class="grid grid-cols-7 gap-2 items-end h-32 pt-4">
            ${daily.map(d => {
      const pct = Math.round(((d.paidPlays || 0) / maxBar) * 100);
      return `
                <div class="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span class="text-[10px] font-extrabold text-slate-700">${d.paidPlays || 0}</span>
                  <div class="w-full bg-slate-100 rounded-t-xl flex items-end h-20 overflow-hidden">
                    <div class="w-full vr-gradient rounded-t-xl" style="height:${Math.max(8, pct)}%"></div>
                  </div>
                  <span class="text-[10px] font-bold text-slate-500">${escapeHtml(d.label)}</span>
                </div>
              `;
    }).join('')}
          </div>
        </div>

        <div class="app-card rounded-3xl p-5 space-y-3">
          <div class="flex items-center gap-2 text-slate-900">
            ${ICONS.trophy}<h3 class="text-sm font-black">Top Referrers Leaderboard</h3>
          </div>
          ${state.adminLeaderboard.length === 0 ? `<p class="text-xs text-slate-500">No qualified referrals yet.</p>` : `
            <div class="space-y-2">
              ${state.adminLeaderboard.map((c, idx) => `
                <div class="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl p-3">
                  <div class="flex items-center gap-3">
                    <span class="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center">${idx + 1}</span>
                    <div>
                      <p class="text-xs font-extrabold text-slate-900">${escapeHtml(c.name)} <span class="font-mono text-indigo-600">(${escapeHtml(c.id)})</span></p>
                      <p class="text-[11px] text-slate-500">${c.paidPlays || 0} plays</p>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold">${c.qualifiedReferrals || 0} Ref</span>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
    return;
  }

  if (state.adminTab === 'MEMBERS') {
    if (!state.adminMembersLoaded) window.loadAdminMembers(true);
    root.innerHTML = `
      <div class="space-y-4">
        <form onsubmit="searchAdminMembers(event)" class="app-card rounded-3xl p-4 flex gap-2">
          <input id="admin-member-search" type="text" value="${escapeHtml(state.adminMembersSearch)}" placeholder="First, middle, last name, phone, or ID"
            class="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          <button type="submit" class="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold flex items-center gap-1">
            ${ICONS.search}<span>Find</span>
          </button>
          ${state.adminMembersMode === 'SEARCH' ? `<button type="button" onclick="state.adminMembersSearch=''; loadAdminMembers(true);" class="px-3 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">All</button>` : ''}
        </form>

        <div class="app-card rounded-3xl p-4 space-y-2.5">
          <div class="flex items-center justify-between px-1">
            <h3 class="text-sm font-black text-slate-900">Members (${state.adminMembers.length})</h3>
            <button onclick="openModal(renderRegistrationForm(false))" class="text-xs font-extrabold text-indigo-600">+ Add Member</button>
          </div>
          ${state.adminMembers.length === 0 ? `<p class="text-xs text-slate-500 text-center py-6">No members found.</p>` : `
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              ${state.adminMembers.map(c => `
                <div class="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2 min-w-0">
                  <div class="flex items-start justify-between gap-1.5">
                    <img onclick="viewCustomerDetailAdmin('${escapeHtml(c.id)}')" src="${c.photo}" class="w-10 h-10 rounded-xl object-cover bg-slate-200 flex-shrink-0 cursor-pointer border border-white shadow-sm" />
                    <div class="flex items-center gap-1 flex-shrink-0">
                      <button onclick="openEditCustomerModal('${escapeHtml(escapeJsArg(c.id))}')" class="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700" title="Edit">${ICONS.edit}</button>
                      <button onclick="confirmDeleteCustomer('${escapeHtml(escapeJsArg(c.id))}', '${escapeHtml(escapeJsArg(c.name))}')" class="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600" title="Delete">${ICONS.trash}</button>
                    </div>
                  </div>
                  <div onclick="viewCustomerDetailAdmin('${escapeHtml(c.id)}')" class="min-w-0 cursor-pointer space-y-0.5">
                    <p class="text-[11px] font-mono font-black text-indigo-700 truncate">${escapeHtml(c.id)}</p>
                    <p class="text-xs font-extrabold text-slate-900 truncate">${escapeHtml(c.name)}</p>
                    <p class="text-[11px] font-mono text-slate-600 truncate">${escapeHtml(c.mobile)}</p>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-slate-200/80">
                    <span class="px-1.5 py-0.5 rounded-md bg-amber-100 border border-amber-200 text-amber-900 font-mono text-[10px] font-black">
                      PIN: ${escapeHtml(c.passPin || '—')}
                    </span>
                    <span class="text-[10px] font-extrabold text-slate-700">
                      ${c.stamps || 0}/9${(c.bankedFreePlays || 0) > 0 ? ` • ${c.bankedFreePlays}F` : ''}
                    </span>
                  </div>
                </div>
              `).join('')}
            </div>
          `}

          ${state.adminMembersCursor ? `
            <button onclick="loadAdminMembers(false)" class="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold">
              Load More Members
            </button>
          ` : ''}
        </div>
      </div>
    `;
    return;
  }

  if (state.adminTab === 'STAFF') {
    if (!state.adminStaffLoaded) window.loadAdminStaff(true);
    root.innerHTML = `
      <div class="space-y-4">
        <form onsubmit="createStaffAccount(event)" class="app-card rounded-3xl p-5 space-y-3">
          <h3 class="text-sm font-black text-slate-900">Create Staff Login</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input id="new-staff-id" type="text" required placeholder="Staff User ID (e.g. staff01)" class="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
            <input id="new-staff-name" type="text" required placeholder="Display Name" class="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
            <input id="new-staff-pw" type="password" required minlength="4" placeholder="PIN (min 4 chars)" class="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
          </div>
          <button type="submit" ${state.busy ? 'disabled' : ''} class="w-full py-3 rounded-2xl vr-gradient text-white font-extrabold text-sm">
            ${state.busy ? 'Creating...' : 'Create Staff Account'}
          </button>
        </form>

        <div class="app-card rounded-3xl p-4 space-y-3">
          <h3 class="text-sm font-black text-slate-900">Active Accounts (${state.adminStaffList.length})</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            ${state.adminStaffList.map(st => `
              <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-col justify-between gap-2 min-w-0">
                <div class="space-y-1 min-w-0">
                  <div class="flex items-center justify-between gap-1">
                    <span class="px-1.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 font-mono text-[10px] font-black text-indigo-700 truncate">${escapeHtml(st.staffId)}</span>
                    <span class="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold flex-shrink-0 ${st.role === 'admin' ? 'bg-amber-100 text-amber-800' : (st.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600')}">
                      ${st.role === 'admin' ? 'OWNER' : (st.active ? 'ACTIVE' : 'OFF')}
                    </span>
                  </div>
                  <p class="text-xs font-extrabold text-slate-900 truncate">${escapeHtml(st.displayName)}</p>
                  <p class="inline-block px-1.5 py-0.5 rounded-md bg-amber-100 border border-amber-200 text-amber-900 font-mono text-[10px] font-black">
                    PIN: ${escapeHtml(st.passPin || '—')}
                  </p>
                </div>
                ${st.role !== 'admin' ? `
                  <div class="flex items-center gap-1.5 pt-1 border-t border-slate-200/80">
                    <button onclick="toggleStaffActive('${escapeHtml(st.uid)}', ${Boolean(st.active)})"
                      class="flex-1 py-1 rounded-lg text-[10px] font-extrabold border ${st.active ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}">
                      ${st.active ? 'Disable' : 'Enable'}
                    </button>
                    <button onclick="deleteStaffRecord('${escapeHtml(st.uid)}', '${escapeHtml(st.staffId)}')"
                      class="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600">
                      ${ICONS.trash}
                    </button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (state.adminTab === 'USAGE') {
    if (!state.adminOverviewLoaded) loadAdminOverview();
    const s = state.adminSummary || { totalMembers: 0, totalPaidPlays: 0, totalFreeRedeemed: 0, totalReferralBonuses: 0 };
    const daily = state.adminDaily || [];
    const todayStats = daily[daily.length - 1] || { paidPlays: 0, newSignups: 0, freeRedeemed: 0 };
    const devUsage = getDeviceUsageToday();
    const estStallReadsToday = Math.max(
      devUsage.reads,
      (todayStats.newSignups || 0) * 3 + (todayStats.paidPlays || 0) * 3 + (todayStats.freeRedeemed || 0) * 2
    );
    const estStallWritesToday = Math.max(
      devUsage.writes,
      (todayStats.newSignups || 0) * 4 + (todayStats.paidPlays || 0) * 4 + (todayStats.freeRedeemed || 0) * 3
    );
    const readPct = Math.min(100, ((estStallReadsToday / 50000) * 100)).toFixed(2);
    const writePct = Math.min(100, ((estStallWritesToday / 20000) * 100)).toFixed(2);
    const estStorageMB = (((s.totalMembers || 0) * 22) / 1024).toFixed(2);
    const storagePct = Math.min(100, ((Number(estStorageMB) / 1024) * 100)).toFixed(2);
    const fbUsageUrl = activeFirebaseConfig?.projectId
      ? `https://console.firebase.google.com/project/${activeFirebaseConfig.projectId}/usage`
      : 'https://console.firebase.google.com/';

    root.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h2 class="text-base font-black text-slate-900">Firebase Free Tier Usage (Spark Plan)</h2>
            <p class="text-xs text-slate-500">Live quota tracking &amp; call optimization summary.</p>
          </div>
          <a href="${escapeHtml(fbUsageUrl)}" target="_blank" rel="noopener"
            class="px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-extrabold flex-shrink-0">
            Console Meter
          </a>
        </div>

        <div class="app-card rounded-3xl p-5 space-y-4">
          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
            <div class="flex justify-between text-xs font-extrabold">
              <span class="text-slate-700">Estimated Stall Reads Today</span>
              <span class="text-indigo-700">${estStallReadsToday.toLocaleString()} / 50,000 (${readPct}%)</span>
            </div>
            <div class="h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div class="h-full vr-gradient rounded-full" style="width:${Math.max(2, Math.min(100, Number(readPct)))}%"></div>
            </div>
            <p class="text-[11px] text-slate-500">Tracked on this browser today: <strong>${devUsage.reads}</strong> reads</p>
          </div>

          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
            <div class="flex justify-between text-xs font-extrabold">
              <span class="text-slate-700">Estimated Stall Writes Today</span>
              <span class="text-emerald-700">${estStallWritesToday.toLocaleString()} / 20,000 (${writePct}%)</span>
            </div>
            <div class="h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-500 rounded-full" style="width:${Math.max(2, Math.min(100, Number(writePct)))}%"></div>
            </div>
            <p class="text-[11px] text-slate-500">Tracked on this browser today: <strong>${devUsage.writes}</strong> writes</p>
          </div>

          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
            <div class="flex justify-between text-xs font-extrabold">
              <span class="text-slate-700">Estimated Firestore Storage</span>
              <span class="text-amber-700">${estStorageMB} MB / 1,024 MB (${storagePct}%)</span>
            </div>
            <div class="h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div class="h-full bg-amber-400 rounded-full" style="width:${Math.max(2, Math.min(100, Number(storagePct)))}%"></div>
            </div>
            <p class="text-[11px] text-slate-500">Based on ${s.totalMembers} member(s) with ~22 KB compressed photo + history.</p>
          </div>
        </div>

        <div class="app-card rounded-3xl p-5 space-y-2.5">
          <h3 class="text-sm font-black text-slate-900">Built-In Quota Optimizations</h3>
          <ul class="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
            <li><strong>Persistent Offline Cache:</strong> Repeated views of unchanged docs use IndexedDB (0 reads).</li>
            <li><strong>Single-Doc Customer Sync:</strong> Customer cards embed history &amp; notifications (1 read on open).</li>
            <li><strong>Past-Day Summary Cache:</strong> Past 6 daily report docs cache locally so refreshes read only today.</li>
            <li><strong>Staff Session Cache:</strong> Re-scanning a player during the same shift reuses cached data.</li>
          </ul>
        </div>
      </div>
    `;
    return;
  }

  if (state.adminTab === 'ACTIVITY') {
    if (!state.adminTxnsLoaded) window.loadAdminTxns(true);
    const staffCounts = {};
    state.adminTxns.filter(t => !t.undone && (t.type === 'PAID_PLAY' || t.type === 'FREE_REDEEMED')).forEach(t => {
      const key = t.staffId || 'UNKNOWN';
      if (!staffCounts[key]) staffCounts[key] = { name: t.staffName || key, paid: 0, free: 0 };
      if (t.type === 'PAID_PLAY') staffCounts[key].paid += 1;
      else staffCounts[key].free += 1;
    });
    const staffSummaryRows = Object.entries(staffCounts);

    // Group transactions by Loyalty Card (customerId) for collapsible card view
    const groupedMap = new Map();
    state.adminTxns.forEach(t => {
      const cid = t.customerId || 'UNKNOWN';
      if (!groupedMap.has(cid)) {
        groupedMap.set(cid, {
          customerId: cid,
          customerName: t.customerName || cid,
          latestTime: t.time,
          paidCount: 0,
          freeCount: 0,
          txns: []
        });
      }
      const g = groupedMap.get(cid);
      g.txns.push(t);
      if (!t.undone && t.type === 'PAID_PLAY') g.paidCount += 1;
      if (!t.undone && t.type === 'FREE_REDEEMED') g.freeCount += 1;
    });
    const cardGroups = Array.from(groupedMap.values());

    root.innerHTML = `
      <div class="space-y-4">
        ${staffSummaryRows.length > 0 ? `
          <div class="app-card rounded-3xl p-5 space-y-2.5">
            <h3 class="text-sm font-black text-slate-900">Staff-Wise Activity (Loaded Window)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${staffSummaryRows.map(([sid, info]) => `
                <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between">
                  <div>
                    <p class="text-xs font-extrabold text-slate-900">${escapeHtml(info.name)}</p>
                    <p class="text-[11px] font-mono text-slate-500">${escapeHtml(sid)}</p>
                  </div>
                  <div class="text-right text-xs font-bold">
                    <span class="text-indigo-600">${info.paid} Paid</span>
                    <span class="text-slate-300 mx-1">•</span>
                    <span class="text-amber-600">${info.free} Free</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="app-card rounded-3xl p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-black text-slate-900">Loyalty Card Transactions (${cardGroups.length} Cards)</h3>
              <p class="text-[11px] text-slate-500">Tap any loyalty card to expand or collapse its transactions.</p>
            </div>
            <div class="flex items-center gap-2 text-xs font-bold">
              <button onclick="setAllActivityCards(true)" class="text-slate-500 hover:text-slate-800">Expand All</button>
              <span class="text-slate-300">•</span>
              <button onclick="setAllActivityCards(false)" class="text-slate-500 hover:text-slate-800">Collapse All</button>
              <span class="text-slate-300">•</span>
              <button onclick="loadAdminTxns(true)" class="text-indigo-600">Refresh</button>
            </div>
          </div>
          ${cardGroups.length === 0 ? `<p class="text-xs text-slate-500 text-center py-6">No transactions recorded yet.</p>` : `
            <div class="space-y-2.5">
              ${cardGroups.map(g => {
      const isOpen = Boolean(state.expandedActivityCards[g.customerId]);
      return `
                  <div class="rounded-2xl border ${isOpen ? 'border-indigo-300 bg-indigo-50/20' : 'border-slate-200 bg-slate-50'} overflow-hidden">
                    <button type="button" onclick="toggleActivityCard('${escapeHtml(escapeJsArg(g.customerId))}')"
                      class="w-full p-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-100/70 transition">
                      <div class="min-w-0">
                        <p class="text-xs font-black text-slate-900 truncate">
                          ${escapeHtml(g.customerName)} <span class="font-mono text-indigo-600">(${escapeHtml(g.customerId)})</span>
                        </p>
                        <p class="text-[11px] text-slate-500 mt-0.5">
                          ${g.txns.length} event(s) • ${g.paidCount} Paid • ${g.freeCount} Free • Last: ${escapeHtml(formatShortTime(g.latestTime))}
                        </p>
                      </div>
                      <span class="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 transition-transform ${isOpen ? 'rotate-180' : ''}">
                        ${ICONS.chevronDown}
                      </span>
                    </button>
                    ${isOpen ? `
                      <div class="px-3.5 pb-3.5 space-y-2 border-t border-slate-200/80 pt-2.5 bg-white">
                        ${g.txns.map(t => `
                          <div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 ${t.undone ? 'opacity-60' : ''}">
                            <div class="min-w-0">
                              <p class="text-xs font-extrabold text-slate-900">
                                ${escapeHtml(t.type)} <span class="text-indigo-600 font-bold">(${escapeHtml(t.delta)})</span>
                              </p>
                              <p class="text-[11px] text-slate-500">
                                Staff: ${escapeHtml(t.staffId)} • ${escapeHtml(formatShortTime(t.time))}${t.undone ? ' • UNDONE' : ''}
                              </p>
                            </div>
                            ${!t.undone && (t.type === 'PAID_PLAY' || t.type === 'FREE_REDEEMED') ? `
                              <button onclick="promptUndoTransaction('${escapeHtml(escapeJsArg(t.id))}')"
                                class="px-2.5 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 text-[11px] font-extrabold flex items-center gap-1 flex-shrink-0">
                                ${ICONS.undo}<span>Undo</span>
                              </button>
                            ` : ''}
                          </div>
                        `).join('')}
                      </div>
                    ` : ''}
                  </div>
                `;
    }).join('')}
            </div>
            ${state.adminTxnsCursor ? `<button onclick="loadAdminTxns(false)" class="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold">Load More Transactions</button>` : ''}
          `}
        </div>
      </div>
    `;
    return;
  }

  // SETTINGS / QR / BACKUP
  const customerUrl = getPortalUrl('');
  const staffUrl = getPortalUrl('staff');
  const adminUrl = getPortalUrl('admin');
  renderRealQR('qr-portal-customer', customerUrl, 180);
  renderRealQR('qr-portal-staff', staffUrl, 180);

  root.innerHTML = `
    <div class="space-y-4">
      <div class="app-card rounded-3xl p-5 space-y-4">
        <div>
          <h3 class="text-sm font-black text-slate-900">Separate App Links &amp; Stall QR Codes</h3>
          <p class="text-xs text-slate-500 mt-0.5">On iPhone Safari or Android Chrome, open each link below and tap <strong>Add to Home Screen</strong> to install 3 separate apps.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-2.5">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-700">1. CUSTOMER APP</span>
            <div id="qr-portal-customer" class="flex justify-center bg-white p-2 rounded-xl border border-slate-200 w-fit mx-auto"></div>
            <button onclick="copyText('${escapeHtml(escapeJsArg(customerUrl))}', 'Customer App Link')" class="w-full py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold">Copy Customer Link</button>
          </div>
          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-2.5">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-700">2. STAFF BOOTH APP</span>
            <div id="qr-portal-staff" class="flex justify-center bg-white p-2 rounded-xl border border-slate-200 w-fit mx-auto"></div>
            <button onclick="copyText('${escapeHtml(escapeJsArg(staffUrl))}', 'Staff App Link')" class="w-full py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold">Copy Staff Link</button>
          </div>
          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-2.5 flex flex-col justify-between">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 w-fit mx-auto">3. ADMIN HQ APP</span>
            <p class="text-[11px] text-slate-600 leading-relaxed">Open <code>admin.html</code> on your iPhone/Android and tap <strong>Add to Home Screen</strong> to install your dedicated Admin app.</p>
            <button onclick="copyText('${escapeHtml(escapeJsArg(adminUrl))}', 'Admin App Link')" class="w-full py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold">Copy Admin Link</button>
          </div>
        </div>
        <button onclick="window.print()" class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold no-print">Print QR Codes</button>
      </div>

      <form onsubmit="saveAdminSettings(event)" class="app-card rounded-3xl p-5 space-y-3">
        <h3 class="text-sm font-black text-slate-900">Revenue Calculation (Optional)</h3>
        <p class="text-xs text-slate-500">Set an optional average play price to estimate daily/weekly revenue in Reports without slowing down Staff.</p>
        <div class="flex gap-2">
          <input id="setting-price" type="number" min="0" value="${Number(state.defaultPlayPrice || 0)}" class="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
          <button type="submit" class="px-5 py-2.5 rounded-xl vr-gradient text-white text-xs font-extrabold">Save</button>
        </div>
      </form>

      <div class="app-card rounded-3xl p-5 space-y-3">
        <h3 class="text-sm font-black text-slate-900">Data Backup (Export & Import)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button onclick="exportDataBackup('CSV')" class="py-3 rounded-2xl bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5">
            ${ICONS.download}<span>Export CSV</span>
          </button>
          <button onclick="exportDataBackup('JSON')" class="py-3 rounded-2xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5">
            ${ICONS.download}<span>Export JSON</span>
          </button>
          <label class="py-3 rounded-2xl bg-slate-100 border border-slate-300 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
            ${ICONS.upload}<span>Import JSON</span>
            <input type="file" accept=".json" onchange="handleImportJSON(this)" class="hidden" />
          </label>
        </div>
      </div>

      <div class="app-card rounded-3xl p-5 space-y-3 border-rose-200">
        <div>
          <h3 class="text-sm font-black text-rose-700">Danger Zone — Clear All Data</h3>
          <p class="text-xs text-slate-500 mt-0.5">Delete all customer passes, stamps, referrals, and activity history to start fresh (Admin &amp; Staff logins stay safe).</p>
        </div>
        <button type="button" onclick="promptClearAllData()" ${state.busy ? 'disabled' : ''}
          class="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition">
          ${ICONS.trash}<span>Clear All Customer &amp; Activity Data</span>
        </button>
      </div>

      <button onclick="handleSignOut()" class="w-full py-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-extrabold text-sm flex items-center justify-center gap-2">
        ${ICONS.logout}<span>Sign Out of Admin HQ</span>
      </button>
    </div>
  `;
}

window.switchAdminTab = (tab) => {
  state.adminTab = tab;
  render();
};

window.toggleActivityCard = (customerId) => {
  state.expandedActivityCards[customerId] = !state.expandedActivityCards[customerId];
  render();
};

window.setAllActivityCards = (expand) => {
  if (!expand) {
    state.expandedActivityCards = {};
  } else {
    state.adminTxns.forEach(t => {
      if (t.customerId) state.expandedActivityCards[t.customerId] = true;
    });
  }
  render();
};

window.openLargeQRModal = (memberId, memberName) => {
  const directPassUrl = getPortalUrl(`member=${memberId}`);
  openModal(`
    <div class="text-center space-y-4">
      <div class="flex items-center justify-between">
        <div class="text-left">
          <h3 class="text-base font-black text-slate-900">${escapeHtml(memberName)}</h3>
          <p class="text-xs font-mono text-indigo-600 font-bold">${escapeHtml(memberId)}</p>
        </div>
        <button onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <div class="bg-white p-4 rounded-2xl border-2 border-slate-200 w-fit mx-auto shadow-sm">
        <div id="qr-large-modal" class="flex items-center justify-center"></div>
      </div>
      <p class="text-xs text-slate-500">Hold steady in front of the Staff Booth camera to scan.</p>
    </div>
  `);
  renderRealQR('qr-large-modal', directPassUrl, 240);
};

// =========================================================================
// 15. MAIN RENDER CONTROLLER
// =========================================================================
window.render = () => {
  const root = document.getElementById('app-root');
  const nav = document.getElementById('bottom-nav');
  const badge = document.getElementById('portal-badge');
  const subtitle = document.getElementById('header-subtitle');

  if (!activeFirebaseConfig) {
    nav.classList.add('hidden');
    root.innerHTML = renderFirebaseNotConfigured();
    return;
  }

  if (!state.authReady) {
    nav.classList.add('hidden');
    root.innerHTML = `<div class="max-w-sm mx-auto app-card rounded-3xl p-8 text-center mt-10 text-sm font-bold text-slate-500">Connecting...</div>`;
    return;
  }

  if (state.role === 'STAFF') return renderStaffPortal(root, nav, badge, subtitle);
  if (state.role === 'ADMIN') return renderAdminPortal(root, nav, badge, subtitle);
  return renderCustomerPortal(root, nav, badge, subtitle);
};

// Expose helpers needed by inline DOM handlers
window.state = state;
window.closeModal = closeModal;
window.openModal = openModal;
window.formatLoyaltyInput = formatLoyaltyInput;
window.loadAdminOverview = loadAdminOverview;
window.loadAdminTxns = window.loadAdminTxns;
window.loadStaffShiftTxns = loadStaffShiftTxns;
window.renderRegistrationForm = renderRegistrationForm;

render();
