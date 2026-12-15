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
  DEFAULT_VR_GAMES,
  BADGE_CATALOG,
  CHALLENGE_TYPE_META,
  getWeekKey,
  getMonthKey,
  getCurrentWeekDateRange,
  isChallengeActiveOnDay,
  collectCustomerUniqueGames,
  computeUpdatedBadges,
  getBadgeProgressList,
  buildCommunityProfilePayload,
  rankLeaderboard,
  evaluateChallengeOnPlay
} from './community-helpers.js?v=11';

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
  target: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  medal: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>`,
  compass: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  flame: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  crown: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20l-2-10-4.5 4L12 5l-3.5 7L4 8z"/><line x1="2" y1="21" x2="22" y2="21"/></svg>`
};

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
  const s = String(m || '');
  return s.length >= 6 ? `${s.slice(0, 2)}XXXX${s.slice(-4)}` : '******';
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
  customerTab: resolvedMember ? 'CARD' : 'REGISTER', // 'CARD' | 'CHALLENGES' | 'COMMUNITY' | 'REWARDS' | 'HISTORY' | 'REFERRALS' | 'LEADERBOARD' | 'ACHIEVEMENTS' | 'REGISTER'
  communitySubTab: 'LEADERBOARD',  // 'LEADERBOARD' | 'REFERRALS' | 'ACHIEVEMENTS'
  rewardsSubTab: 'REWARDS',        // 'REWARDS' | 'HISTORY'
  customerPassId: resolvedMember || '',
  activeCustomer: null,
  pendingReferrals: [],
  pendingReferralsLoadedFor: '',
  regPhoto: '',
  regRefCode: refParam || '',
  customerUnsub: null,

  // VR Community & Challenges state
  vrGames: [...DEFAULT_VR_GAMES],
  vrGamesLoaded: false,
  vrGamesLoading: false,
  challenges: [],
  challengesLoaded: false,
  challengesLoading: false,
  myChallengeProgress: {},
  myChallengeProgressLoadedFor: '',
  myChallengeProgressLoading: false,
  communityProfiles: [],
  communityLoadedAt: 0,
  communityLoading: false,
  leaderboardPeriod: 'WEEKLY',     // 'WEEKLY' | 'MONTHLY'
  leaderboardCategory: 'TOP_GAMERS', // 'TOP_GAMERS' | 'MOST_ACTIVE' | 'REFERRAL_CHAMPIONS'

  // Staff state
  staffTab: 'SCAN',                // 'SCAN' | 'REGISTER' | 'SHIFT'
  scannedCustomer: null,
  staffLookupCache: {},
  verifiedToken: null,
  rejected: false,
  qrScannerRunning: false,
  shiftTxns: [],
  shiftLoaded: false,
  staffSelectedGame: '',
  staffScoreInput: '',
  staffBeatGame: false,
  pendingPlayRequestId: null,
  pendingRedeemRequestId: null,

  // Admin state
  adminTab: 'OVERVIEW',            // 'OVERVIEW' | 'MEMBERS' | 'CHALLENGES' | 'STAFF' | 'ACTIVITY' | 'USAGE' | 'SETTINGS'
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
  adminChallengeFilter: 'PENDING_APPROVAL',
  adminChallengeProgressList: [],
  adminChallengeProgressLoaded: false,
  adminChallengeProgressLoading: false,
  editingChallengeId: null,

  // Busy lock
  busy: false
};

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
    navigator.serviceWorker.register('./sw.js?v=11', { updateViaCache: 'none' }).then(reg => {
      reg.update().catch(() => { });
    }).catch(() => { });
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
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
          await window.lookupCustomerForStaff(extracted);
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

async function loadStaffProfile(user) {
  if (!user || user.isAnonymous || (user.email && user.email.endsWith('@customer.pdvr.local'))) {
    state.staffProfile = null;
    return null;
  }
  try {
    const snap = await trackedGetDoc(doc(db, 'staffUsers', user.uid));
    if (!snap.exists()) {
      state.staffProfile = null;
      return null;
    }
    const data = snap.data();
    if (!data.active) {
      await signOut(auth);
      state.staffProfile = null;
      showToast('error', 'Account Disabled', 'This account has been deactivated by Admin.');
      return null;
    }
    state.staffProfile = data;
    return data;
  } catch {
    state.staffProfile = null;
    return null;
  }
}

if (auth) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      // Maintain anonymous auth session for customer rules & setup check
      try {
        state.authError = '';
        await signInAnonymously(auth);
      } catch (err) {
        const msg = String(err?.message || err?.code || '');
        state.authError = msg.includes('referer') || msg.includes('403')
          ? 'Firebase blocked this URL (403). Check Google Cloud API key Website Restrictions (add this domain) and ensure Anonymous + Email/Password are enabled in Firebase Authentication.'
          : `Firebase Auth error: ${msg}`;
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
    if (state.role === 'ADMIN') {
      await checkSetupFlag();
    }
    await loadStaffProfile(user);

    const isCustomerSession = !user.isAnonymous && user.email && user.email.endsWith('@customer.pdvr.local');
    if (state.role === 'CUSTOMER') {
      if (isCustomerSession) {
        if (!state.customerPassId) {
          try {
            const mapSnap = await trackedGetDoc(doc(db, 'customerUidMap', user.uid));
            if (mapSnap.exists()) state.customerPassId = mapSnap.data().memberId;
          } catch { }
        }
        if (state.customerPassId) {
          subscribeToCustomerCard(state.customerPassId);
        }
      } else {
        // Anonymous visitor cannot read any customer card until signed in with Mobile + PIN
        state.activeCustomer = null;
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
  const ref = doc(db, 'customers', memberId);
  state.customerUnsub = onSnapshot(ref, (snap) => {
    trackFirebaseOps(1, 0);
    if (snap.exists()) {
      state.activeCustomer = snap.data();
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
// 9B. VR COMMUNITY, CHALLENGES, GAMES & LEADERBOARD DATA LOADERS
// =========================================================================
async function loadVrGames(force = false) {
  if (!db || !state.authUser || state.vrGamesLoading) return;
  if (state.vrGamesLoaded && !force) return;
  state.vrGamesLoading = true;
  try {
    const snaps = await trackedGetDocs(collection(db, 'vrGames'));
    const rows = snaps.docs.map(d => d.data()).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    state.vrGames = rows.length > 0 ? rows : [...DEFAULT_VR_GAMES];
    state.vrGamesLoaded = true;
    render();
  } catch {
    state.vrGamesLoaded = true;
  } finally {
    state.vrGamesLoading = false;
  }
}

async function loadChallenges(force = false) {
  if (!db || !state.authUser || state.challengesLoading) return;
  if (state.challengesLoaded && !force) return;
  state.challengesLoading = true;
  try {
    const snaps = await trackedGetDocs(collection(db, 'challenges'));
    const rows = snaps.docs.map(d => d.data()).sort((a, b) => {
      if (Boolean(b.active) !== Boolean(a.active)) return b.active ? 1 : -1;
      return String(b.endDate || '').localeCompare(String(a.endDate || ''));
    });
    state.challenges = rows;
    state.challengesLoaded = true;
    render();
  } catch {
    state.challengesLoaded = true;
  } finally {
    state.challengesLoading = false;
  }
}

async function loadMyChallengeProgress(memberId, force = false) {
  if (!db || !memberId || !state.authUser || state.authUser.isAnonymous || state.myChallengeProgressLoading) return;
  if (state.myChallengeProgressLoadedFor === memberId && !force) return;
  state.myChallengeProgressLoading = true;
  try {
    const snaps = await trackedGetDocs(query(collection(db, 'challengeProgress'), where('ownerUid', '==', state.authUser.uid)));
    const map = {};
    snaps.docs.forEach(d => {
      const p = d.data();
      if (p.challengeId) map[p.challengeId] = p;
    });
    state.myChallengeProgress = map;
    state.myChallengeProgressLoadedFor = memberId;
    render();
  } catch {
    state.myChallengeProgressLoadedFor = memberId;
  } finally {
    state.myChallengeProgressLoading = false;
  }
}

async function loadCommunityProfiles(force = false) {
  if (!db || !state.authUser || state.communityLoading) return;
  const nowMs = Date.now();
  if (!force && state.communityLoadedAt && (nowMs - state.communityLoadedAt < 120000)) return;
  state.communityLoading = true;
  try {
    const snaps = await trackedGetDocs(query(collection(db, 'communityProfiles'), limit(200)));
    state.communityProfiles = snaps.docs.map(d => d.data());
    state.communityLoadedAt = nowMs;
    render();
  } catch {
    state.communityLoadedAt = nowMs;
  } finally {
    state.communityLoading = false;
  }
}

async function loadAdminChallengeProgress(force = false) {
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin' || state.adminChallengeProgressLoading) return;
  if (state.adminChallengeProgressLoaded && !force) return;
  state.adminChallengeProgressLoading = true;
  try {
    const snaps = await trackedGetDocs(query(collection(db, 'challengeProgress'), orderBy('updatedAt', 'desc'), limit(120)));
    state.adminChallengeProgressList = snaps.docs.map(d => d.data());
    state.adminChallengeProgressLoaded = true;
    render();
  } catch {
    state.adminChallengeProgressLoaded = true;
  } finally {
    state.adminChallengeProgressLoading = false;
  }
}

function getActiveVrGamesList() {
  const list = (state.vrGames && state.vrGames.length > 0 ? state.vrGames : DEFAULT_VR_GAMES).filter(g => g.active !== false);
  return list.length > 0 ? list : DEFAULT_VR_GAMES;
}

window.openChallengeSubmitModal = (challengeId) => {
  const ch = state.challenges.find(c => c.id === challengeId);
  const cust = state.activeCustomer;
  if (!ch || !cust) return;
  const existing = state.myChallengeProgress[challengeId];

  openModal(`
    <form onsubmit="submitChallengeClaim(event, '${escapeHtml(escapeJsArg(challengeId))}')" class="space-y-4">
      <div class="flex items-start justify-between gap-2">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
            Challenge Claim
          </span>
          <h3 class="text-base font-black text-slate-900 mt-1">${escapeHtml(ch.title)}</h3>
        </div>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <p class="text-xs text-slate-600 leading-relaxed">
        ${escapeHtml(ch.description || '')}${ch.targetGame ? ` Game: <strong>${escapeHtml(ch.targetGame)}</strong>.` : ''}${ch.targetScore ? ` Target score: <strong>${Number(ch.targetScore).toLocaleString()}</strong>.` : ''}
      </p>
      ${ch.targetScore !== null && ch.targetScore !== undefined ? `
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Achieved Score ${ch.targetScore > 0 ? `(Target: ${Number(ch.targetScore).toLocaleString()})` : '(Optional)'}</label>
          <input id="claim-score-input" type="number" min="0" value="${existing?.submittedScore ?? existing?.bestScore ?? ''}" placeholder="Enter your game score"
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-indigo-500" />
        </div>
      ` : ''}
      <label class="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3 cursor-pointer">
        <input id="claim-beat-input" type="checkbox" ${existing?.beatAchieved ? 'checked' : ''} class="w-4 h-4 accent-indigo-600" />
        <span class="text-xs font-bold text-slate-800">I beat the game / completed the target requirement</span>
      </label>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Booth / Verification Note *</label>
        <input id="claim-note-input" type="text" required maxlength="180" value="${escapeHtml(existing?.proofNote || '')}" placeholder="e.g. Played at Booth 2 with staff Rahul"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
      </div>
      <p class="text-[11px] text-slate-500">Admin verifies and approves all challenge rewards before stamps or special rewards are credited.</p>
      <div class="grid grid-cols-2 gap-2.5">
        <button type="button" onclick="closeModal()" class="py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm">Cancel</button>
        <button type="submit" ${state.busy ? 'disabled' : ''} class="py-3 rounded-2xl vr-gradient text-white font-extrabold text-sm">Submit Claim</button>
      </div>
    </form>
  `);
};

window.submitChallengeClaim = async (e, challengeId) => {
  e.preventDefault();
  const cust = state.activeCustomer;
  const ch = state.challenges.find(c => c.id === challengeId);
  if (!db || !cust || !ch || !state.authUser || state.busy) return;

  const scoreEl = document.getElementById('claim-score-input');
  const rawScore = scoreEl ? scoreEl.value.trim() : '';
  const submittedScore = rawScore !== '' ? Math.max(0, Number(rawScore) || 0) : null;
  const beatAchieved = Boolean(document.getElementById('claim-beat-input')?.checked);
  const proofNote = (document.getElementById('claim-note-input')?.value || '').trim();

  if (!proofNote) return showToast('error', 'Note Required', 'Add a short booth/verification note for Admin review.');

  const progressId = `${challengeId}_${cust.id}`;
  const existing = state.myChallengeProgress[challengeId];
  if (existing?.rewardGranted || existing?.status === 'APPROVED') {
    closeModal();
    return showToast('info', 'Already Approved', 'You have already been rewarded for this challenge.');
  }

  state.busy = true;
  closeModal();
  render();

  try {
    const nowIso = new Date().toISOString();
    const ref = doc(db, 'challengeProgress', progressId);

    if (existing) {
      await trackedUpdateDoc(ref, {
        proofNote: proofNote.slice(0, 200),
        submittedScore,
        beatAchieved,
        status: 'PENDING_APPROVAL',
        submittedAt: nowIso,
        updatedAt: nowIso
      });
    } else {
      await trackedSetDoc(ref, {
        id: progressId,
        challengeId: ch.id,
        challengeTitle: ch.title,
        memberId: cust.id,
        ownerUid: state.authUser.uid,
        memberName: cust.name,
        type: ch.type,
        progressCount: beatAchieved || submittedScore !== null ? 1 : 0,
        targetCount: Number(ch.targetCount || 1),
        uniqueGames: [],
        bestScore: submittedScore,
        beatAchieved,
        qualifiedReferralIds: [],
        proofNote: proofNote.slice(0, 200),
        submittedScore,
        status: 'PENDING_APPROVAL',
        rewardGranted: false,
        rewardType: ch.rewardType || 'STAMP',
        rewardLabel: ch.rewardLabel || '+1 Bonus Stamp',
        submittedAt: nowIso,
        reviewedAt: null,
        reviewedBy: null,
        reviewNote: null,
        updatedAt: nowIso
      });
    }

    await loadMyChallengeProgress(cust.id, true);
    showToast('success', 'Submitted for Approval', 'Admin will review your challenge completion and award your reward.');
  } catch (err) {
    showToast('error', 'Submit Failed', err.message || 'Could not submit challenge claim.');
  } finally {
    state.busy = false;
    render();
  }
};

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

async function findCustomerByIdOrMobile(rawQuery) {
  const clean = normalizeMemberOrMobile(rawQuery);
  if (!clean) return null;

  if (clean.startsWith('PDVR-')) {
    const snap = await trackedGetDoc(doc(db, 'customers', clean));
    if (snap.exists()) return snap.data();
  }

  const digits = clean.replace(/\D/g, '');
  if (digits.length >= 10) {
    const q = query(collection(db, 'customers'), where('mobile', '==', digits), limit(1));
    const snaps = await trackedGetDocs(q);
    if (!snaps.empty) return snaps.docs[0].data();
  }
  return null;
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

  state.busy = true;
  render();

  try {
    // 1. Resolve optional referrer safely via public referralCodes (zero personal data exposed)
    let referrerId = null;
    if (refClean) {
      if (refClean.startsWith('PDVR-')) {
        const refCodeSnap = await trackedGetDoc(doc(db, 'referralCodes', refClean));
        if (refCodeSnap.exists()) referrerId = refClean;
      } else if (state.staffProfile) {
        const refCust = await findCustomerByIdOrMobile(refClean);
        if (refCust) referrerId = refCust.id;
      }
      if (!referrerId) {
        showToast('error', 'Referrer Not Found', `No member found matching "${refClean}".`);
        return;
      }
    }

    // 2. Create Customer Auth account (Mobile + Pass PIN) for database-enforced card ownership
    const custEmail = toInternalEmail(mobile, 'customer');
    let ownerUid = '';
    try {
      if (isSelfRegister) {
        const cred = await createUserWithEmailAndPassword(auth, custEmail, toInternalPin(pin));
        ownerUid = cred.user.uid;
      } else {
        const cred = await createUserWithEmailAndPassword(secondaryAuth, custEmail, toInternalPin(pin));
        ownerUid = cred.user.uid;
        await signOut(secondaryAuth);
      }
    } catch (authErr) {
      if (authErr?.code === 'auth/email-already-in-use') {
        // If Admin previously deleted this member from Firestore, allow re-registering when the owner verifies their original PIN
        let recoveredOrphanUid = '';
        if (isSelfRegister) {
          try {
            const existingCred = await signInWithEmailAndPassword(auth, custEmail, toInternalPin(pin));
            const mapSnap = await trackedGetDoc(doc(db, 'customerUidMap', existingCred.user.uid));
            if (!mapSnap.exists()) {
              recoveredOrphanUid = existingCred.user.uid;
            }
          } catch { }
        }
        if (recoveredOrphanUid) {
          ownerUid = recoveredOrphanUid;
        } else {
          if (isSelfRegister) {
            state.customerTab = 'CARD';
            showToast('info', 'Number Already Registered', 'Sign in under My Card using your Mobile Number and 4-digit PIN.');
          } else {
            showToast('error', 'Already Registered', 'A pass already exists for this mobile number (or deleted user must self-register with original PIN).');
          }
          return;
        }
      } else {
        throw authErr;
      }
    }

    // 3. Atomic transaction for Member ID + Customer + UID Map + Referral Code + Daily Stats
    const nowIso = new Date().toISOString();
    const dayKey = getDayKey();
    let createdId = '';

    await runTransaction(db, async (tx) => {
      const counterRef = doc(db, 'counters', 'main');
      const counterSnap = await tx.get(counterRef);
      const nextNum = counterSnap.exists() ? Number(counterSnap.data().nextMemberNumber) : 1001;
      createdId = `PDVR-${nextNum}`;

      const newCustomer = {
        id: createdId,
        ownerUid,
        name,
        nameLower: name.toLowerCase(),
        mobile,
        photo: state.regPhoto,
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
        badges: [],
        specialRewards: [],
        challengesCompleted: 0,
        weeklyStats: { weekKey: getWeekKey(), plays: 0, uniqueGames: [], referrals: 0 },
        monthlyStats: { monthKey: getMonthKey(), plays: 0, referrals: 0 },
        unreadPopups: isSelfRegister ? [{
          id: 'POP-WELCOME',
          iconType: 'gift',
          badge: 'PASS READY',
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

      tx.set(doc(db, 'customers', createdId), newCustomer);
      tx.set(doc(db, 'communityProfiles', createdId), buildCommunityProfilePayload(newCustomer, null, { nowIso }));
      tx.set(doc(db, 'customerUidMap', ownerUid), {
        uid: ownerUid,
        memberId: createdId,
        createdAt: nowIso
      });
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

    state.regPhoto = '';
    state.regRefCode = '';
    state.adminAllMembersCache = null;
    state.adminMembersLoaded = false;
    state.adminOverviewLoaded = false;
    trackFirebaseOps(referrerId ? 2 : 1, referrerId ? 7 : 6);

    if (isSelfRegister) {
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
      showToast('success', 'Player Registered', `${name} (${createdId}) created and ready to verify.`);
    }
  } catch (err) {
    showToast('error', 'Registration Failed', err.message || 'Please try again.');
  } finally {
    state.busy = false;
    render();
  }
};

window.customerSignIn = async (e) => {
  e.preventDefault();
  if (!db || !auth || state.busy) return;
  const mobile = document.getElementById('cust-login-mobile').value.replace(/\D/g, '');
  const pin = document.getElementById('cust-login-pin').value.trim();
  if (mobile.length < 10) return showToast('error', 'Invalid Mobile', 'Enter your registered 10-digit mobile number.');
  if (pin.length < 4) return showToast('error', 'PIN Required', 'Enter your 4-digit Pass PIN.');

  state.busy = true;
  render();
  try {
    const cred = await signInWithEmailAndPassword(auth, toInternalEmail(mobile, 'customer'), toInternalPin(pin));
    const mapSnap = await trackedGetDoc(doc(db, 'customerUidMap', cred.user.uid));
    if (!mapSnap.exists()) {
      await signOut(auth);
      return showToast('error', 'Pass Not Found', 'No loyalty pass linked to this mobile number.');
    }
    const memberId = mapSnap.data().memberId;
    state.customerPassId = memberId;
    state.customerTab = 'CARD';
    state.pendingReferralsLoadedFor = '';
    safeReplaceUrl(`member=${memberId}`);
    subscribeToCustomerCard(memberId);
  } catch {
    showToast('error', 'Sign In Failed', 'Incorrect Mobile Number or Pass PIN.');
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
  state.pendingReferrals = [];
  state.pendingReferralsLoadedFor = '';
  state.myChallengeProgress = {};
  state.myChallengeProgressLoadedFor = '';
  try { localStorage.removeItem('pdvr_last_member_id'); } catch { }
  try { await signOut(auth); } catch { }
  safeReplaceUrl('');
  render();
};

// =========================================================================
// 11. STAFF ACTIONS (Lookup, Verify, Stamp + Referral Qualification, Redeem, Undo)
// =========================================================================
window.lookupCustomerForStaff = async (overrideQuery, bypassCache = false) => {
  if (!db || state.busy) return;
  const qVal = overrideQuery || document.getElementById('staff-search-input')?.value || '';
  if (!qVal.trim()) return showToast('error', 'Enter ID or Mobile', 'Scan QR or type Member ID / mobile number.');

  const cacheKey = normalizeMemberOrMobile(qVal);
  if (!bypassCache && cacheKey && state.staffLookupCache[cacheKey]) {
    state.scannedCustomer = state.staffLookupCache[cacheKey];
    state.verifiedToken = null;
    state.rejected = false;
    render();
    return;
  }

  state.busy = true;
  render();
  try {
    const found = await findCustomerByIdOrMobile(qVal);
    if (!found) {
      state.scannedCustomer = null;
      state.verifiedToken = null;
      state.rejected = false;
      showToast('error', 'Not Found', `No member matches "${qVal.trim()}".`);
    } else {
      state.staffLookupCache[found.id] = found;
      if (found.mobile) state.staffLookupCache[found.mobile] = found;
      state.scannedCustomer = found;
      state.verifiedToken = null;
      state.rejected = false;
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
  state.pendingPlayRequestId = 'REQ-PLAY-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  state.pendingRedeemRequestId = 'REQ-RED-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  state.rejected = false;
  showToast('success', 'Customer Verified', 'Photo confirmed. Stamp & Redeem unlocked.');
  render();
};

window.rejectCustomerPhoto = () => {
  const rejectedName = state.scannedCustomer?.name || 'Player';
  state.verifiedToken = null;
  state.pendingPlayRequestId = null;
  state.pendingRedeemRequestId = null;
  state.staffSelectedGame = '';
  state.staffScoreInput = '';
  state.staffBeatGame = false;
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

function updatePeriodicStatsMap(prevStats, keyField, keyValue, addPlays, addGame, addRefs) {
  const same = prevStats && prevStats[keyField] === keyValue;
  const plays = (same ? Number(prevStats.plays || 0) : 0) + addPlays;
  const referrals = (same ? Number(prevStats.referrals || 0) : 0) + addRefs;
  if (keyField === 'weekKey') {
    const games = same && Array.isArray(prevStats.uniqueGames) ? [...prevStats.uniqueGames] : [];
    if (addGame && !games.some(g => g.toLowerCase() === addGame.toLowerCase()) && games.length < 50) {
      games.push(addGame);
    }
    return { weekKey: keyValue, plays, uniqueGames: games, referrals };
  }
  return { monthKey: keyValue, plays, referrals };
}

window.addPaidStamp = async () => {
  if (!state.verifiedToken || !state.scannedCustomer || !state.staffProfile || state.busy) {
    return showToast('error', 'Verification Needed', 'Verify customer photo first.');
  }

  state.busy = true;
  render();

  const staff = state.staffProfile;
  const custId = state.scannedCustomer.id;
  const now = new Date();
  const nowIso = now.toISOString();
  const dayKey = getDayKey(now);
  const weekKey = getWeekKey(now);
  const monthKey = getMonthKey(now);
  const requestId = state.pendingPlayRequestId || ('REQ-PLAY-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase());
  state.pendingPlayRequestId = requestId;

  const gameName = String(state.staffSelectedGame || '').trim() || 'VR Arena Session';
  const rawScore = String(state.staffScoreInput ?? '').trim();
  const score = rawScore !== '' && !Number.isNaN(Number(rawScore)) ? Math.max(0, Number(rawScore)) : null;
  const beatGame = Boolean(state.staffBeatGame);
  const txnId = 'TXN-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  let bonusInfo = '';
  let challengeNotice = '';

  try {
    if (!state.challengesLoaded) {
      await loadChallenges(true);
    }
    const activeChallenges = (state.challenges || []).filter(ch => isChallengeActiveOnDay(ch, dayKey));

    let updatedCustomerSnapshot = null;
    let createdMainTxn = null;
    let extraWriteOps = 0;

    await runTransaction(db, async (tx) => {
      // 1. ALL READS FIRST (Firestore transaction requirement)
      const reqRef = doc(db, 'processedRequests', requestId);
      const custRef = doc(db, 'customers', custId);
      const custCommRef = doc(db, 'communityProfiles', custId);

      const [reqSnap, custSnap, custCommSnap] = await Promise.all([
        tx.get(reqRef),
        tx.get(custRef),
        tx.get(custCommRef)
      ]);
      if (reqSnap.exists()) throw new Error('This play was already recorded (duplicate prevented).');
      if (!custSnap.exists()) throw new Error('Customer record no longer exists.');
      const cust = custSnap.data();

      const custChallengeEntries = [];
      for (const ch of activeChallenges) {
        if (ch.type === 'UNIQUE_GAMES' || ch.type === 'GAME_SCORE_OR_BEAT') {
          const pRef = doc(db, 'challengeProgress', `${ch.id}_${custId}`);
          const pSnap = await tx.get(pRef);
          custChallengeEntries.push({ ch, pRef, existing: pSnap.exists() ? pSnap.data() : null });
        }
      }

      let referrerRef = null;
      let referrer = null;
      let refCommRef = null;
      let refCommData = null;
      const refChallengeEntries = [];

      if (cust.referredBy && !cust.referredByRewarded) {
        referrerRef = doc(db, 'customers', cust.referredBy);
        refCommRef = doc(db, 'communityProfiles', cust.referredBy);
        const [refSnap, rcSnap] = await Promise.all([tx.get(referrerRef), tx.get(refCommRef)]);
        if (refSnap.exists()) {
          referrer = refSnap.data();
          refCommData = rcSnap.exists() ? rcSnap.data() : null;
          for (const ch of activeChallenges) {
            if (ch.type === 'REFERRALS_WEEK') {
              const pRef = doc(db, 'challengeProgress', `${ch.id}_${referrer.id}`);
              const pSnap = await tx.get(pRef);
              refChallengeEntries.push({ ch, pRef, existing: pSnap.exists() ? pSnap.data() : null });
            }
          }
        }
      }

      // 2. COMPUTE CUSTOMER STAMP + CHALLENGES + BADGES
      let runningStamps = cust.stamps || 0;
      let runningBanked = cust.bankedFreePlays || 0;
      let nextCounters = applyStampsToAccount(runningStamps, runningBanked, 1);
      const mainStampChange = nextCounters.stamps - runningStamps;
      const mainBankedChange = nextCounters.bankedFreePlays - runningBanked;
      runningStamps = nextCounters.stamps;
      runningBanked = nextCounters.bankedFreePlays;

      const prevCustCycleCount = Number(cust.cycleRefCount || 0);
      const prevCustCycleClaimed = Boolean(cust.cycleRefClaimed);
      let nextCustCycleCount = mainBankedChange > 0 ? 0 : prevCustCycleCount;
      let nextCustCycleClaimed = mainBankedChange > 0 ? false : prevCustCycleClaimed;

      const customerPopups = [...(cust.unreadPopups || [])];
      if (mainBankedChange > 0) {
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
          title: `+1 Stamp (${runningStamps}/9)`,
          message: `Recorded ${gameName}${score !== null ? ` (Score: ${score.toLocaleString()})` : ''}. ${9 - runningStamps} more stamp(s) until your next FREE VR play.`,
          createdAt: nowIso
        });
      }

      let nextCustHistory = [{
        id: txnId,
        type: 'PAID_PLAY',
        delta: mainBankedChange > 0 ? '+1 Stamp (Free Play Unlocked)' : '+1 Stamp',
        stampsAfter: runningStamps,
        staffId: staff.staffId,
        staffName: staff.displayName,
        time: nowIso,
        gameName,
        score,
        beatGame,
        note: score !== null ? `Score: ${score.toLocaleString()}` : ''
      }, ...(cust.recentHistory || [])];

      let nextCustSpecialRewards = [...(cust.specialRewards || [])];
      let nextCustChallengesCompleted = Number(cust.challengesCompleted || 0);
      let totalChallengeBonusCount = 0;
      let custBonusStampsEarned = 0;

      const challengeWrites = [];
      for (const entry of custChallengeEntries) {
        const evalRes = evaluateChallengeOnPlay({
          challenge: entry.ch,
          existingProgress: entry.existing,
          cust,
          gameName,
          score,
          beatGame,
          nowIso
        });
        if (evalRes.changed) {
          challengeWrites.push({ pRef: entry.pRef, data: evalRes.nextProgress });
          if (evalRes.shouldAutoReward) {
            nextCustChallengesCompleted += 1;
            totalChallengeBonusCount += 1;
            if (entry.ch.rewardType === 'SPECIAL_REWARD') {
              const rId = 'RWD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
              nextCustSpecialRewards.unshift({
                id: rId,
                title: entry.ch.rewardLabel || entry.ch.title,
                challengeId: entry.ch.id,
                status: 'AVAILABLE',
                issuedAt: nowIso,
                redeemedAt: null,
                redeemedBy: null
              });
              nextCustHistory.unshift({
                id: 'CHAL-' + rId,
                type: 'CHALLENGE_BONUS',
                delta: `Reward: ${entry.ch.rewardLabel}`,
                stampsAfter: runningStamps,
                staffId: 'SYSTEM',
                staffName: 'Weekly Challenge',
                time: nowIso,
                challengeId: entry.ch.id,
                note: entry.ch.title
              });
              customerPopups.push({
                id: 'POP-CH-' + Date.now(),
                iconType: 'gift',
                badge: 'CHALLENGE COMPLETED',
                title: entry.ch.title,
                message: `You unlocked: ${entry.ch.rewardLabel}! Check My Rewards to redeem at the booth.`,
                createdAt: nowIso
              });
              challengeNotice += ` Challenge unlocked: ${entry.ch.rewardLabel}!`;
            } else {
              const grantStamps = Math.max(1, Number(entry.ch.rewardStamps || 1));
              const beforeStamps = runningStamps;
              const beforeBanked = runningBanked;
              const chRes = applyStampsToAccount(runningStamps, runningBanked, grantStamps);
              runningStamps = chRes.stamps;
              runningBanked = chRes.bankedFreePlays;
              custBonusStampsEarned += grantStamps;
              if (runningBanked > beforeBanked) {
                nextCustCycleCount = 0;
                nextCustCycleClaimed = false;
              }
              const chTxnId = 'TXN-CH-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
              nextCustHistory.unshift({
                id: chTxnId,
                type: 'CHALLENGE_BONUS',
                delta: `+${grantStamps} Bonus Stamp (${entry.ch.title})`,
                stampsAfter: runningStamps,
                staffId: 'SYSTEM',
                staffName: 'Weekly Challenge',
                time: nowIso,
                challengeId: entry.ch.id,
                note: entry.ch.title
              });
              challengeWrites.push({
                txnRef: doc(db, 'transactions', chTxnId),
                txnData: {
                  id: chTxnId,
                  customerId: cust.id,
                  customerName: cust.name,
                  type: 'CHALLENGE_BONUS',
                  delta: `+${grantStamps} Stamp (${entry.ch.title})`,
                  stampChange: runningStamps - beforeStamps,
                  bankedChange: runningBanked - beforeBanked,
                  staffId: staff.staffId,
                  staffName: staff.displayName,
                  time: nowIso,
                  dayKey,
                  undone: false,
                  undoneBy: null,
                  undoReason: null,
                  qualifiedReferrerId: null,
                  challengeId: entry.ch.id,
                  note: entry.ch.title
                }
              });
              customerPopups.push({
                id: 'POP-CH-' + Date.now(),
                iconType: 'gift',
                badge: 'CHALLENGE COMPLETED',
                title: entry.ch.title,
                message: `Awesome! You earned +${grantStamps} bonus stamp(s) for completing ${entry.ch.title}!`,
                createdAt: nowIso
              });
              challengeNotice += ` +${grantStamps} Challenge Stamp (${entry.ch.title})!`;
            }
          } else if (evalRes.nextProgress.status === 'PENDING_APPROVAL') {
            customerPopups.push({
              id: 'POP-CHPEND-' + Date.now(),
              iconType: 'bolt',
              badge: 'PENDING APPROVAL',
              title: entry.ch.title,
              message: `Requirement reached! Waiting for Admin approval to release your ${entry.ch.rewardLabel}.`,
              createdAt: nowIso
            });
            challengeNotice += ` ${entry.ch.title} pending Admin approval.`;
          }
        }
      }

      // 3. REFERRAL QUALIFICATION & REFERRAL CHALLENGES
      const shouldQualifyReferral = Boolean(referrer && referrerRef && !cust.referredByRewarded);
      const refHasCompletedCardWaiting = Boolean(referrer) && (referrer.stamps || 0) === 0 && (referrer.bankedFreePlays || 0) > 0;
      const refHasCurrentRefStamp = Boolean(referrer) && getCurrentCardStampTypes(referrer).includes('ref');
      const refStaleClaim = Boolean(referrer?.cycleRefClaimed) && (refHasCompletedCardWaiting || (!refHasCurrentRefStamp && (referrer.stamps || 0) > 0));
      const refAlreadyClaimed = shouldQualifyReferral && Boolean(referrer.cycleRefClaimed) && !refStaleClaim;
      const refPrevCount = shouldQualifyReferral ? (refStaleClaim ? 0 : Number(referrer.cycleRefCount || 0)) : 0;
      const refNextCount = shouldQualifyReferral && !refAlreadyClaimed ? (refPrevCount + 1) : refPrevCount;
      const grantBonusStamp = shouldQualifyReferral && !refAlreadyClaimed && refNextCount === 3;
      const countedInCycle = shouldQualifyReferral && !refAlreadyClaimed && refNextCount <= 3;

      const nextCustPaidPlays = (cust.paidPlays || 0) + 1;
      const nextCustWeekly = updatePeriodicStatsMap(cust.weeklyStats, 'weekKey', weekKey, 1, gameName, 0);
      const nextCustMonthly = updatePeriodicStatsMap(cust.monthlyStats, 'monthKey', monthKey, 1, null, 0);
      const custBadgeRes = computeUpdatedBadges(cust, {
        paidPlays: nextCustPaidPlays,
        extraGames: [...(nextCustWeekly.uniqueGames || []), gameName],
        challengesCompleted: nextCustChallengesCompleted,
        completedCards: (cust.freeRedeemed || 0) + runningBanked,
        nowIso
      });
      custBadgeRes.newlyUnlocked.forEach(b => {
        customerPopups.push({
          id: 'POP-BADGE-' + b.id + '-' + Date.now(),
          iconType: 'gift',
          badge: 'BADGE UNLOCKED',
          title: b.name,
          message: `You unlocked the ${b.name} (${b.tier}) community achievement badge!`,
          createdAt: nowIso
        });
      });

      updatedCustomerSnapshot = {
        ...cust,
        stamps: runningStamps,
        bankedFreePlays: runningBanked,
        freeReady: runningBanked > 0,
        paidPlays: nextCustPaidPlays,
        referredByRewarded: cust.referredByRewarded || shouldQualifyReferral,
        cycleRefCount: nextCustCycleCount,
        cycleRefClaimed: nextCustCycleClaimed,
        badges: custBadgeRes.badges,
        specialRewards: nextCustSpecialRewards.slice(0, 50),
        challengesCompleted: nextCustChallengesCompleted,
        weeklyStats: nextCustWeekly,
        monthlyStats: nextCustMonthly,
        recentHistory: nextCustHistory.slice(0, 40),
        unreadPopups: customerPopups.slice(-20),
        updatedAt: nowIso
      };

      const custCommPayload = buildCommunityProfilePayload(
        updatedCustomerSnapshot,
        custCommSnap.exists() ? custCommSnap.data() : null,
        {
          now,
          nowIso,
          paidDelta: 1,
          stampsDelta: 1 + custBonusStampsEarned,
          gameName,
          badges: custBadgeRes.badges
        }
      );

      // Prepare referrer updates if qualified
      let referrerUpdatePayload = null;
      let refBonusTxnPayload = null;
      let refBonusTxnId = null;
      let refCommPayload = null;
      const refChallengeWrites = [];

      if (shouldQualifyReferral) {
        const refEntryStatus = refAlreadyClaimed ? 'CYCLE_CAPPED' : 'QUALIFIED';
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
        let refStamps = referrer.stamps || 0;
        let refBanked = referrer.bankedFreePlays || 0;
        let nextRefCycleCount = refNextCount;
        let nextRefCycleClaimed = refStaleClaim ? false : Boolean(referrer.cycleRefClaimed);
        let nextRefHistory = [...(referrer.recentHistory || [])];
        let refBonusStampsDelta = 0;

        if (grantBonusStamp) {
          refBonusTxnId = 'TXN-REF-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
          const refNext = applyStampsToAccount(refStamps, refBanked, 1);
          const refCompletedCard = (refNext.bankedFreePlays - refBanked) > 0;
          refBonusTxnPayload = {
            id: refBonusTxnId,
            customerId: referrer.id,
            customerName: referrer.name,
            type: 'REFERRAL_BONUS',
            delta: '+1 Stamp (3/3 Referrals)',
            stampChange: refNext.stamps - refStamps,
            bankedChange: refNext.bankedFreePlays - refBanked,
            staffId: staff.staffId,
            staffName: staff.displayName,
            time: nowIso,
            dayKey,
            undone: false,
            undoneBy: null,
            undoReason: null,
            qualifiedReferrerId: null,
            note: `3/3 qualified via ${cust.name} (${cust.id})`
          };
          refStamps = refNext.stamps;
          refBanked = refNext.bankedFreePlays;
          refBonusStampsDelta += 1;
          nextRefCycleCount = refCompletedCard ? 0 : 3;
          nextRefCycleClaimed = refCompletedCard ? false : true;

          refPopups.push({
            id: 'POP-REF-' + Date.now(),
            iconType: 'gift',
            badge: '3/3 REFERRAL BONUS',
            title: 'Free Stamp Received',
            message: `Congratulations! You completed 3 referrals (${cust.name} was #3) and received 1 free stamp!${refCompletedCard ? ' Your 10th Free Play is ready and a new referral cycle has started!' : ' Complete this card to unlock another 3-referral bonus.'}`,
            createdAt: nowIso
          });

          nextRefHistory.unshift({
            id: refBonusTxnId,
            type: 'REFERRAL_BONUS',
            delta: '+1 Stamp (3/3 Referrals)',
            stampsAfter: refStamps,
            staffId: 'SYSTEM',
            staffName: '3-Referral Bonus',
            time: nowIso,
            note: `3rd referral: ${cust.name} (${cust.id})`
          });
          bonusInfo = ` ${referrer.name} (${referrer.id}) hit 3/3 referrals & got +1 Free Stamp!`;
        } else if (!refAlreadyClaimed) {
          refPopups.push({
            id: 'POP-REFPROG-' + Date.now(),
            iconType: 'bolt',
            badge: `REFERRAL ${refNextCount}/3`,
            title: `${cust.name} Played Their 1st Game`,
            message: `Referral progress on this card: ${refNextCount}/3. Refer ${3 - refNextCount} more friend(s) to unlock +1 free stamp!`,
            createdAt: nowIso
          });
          bonusInfo = ` ${referrer.name} (${referrer.id}) referral progress: ${refNextCount}/3.`;
        } else {
          bonusInfo = ` ${referrer.name} already claimed this card's 3-referral bonus (no extra stamp).`;
        }

        // Evaluate REFERRALS_WEEK challenges for referrer
        let nextRefChallengesCompleted = Number(referrer.challengesCompleted || 0);
        let nextRefSpecialRewards = [...(referrer.specialRewards || [])];
        for (const rEntry of refChallengeEntries) {
          const evalRef = evaluateChallengeOnPlay({
            challenge: rEntry.ch,
            existingProgress: rEntry.existing,
            cust: referrer,
            newQualifiedReferralId: cust.id,
            nowIso
          });
          if (evalRef.changed) {
            refChallengeWrites.push({ pRef: rEntry.pRef, data: evalRef.nextProgress });
            if (evalRef.shouldAutoReward) {
              nextRefChallengesCompleted += 1;
              totalChallengeBonusCount += 1;
              if (rEntry.ch.rewardType === 'SPECIAL_REWARD') {
                const rId = 'RWD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
                nextRefSpecialRewards.unshift({
                  id: rId,
                  title: rEntry.ch.rewardLabel || rEntry.ch.title,
                  challengeId: rEntry.ch.id,
                  status: 'AVAILABLE',
                  issuedAt: nowIso,
                  redeemedAt: null,
                  redeemedBy: null
                });
              } else {
                const grantStamps = Math.max(1, Number(rEntry.ch.rewardStamps || 1));
                const beforeS = refStamps;
                const beforeB = refBanked;
                const chRefNext = applyStampsToAccount(refStamps, refBanked, grantStamps);
                refStamps = chRefNext.stamps;
                refBanked = chRefNext.bankedFreePlays;
                refBonusStampsDelta += grantStamps;
                const chTxnId = 'TXN-RCH-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
                nextRefHistory.unshift({
                  id: chTxnId,
                  type: 'CHALLENGE_BONUS',
                  delta: `+${grantStamps} Stamp (${rEntry.ch.title})`,
                  stampsAfter: refStamps,
                  staffId: 'SYSTEM',
                  staffName: 'Weekly Challenge',
                  time: nowIso,
                  challengeId: rEntry.ch.id,
                  note: rEntry.ch.title
                });
                refChallengeWrites.push({
                  txnRef: doc(db, 'transactions', chTxnId),
                  txnData: {
                    id: chTxnId,
                    customerId: referrer.id,
                    customerName: referrer.name,
                    type: 'CHALLENGE_BONUS',
                    delta: `+${grantStamps} Stamp (${rEntry.ch.title})`,
                    stampChange: refStamps - beforeS,
                    bankedChange: refBanked - beforeB,
                    staffId: staff.staffId,
                    staffName: staff.displayName,
                    time: nowIso,
                    dayKey,
                    undone: false,
                    undoneBy: null,
                    undoReason: null,
                    qualifiedReferrerId: null,
                    challengeId: rEntry.ch.id,
                    note: rEntry.ch.title
                  }
                });
              }
              refPopups.push({
                id: 'POP-RCH-' + Date.now(),
                iconType: 'gift',
                badge: 'CHALLENGE COMPLETED',
                title: rEntry.ch.title,
                message: `You completed ${rEntry.ch.title} and unlocked ${rEntry.ch.rewardLabel}!`,
                createdAt: nowIso
              });
            }
          }
        }

        const nextRefTotalQual = (referrer.qualifiedReferrals || 0) + (countedInCycle ? 1 : 0);
        const refBadgeRes = computeUpdatedBadges(referrer, {
          qualifiedReferrals: nextRefTotalQual,
          challengesCompleted: nextRefChallengesCompleted,
          completedCards: (referrer.freeRedeemed || 0) + refBanked,
          nowIso
        });
        refBadgeRes.newlyUnlocked.forEach(b => {
          refPopups.push({
            id: 'POP-BADGE-' + b.id + '-' + Date.now(),
            iconType: 'gift',
            badge: 'BADGE UNLOCKED',
            title: b.name,
            message: `You unlocked the ${b.name} achievement badge!`,
            createdAt: nowIso
          });
        });

        const nextRefWeekly = updatePeriodicStatsMap(referrer.weeklyStats, 'weekKey', weekKey, 0, null, 1);
        const nextRefMonthly = updatePeriodicStatsMap(referrer.monthlyStats, 'monthKey', monthKey, 0, null, 1);

        referrerUpdatePayload = {
          stamps: refStamps,
          bankedFreePlays: refBanked,
          freeReady: refBanked > 0,
          qualifiedReferrals: nextRefTotalQual,
          cycleRefCount: nextRefCycleCount,
          cycleRefClaimed: nextRefCycleClaimed,
          badges: refBadgeRes.badges,
          specialRewards: nextRefSpecialRewards.slice(0, 50),
          challengesCompleted: nextRefChallengesCompleted,
          weeklyStats: nextRefWeekly,
          monthlyStats: nextRefMonthly,
          referralsList: updatedRefList,
          recentHistory: nextRefHistory.slice(0, 40),
          unreadPopups: refPopups.slice(-20),
          updatedAt: nowIso
        };

        refCommPayload = buildCommunityProfilePayload(
          { ...referrer, ...referrerUpdatePayload },
          refCommData,
          {
            now,
            nowIso,
            refDelta: 1,
            stampsDelta: refBonusStampsDelta,
            badges: refBadgeRes.badges
          }
        );
      }

      // 4. ALL WRITES AFTER ALL READS
      tx.set(reqRef, {
        id: requestId,
        action: 'PAID_PLAY',
        actorUid: staff.uid,
        targetMemberId: cust.id,
        createdAt: nowIso
      });

      tx.update(custRef, {
        stamps: updatedCustomerSnapshot.stamps,
        bankedFreePlays: updatedCustomerSnapshot.bankedFreePlays,
        freeReady: updatedCustomerSnapshot.freeReady,
        paidPlays: updatedCustomerSnapshot.paidPlays,
        referredByRewarded: updatedCustomerSnapshot.referredByRewarded,
        cycleRefCount: nextCustCycleCount,
        cycleRefClaimed: nextCustCycleClaimed,
        badges: updatedCustomerSnapshot.badges,
        specialRewards: updatedCustomerSnapshot.specialRewards,
        challengesCompleted: updatedCustomerSnapshot.challengesCompleted,
        weeklyStats: updatedCustomerSnapshot.weeklyStats,
        monthlyStats: updatedCustomerSnapshot.monthlyStats,
        recentHistory: updatedCustomerSnapshot.recentHistory,
        unreadPopups: updatedCustomerSnapshot.unreadPopups,
        updatedAt: nowIso
      });
      tx.set(custCommRef, custCommPayload);

      createdMainTxn = {
        id: txnId,
        customerId: cust.id,
        customerName: cust.name,
        type: 'PAID_PLAY',
        delta: '+1 Stamp',
        stampChange: mainStampChange,
        bankedChange: mainBankedChange,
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
        gameName,
        score,
        beatGame,
        requestId
      };
      tx.set(doc(db, 'transactions', txnId), createdMainTxn);

      challengeWrites.forEach(w => {
        if (w.pRef) tx.set(w.pRef, w.data);
        if (w.txnRef) tx.set(w.txnRef, w.txnData);
      });

      if (shouldQualifyReferral && referrerUpdatePayload) {
        tx.update(referrerRef, referrerUpdatePayload);
        tx.set(refCommRef, refCommPayload);
        if (refBonusTxnPayload) tx.set(doc(db, 'transactions', refBonusTxnId), refBonusTxnPayload);
        refChallengeWrites.forEach(w => {
          if (w.pRef) tx.set(w.pRef, w.data);
          if (w.txnRef) tx.set(w.txnRef, w.txnData);
        });
        tx.delete(doc(db, 'customers', referrer.id, 'pendingReferrals', cust.id));
      }

      tx.set(doc(db, 'stats', 'summary'), {
        totalMembers: increment(0),
        totalPaidPlays: increment(1),
        totalFreeRedeemed: increment(0),
        totalReferralBonuses: increment(grantBonusStamp ? 1 : 0),
        totalChallengeBonuses: increment(totalChallengeBonusCount),
        updatedAt: nowIso
      }, { merge: true });

      tx.set(doc(db, 'stats_daily', dayKey), {
        dayKey,
        newSignups: increment(0),
        paidPlays: increment(1),
        freeRedeemed: increment(0),
        referralBonuses: increment(grantBonusStamp ? 1 : 0),
        challengeBonuses: increment(totalChallengeBonusCount),
        updatedAt: nowIso
      }, { merge: true });

      extraWriteOps = challengeWrites.length + refChallengeWrites.length;
    });

    state.verifiedToken = null;
    state.pendingPlayRequestId = null;
    state.pendingRedeemRequestId = null;
    state.staffSelectedGame = '';
    state.staffScoreInput = '';
    state.staffBeatGame = false;
    state.rejected = false;
    state.scannedCustomer = null;
    state.staffLookupCache[updatedCustomerSnapshot.id] = updatedCustomerSnapshot;
    if (updatedCustomerSnapshot.mobile) state.staffLookupCache[updatedCustomerSnapshot.mobile] = updatedCustomerSnapshot;
    trackFirebaseOps(4, 6 + extraWriteOps);
    if (createdMainTxn) state.shiftTxns.unshift(createdMainTxn);
    state.adminOverviewLoaded = false;
    state.adminTxnsLoaded = false;
    state.adminChallengeProgressLoaded = false;
    state.communityLoadedAt = 0;

    showToast(
      'success',
      `+1 Stamp Added to ${updatedCustomerSnapshot.name} (${updatedCustomerSnapshot.stamps}/9)`,
      (updatedCustomerSnapshot.bankedFreePlays > 0 ? `${updatedCustomerSnapshot.bankedFreePlays} Free Play(s) Ready! ` : 'Ready for next player.') + bonusInfo + challengeNotice
    );
  } catch (err) {
    showToast('error', 'Stamp Failed', err.message || 'Could not save stamp.');
  } finally {
    state.busy = false;
    render();
  }
};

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
  const custId = state.scannedCustomer.id;
  const nowIso = new Date().toISOString();
  const dayKey = getDayKey();
  const requestId = state.pendingRedeemRequestId || ('REQ-RED-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase());
  state.pendingRedeemRequestId = requestId;
  const txnId = 'TXN-FREE-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

  try {
    let updatedCustomerSnapshot = null;
    let createdTxn = null;

    await runTransaction(db, async (tx) => {
      const reqRef = doc(db, 'processedRequests', requestId);
      const custRef = doc(db, 'customers', custId);
      const [reqSnap, custSnap] = await Promise.all([tx.get(reqRef), tx.get(custRef)]);
      if (reqSnap.exists()) throw new Error('Redemption already processed (duplicate prevented).');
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

      tx.set(reqRef, {
        id: requestId,
        action: 'FREE_REDEEMED',
        actorUid: staff.uid,
        targetMemberId: cust.id,
        createdAt: nowIso
      });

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
        qualifiedReferrerId: null,
        requestId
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

    state.verifiedToken = null;
    state.pendingPlayRequestId = null;
    state.pendingRedeemRequestId = null;
    state.rejected = false;
    state.scannedCustomer = null;
    state.staffLookupCache[updatedCustomerSnapshot.id] = updatedCustomerSnapshot;
    if (updatedCustomerSnapshot.mobile) state.staffLookupCache[updatedCustomerSnapshot.mobile] = updatedCustomerSnapshot;
    trackFirebaseOps(2, 5);
    if (createdTxn) state.shiftTxns.unshift(createdTxn);
    state.adminOverviewLoaded = false;
    state.adminTxnsLoaded = false;

    showToast('success', 'Free Play Redeemed', `${updatedCustomerSnapshot.name} redeemed 1 free VR session. Ready for next player.`);
  } catch (err) {
    showToast('error', 'Redeem Failed', err.message || 'Could not redeem free play.');
  } finally {
    state.busy = false;
    render();
  }
};

window.redeemSpecialReward = async (rewardId) => {
  if (!state.verifiedToken || !state.scannedCustomer || !state.staffProfile || state.busy) {
    return showToast('error', 'Verification Needed', 'Verify customer photo first.');
  }
  state.busy = true;
  render();

  const staff = state.staffProfile;
  const custId = state.scannedCustomer.id;
  const nowIso = new Date().toISOString();
  const dayKey = getDayKey();
  const requestId = 'REQ-RWD-' + rewardId + '-' + custId;
  const txnId = 'TXN-RWD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

  try {
    let updatedCustomerSnapshot = null;
    let redeemedTitle = '';

    await runTransaction(db, async (tx) => {
      const reqRef = doc(db, 'processedRequests', requestId);
      const custRef = doc(db, 'customers', custId);
      const [reqSnap, custSnap] = await Promise.all([tx.get(reqRef), tx.get(custRef)]);
      if (reqSnap.exists()) throw new Error('This reward has already been redeemed.');
      if (!custSnap.exists()) throw new Error('Customer not found.');
      const cust = custSnap.data();

      const rewards = Array.isArray(cust.specialRewards) ? [...cust.specialRewards] : [];
      const idx = rewards.findIndex(r => r.id === rewardId && r.status === 'AVAILABLE');
      if (idx === -1) throw new Error('Special reward not found or already redeemed.');

      redeemedTitle = rewards[idx].title || 'Special Reward';
      rewards[idx] = {
        ...rewards[idx],
        status: 'REDEEMED',
        redeemedAt: nowIso,
        redeemedBy: staff.staffId
      };

      const histEntry = {
        id: txnId,
        type: 'REWARD_REDEEMED',
        delta: `Redeemed: ${redeemedTitle}`,
        stampsAfter: cust.stamps || 0,
        staffId: staff.staffId,
        staffName: staff.displayName,
        time: nowIso,
        note: rewards[idx].challengeId || ''
      };

      const popups = [...(cust.unreadPopups || []), {
        id: 'POP-RWD-' + Date.now(),
        iconType: 'gift',
        badge: 'REWARD REDEEMED',
        title: redeemedTitle,
        message: `Your special challenge reward "${redeemedTitle}" has been redeemed at the VR booth.`,
        createdAt: nowIso
      }].slice(-20);

      updatedCustomerSnapshot = {
        ...cust,
        specialRewards: rewards,
        recentHistory: [histEntry, ...(cust.recentHistory || [])].slice(0, 40),
        unreadPopups: popups,
        updatedAt: nowIso
      };

      tx.set(reqRef, {
        id: requestId,
        action: 'REWARD_REDEEMED',
        actorUid: staff.uid,
        targetMemberId: cust.id,
        createdAt: nowIso
      });
      tx.update(custRef, {
        specialRewards: rewards,
        recentHistory: updatedCustomerSnapshot.recentHistory,
        unreadPopups: popups,
        updatedAt: nowIso
      });
      tx.set(doc(db, 'transactions', txnId), {
        id: txnId,
        customerId: cust.id,
        customerName: cust.name,
        type: 'REWARD_REDEEMED',
        delta: redeemedTitle.slice(0, 58),
        stampChange: 0,
        bankedChange: 0,
        staffId: staff.staffId,
        staffName: staff.displayName,
        time: nowIso,
        dayKey,
        undone: false,
        undoneBy: null,
        undoReason: null,
        qualifiedReferrerId: null,
        rewardId,
        requestId
      });
    });

    state.scannedCustomer = updatedCustomerSnapshot;
    state.staffLookupCache[updatedCustomerSnapshot.id] = updatedCustomerSnapshot;
    if (updatedCustomerSnapshot.mobile) state.staffLookupCache[updatedCustomerSnapshot.mobile] = updatedCustomerSnapshot;
    state.adminTxnsLoaded = false;
    showToast('success', 'Special Reward Redeemed', `${redeemedTitle} marked as redeemed for ${updatedCustomerSnapshot.name}.`);
  } catch (err) {
    showToast('error', 'Redeem Failed', err.message || 'Could not redeem reward.');
  } finally {
    state.busy = false;
    render();
  }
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
      const custCommRef = doc(db, 'communityProfiles', txn.customerId);
      const [custSnap, custCommSnap] = await Promise.all([tx.get(custRef), tx.get(custCommRef)]);
      if (!custSnap.exists()) throw new Error('Customer not found.');
      const cust = custSnap.data();

      let referrerRef = null;
      let referrer = null;
      let refCommRef = null;
      let refCommSnap = null;
      if (txn.qualifiedReferrerId) {
        referrerRef = doc(db, 'customers', txn.qualifiedReferrerId);
        refCommRef = doc(db, 'communityProfiles', txn.qualifiedReferrerId);
        const [rSnap, rcSnap] = await Promise.all([tx.get(referrerRef), tx.get(refCommRef)]);
        if (rSnap.exists()) {
          referrer = rSnap.data();
          refCommSnap = rcSnap;
        }
      }

      let nextCounters = { stamps: cust.stamps || 0, bankedFreePlays: cust.bankedFreePlays || 0, freeReady: Boolean(cust.freeReady) };
      let nextPaidPlays = cust.paidPlays || 0;
      let nextFreeRedeemed = cust.freeRedeemed || 0;

      if (txn.type === 'PAID_PLAY') {
        nextCounters = applyStampsToAccount(cust.stamps || 0, cust.bankedFreePlays || 0, -1);
        nextPaidPlays = Math.max(0, nextPaidPlays - 1);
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

      const nextCustUpdated = {
        ...cust,
        stamps: nextCounters.stamps,
        bankedFreePlays: nextCounters.bankedFreePlays,
        freeReady: nextCounters.freeReady,
        paidPlays: nextPaidPlays,
        freeRedeemed: nextFreeRedeemed,
        referredByRewarded: txn.qualifiedReferrerId ? false : cust.referredByRewarded,
        cycleRefCount: txn.type === 'PAID_PLAY' && txn.prevCycleRefCount !== undefined ? txn.prevCycleRefCount : (cust.cycleRefCount || 0),
        cycleRefClaimed: txn.type === 'PAID_PLAY' && txn.prevCycleRefClaimed !== undefined ? txn.prevCycleRefClaimed : Boolean(cust.cycleRefClaimed),
        recentHistory: [voidHist, ...(cust.recentHistory || [])].slice(0, 40),
        updatedAt: nowIso
      };

      tx.update(custRef, {
        stamps: nextCustUpdated.stamps,
        bankedFreePlays: nextCustUpdated.bankedFreePlays,
        freeReady: nextCustUpdated.freeReady,
        paidPlays: nextCustUpdated.paidPlays,
        freeRedeemed: nextCustUpdated.freeRedeemed,
        referredByRewarded: nextCustUpdated.referredByRewarded,
        cycleRefCount: nextCustUpdated.cycleRefCount,
        cycleRefClaimed: nextCustUpdated.cycleRefClaimed,
        recentHistory: nextCustUpdated.recentHistory,
        updatedAt: nowIso
      });

      if (txn.type === 'PAID_PLAY') {
        tx.set(custCommRef, buildCommunityProfilePayload(
          nextCustUpdated,
          custCommSnap.exists() ? custCommSnap.data() : null,
          { nowIso, paidDelta: -1, stampsDelta: -1 }
        ));
      }

      // If this paid play had qualified a referral, reverse its cycle count / bonus stamp cleanly
      const reversedBonusStamp = Boolean(referrer && referrerRef && txn.qualifiedBonusGranted);
      if (referrer && referrerRef) {
        const wasCounted = txn.qualifiedCountedInCycle !== false && (txn.qualifiedBonusGranted !== undefined ? txn.qualifiedCountedInCycle : true);
        const refRev = reversedBonusStamp
          ? applyStampsToAccount(referrer.stamps || 0, referrer.bankedFreePlays || 0, -1)
          : {
            stamps: referrer.stamps || 0,
            bankedFreePlays: referrer.bankedFreePlays || 0,
            freeReady: Boolean(referrer.freeReady)
          };
        const revList = (referrer.referralsList || []).filter(item => item.refereeId !== cust.id);
        const revCycleCount = reversedBonusStamp
          ? 2
          : wasCounted
            ? Math.max(0, Number(referrer.cycleRefCount || 0) - 1)
            : Number(referrer.cycleRefCount || 0);
        const revCycleClaimed = reversedBonusStamp ? false : Boolean(referrer.cycleRefClaimed);
        const nextQualRefs = Math.max(0, (referrer.qualifiedReferrals || 0) - (wasCounted ? 1 : 0));

        tx.update(referrerRef, {
          stamps: refRev.stamps,
          bankedFreePlays: refRev.bankedFreePlays,
          freeReady: refRev.freeReady,
          qualifiedReferrals: nextQualRefs,
          cycleRefCount: revCycleCount,
          cycleRefClaimed: revCycleClaimed,
          referralsList: revList,
          recentHistory: reversedBonusStamp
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
            : (referrer.recentHistory || []),
          updatedAt: nowIso
        });
        if (refCommRef) {
          tx.set(refCommRef, buildCommunityProfilePayload(
            { ...referrer, qualifiedReferrals: nextQualRefs },
            refCommSnap?.exists() ? refCommSnap.data() : null,
            { nowIso, refDelta: -1, stampsDelta: reversedBonusStamp ? -1 : 0 }
          ));
        }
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
        tx.set(doc(db, 'stats', 'summary'), {
          totalMembers: increment(0),
          totalPaidPlays: increment(-1),
          totalFreeRedeemed: increment(0),
          totalReferralBonuses: increment(reversedBonusStamp ? -1 : 0),
          updatedAt: nowIso
        }, { merge: true });
        tx.set(doc(db, 'stats_daily', txnDay), {
          dayKey: txnDay,
          newSignups: increment(0),
          paidPlays: increment(-1),
          freeRedeemed: increment(0),
          referralBonuses: increment(reversedBonusStamp ? -1 : 0),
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
        refsToDelete.push(doc(db, 'communityProfiles', memberId));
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
        This will permanently delete <strong>ALL members, stamps, free plays, referrals, and transaction activity</strong>, and reset Member IDs back to <strong>PDVR-1001</strong>. Your Admin &amp; Staff logins will stay active.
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
    const [custSnaps, txnSnaps, dailySnaps, commSnaps, progSnaps] = await Promise.all([
      trackedGetDocs(collection(db, 'customers')),
      trackedGetDocs(collection(db, 'transactions')),
      trackedGetDocs(collection(db, 'stats_daily')),
      trackedGetDocs(collection(db, 'communityProfiles')).catch(() => ({ docs: [] })),
      trackedGetDocs(collection(db, 'challengeProgress')).catch(() => ({ docs: [] }))
    ]);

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
    commSnaps.docs.forEach(d => refsToDelete.push(d.ref));
    progSnaps.docs.forEach(d => refsToDelete.push(d.ref));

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
    state.adminOverviewLoaded = false;
    state.adminMembersLoaded = false;
    state.adminTxnsLoaded = false;
    state.shiftLoaded = false;

    showToast('success', 'All Data Cleared', 'All members, stamps, referrals, and activity data wiped clean.');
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
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${r.status === 'QUALIFIED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${escapeHtml(r.status)}</span>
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

// =========================================================================
// 12B. ADMIN CHALLENGE MANAGEMENT, VR GAMES & COMMUNITY SYNC
// =========================================================================
window.openChallengeModal = (challengeId = '') => {
  const existing = challengeId ? state.challenges.find(c => c.id === challengeId) : null;
  const weekRange = getCurrentWeekDateRange();
  const typeVal = existing?.type || 'UNIQUE_GAMES';
  const rewardTypeVal = existing?.rewardType || 'STAMP';
  const games = getActiveVrGamesList();

  openModal(`
    <form onsubmit="saveChallengeForm(event, '${escapeHtml(escapeJsArg(challengeId))}')" class="space-y-3.5">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-black text-slate-900">${existing ? 'Edit Weekly Challenge' : 'New Weekly Challenge'}</h3>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-xl bg-slate-100 text-slate-500">${ICONS.x}</button>
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Challenge Title *</label>
        <input id="ch-title" type="text" required maxlength="100" value="${escapeHtml(existing?.title || '')}" placeholder="e.g. VR Explorer Week: Play 3 Games"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Description</label>
        <textarea id="ch-desc" rows="2" maxlength="280" placeholder="What players need to do to earn this reward..."
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm">${escapeHtml(existing?.description || '')}</textarea>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Challenge Type</label>
          <select id="ch-type" onchange="onChallengeTypeChange(this.value)" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
            <option value="UNIQUE_GAMES" ${typeVal === 'UNIQUE_GAMES' ? 'selected' : ''}>Play Different VR Games</option>
            <option value="REFERRALS_WEEK" ${typeVal === 'REFERRALS_WEEK' ? 'selected' : ''}>Bring New Friends</option>
            <option value="GAME_SCORE_OR_BEAT" ${typeVal === 'GAME_SCORE_OR_BEAT' ? 'selected' : ''}>Beat Game / Target Score</option>
          </select>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Target Count</label>
          <input id="ch-target-count" type="number" min="1" max="50" required value="${Number(existing?.targetCount || (typeVal === 'GAME_SCORE_OR_BEAT' ? 1 : 3))}"
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
        </div>
      </div>
      <div id="ch-game-fields" class="${typeVal === 'GAME_SCORE_OR_BEAT' ? '' : 'hidden'} space-y-2.5 bg-slate-50 border border-slate-200 rounded-2xl p-3">
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Target VR Game</label>
          <select id="ch-target-game" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm">
            <option value="">Any VR Game</option>
            ${games.map(g => `<option value="${escapeHtml(g.name)}" ${existing?.targetGame === g.name ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-2.5 items-end">
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">Target Score (Optional)</label>
            <input id="ch-target-score" type="number" min="0" value="${existing?.targetScore ?? ''}" placeholder="e.g. 250000"
              class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm" />
          </div>
          <label class="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 cursor-pointer">
            <input id="ch-require-beat" type="checkbox" ${existing?.requireBeat ? 'checked' : ''} class="w-4 h-4 accent-indigo-600" />
            <span class="text-xs font-bold text-slate-800">Must Beat Game</span>
          </label>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Start Date *</label>
          <input id="ch-start" type="date" required value="${escapeHtml(existing?.startDate || weekRange.startDate)}"
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">End Date *</label>
          <input id="ch-end" type="date" required value="${escapeHtml(existing?.endDate || weekRange.endDate)}"
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Reward Type</label>
          <select id="ch-reward-type" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm">
            <option value="STAMP" ${rewardTypeVal === 'STAMP' ? 'selected' : ''}>Bonus Stamp(s)</option>
            <option value="SPECIAL_REWARD" ${rewardTypeVal === 'SPECIAL_REWARD' ? 'selected' : ''}>Special Reward</option>
          </select>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Bonus Stamps (0-5)</label>
          <input id="ch-reward-stamps" type="number" min="0" max="5" value="${Number(existing?.rewardStamps ?? 1)}"
            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
        </div>
      </div>
      <div>
        <label class="text-xs font-bold text-slate-700 block mb-1">Reward Display Label *</label>
        <input id="ch-reward-label" type="text" required maxlength="100" value="${escapeHtml(existing?.rewardLabel || '+1 Bonus Stamp')}" placeholder="e.g. +1 Bonus Stamp or Free 15-Min VR Upgrade"
          class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <label class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 cursor-pointer">
          <input id="ch-active" type="checkbox" ${existing ? (existing.active ? 'checked' : '') : 'checked'} class="w-4 h-4 accent-indigo-600" />
          <span class="text-xs font-bold text-slate-800">Active Now</span>
        </label>
        <label class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 cursor-pointer">
          <input id="ch-approval" type="checkbox" ${existing ? (existing.requiresApproval ? 'checked' : '') : 'checked'} class="w-4 h-4 accent-indigo-600" />
          <span class="text-xs font-bold text-slate-800">Admin Approval</span>
        </label>
      </div>
      <div class="grid grid-cols-2 gap-2.5 pt-1">
        <button type="button" onclick="closeModal()" class="py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm">Cancel</button>
        <button type="submit" ${state.busy ? 'disabled' : ''} class="py-3 rounded-2xl vr-gradient text-white font-extrabold text-sm">
          ${existing ? 'Update Challenge' : 'Create Challenge'}
        </button>
      </div>
    </form>
  `);
};

window.onChallengeTypeChange = (val) => {
  const box = document.getElementById('ch-game-fields');
  const countEl = document.getElementById('ch-target-count');
  if (box) box.classList.toggle('hidden', val !== 'GAME_SCORE_OR_BEAT');
  if (countEl && !state.editingChallengeId) {
    countEl.value = val === 'GAME_SCORE_OR_BEAT' ? 1 : 3;
  }
};

window.saveChallengeForm = async (e, existingId = '') => {
  e.preventDefault();
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin' || state.busy) return;

  const title = document.getElementById('ch-title').value.trim();
  const description = document.getElementById('ch-desc').value.trim();
  const type = document.getElementById('ch-type').value;
  const targetCount = Math.max(1, Math.min(100, parseInt(document.getElementById('ch-target-count').value, 10) || 1));
  const targetGame = type === 'GAME_SCORE_OR_BEAT' ? (document.getElementById('ch-target-game').value.trim() || null) : null;
  const rawScore = document.getElementById('ch-target-score')?.value.trim();
  const targetScore = type === 'GAME_SCORE_OR_BEAT' && rawScore ? Math.max(0, Number(rawScore)) : null;
  const requireBeat = type === 'GAME_SCORE_OR_BEAT' ? Boolean(document.getElementById('ch-require-beat')?.checked) : false;
  const startDate = document.getElementById('ch-start').value;
  const endDate = document.getElementById('ch-end').value;
  const rewardType = document.getElementById('ch-reward-type').value;
  const rewardStamps = rewardType === 'STAMP'
    ? Math.max(1, Math.min(5, parseInt(document.getElementById('ch-reward-stamps').value, 10) || 1))
    : 0;
  const rewardLabel = document.getElementById('ch-reward-label').value.trim() || (rewardType === 'STAMP' ? `+${rewardStamps} Bonus Stamp` : 'Special Reward');
  const active = Boolean(document.getElementById('ch-active').checked);
  const requiresApproval = Boolean(document.getElementById('ch-approval').checked);

  if (title.length < 2) return showToast('error', 'Title Required', 'Enter a challenge title.');
  if (endDate < startDate) return showToast('error', 'Invalid Dates', 'End date must be on or after start date.');

  state.busy = true;
  closeModal();
  render();

  try {
    const nowIso = new Date().toISOString();
    const existing = existingId ? state.challenges.find(c => c.id === existingId) : null;
    const chId = existingId || ('CH-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase());

    await trackedSetDoc(doc(db, 'challenges', chId), {
      id: chId,
      title: title.slice(0, 100),
      description: description.slice(0, 300),
      type,
      targetGame,
      targetCount,
      targetScore,
      requireBeat,
      rewardType,
      rewardStamps,
      rewardLabel: rewardLabel.slice(0, 100),
      startDate,
      endDate,
      active,
      requiresApproval,
      createdBy: existing?.createdBy || state.staffProfile.staffId,
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso
    });

    await loadChallenges(true);
    showToast('success', existing ? 'Challenge Updated' : 'Challenge Created', `${title} saved.`);
  } catch (err) {
    showToast('error', 'Save Failed', err.message || 'Could not save challenge.');
  } finally {
    state.busy = false;
    render();
  }
};

window.toggleChallengeActive = async (challengeId, currentActive) => {
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin') return;
  try {
    await trackedUpdateDoc(doc(db, 'challenges', challengeId), {
      active: !currentActive,
      updatedAt: new Date().toISOString()
    });
    await loadChallenges(true);
    showToast('info', 'Challenge Updated', `Challenge ${!currentActive ? 'activated' : 'deactivated'}.`);
  } catch (err) {
    showToast('error', 'Update Failed', err.message);
  }
};

window.deleteChallenge = (challengeId, title) => {
  showConfirmModal({
    title: 'Delete Challenge?',
    message: `Delete "${title}"? Existing player stamps or rewards already approved will remain safe.`,
    confirmLabel: 'Delete Challenge',
    danger: true,
    onConfirm: async () => {
      try {
        await trackedDeleteDoc(doc(db, 'challenges', challengeId));
        await loadChallenges(true);
        showToast('success', 'Challenge Deleted', `${title} removed.`);
      } catch (err) {
        showToast('error', 'Delete Failed', err.message);
      }
    }
  });
};

window.seedStarterChallenges = async () => {
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin' || state.busy) return;
  state.busy = true;
  render();
  try {
    const nowIso = new Date().toISOString();
    const { startDate, endDate } = getCurrentWeekDateRange();
    const weekKey = getWeekKey();
    const starters = [
      {
        id: `CH-EXPLORE-${weekKey}`,
        title: 'VR Explorer Trio',
        description: 'Play 3 different VR games this week to earn 1 bonus loyalty stamp.',
        type: 'UNIQUE_GAMES',
        targetGame: null,
        targetCount: 3,
        targetScore: null,
        requireBeat: false,
        rewardType: 'STAMP',
        rewardStamps: 1,
        rewardLabel: '+1 Bonus Stamp',
        startDate,
        endDate,
        active: true,
        requiresApproval: true
      },
      {
        id: `CH-SQUAD-${weekKey}`,
        title: 'Bring Your Squad (3 Friends)',
        description: 'Refer 3 new friends who register and complete their 1st paid VR game this week.',
        type: 'REFERRALS_WEEK',
        targetGame: null,
        targetCount: 3,
        targetScore: null,
        requireBeat: false,
        rewardType: 'STAMP',
        rewardStamps: 1,
        rewardLabel: '+1 Bonus Stamp',
        startDate,
        endDate,
        active: true,
        requiresApproval: true
      },
      {
        id: `CH-BOSS-${weekKey}`,
        title: 'Beat Saber High Score Challenge',
        description: 'Score 250,000+ or beat the stage in Beat Saber to unlock a special VR reward.',
        type: 'GAME_SCORE_OR_BEAT',
        targetGame: 'Beat Saber',
        targetCount: 1,
        targetScore: 250000,
        requireBeat: false,
        rewardType: 'SPECIAL_REWARD',
        rewardStamps: 0,
        rewardLabel: 'VIP VR Bonus Pass',
        startDate,
        endDate,
        active: true,
        requiresApproval: true
      }
    ];

    for (const s of starters) {
      await trackedSetDoc(doc(db, 'challenges', s.id), {
        ...s,
        createdBy: state.staffProfile.staffId,
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }
    await loadChallenges(true);
    showToast('success', 'Starter Challenges Added', '3 weekly VR challenges created for this week.');
  } catch (err) {
    showToast('error', 'Failed', err.message);
  } finally {
    state.busy = false;
    render();
  }
};

window.reviewChallengeClaim = async (progressId, decision) => {
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin' || state.busy) return;
  const isApprove = decision === 'APPROVE';
  state.busy = true;
  render();

  const admin = state.staffProfile;
  const now = new Date();
  const nowIso = now.toISOString();
  const dayKey = getDayKey(now);
  const requestId = `REQ-CHREV-${progressId}-${decision}`;

  try {
    await runTransaction(db, async (tx) => {
      const reqRef = doc(db, 'processedRequests', requestId);
      const progRef = doc(db, 'challengeProgress', progressId);
      const [reqSnap, progSnap] = await Promise.all([tx.get(reqRef), tx.get(progRef)]);
      if (reqSnap.exists()) throw new Error('This challenge decision was already processed.');
      if (!progSnap.exists()) throw new Error('Challenge progress record not found.');
      const prog = progSnap.data();
      if (prog.rewardGranted) throw new Error('Reward already granted for this challenge.');

      const custRef = doc(db, 'customers', prog.memberId);
      const custCommRef = doc(db, 'communityProfiles', prog.memberId);
      const [custSnap, custCommSnap] = await Promise.all([tx.get(custRef), tx.get(custCommRef)]);
      if (!custSnap.exists()) throw new Error('Customer record not found.');
      const cust = custSnap.data();

      if (!isApprove) {
        tx.set(reqRef, {
          id: requestId,
          action: 'CHALLENGE_REJECT',
          actorUid: admin.uid,
          targetMemberId: cust.id,
          createdAt: nowIso
        });
        tx.update(progRef, {
          status: 'REJECTED',
          reviewedAt: nowIso,
          reviewedBy: admin.staffId,
          reviewNote: 'Not verified by Admin',
          updatedAt: nowIso
        });
        return;
      }

      // Approve & grant reward atomically
      const chSnap = await tx.get(doc(db, 'challenges', prog.challengeId));
      const chData = chSnap.exists() ? chSnap.data() : null;
      const rewardType = chData?.rewardType || prog.rewardType || 'STAMP';
      const rewardStamps = Math.max(1, Number(chData?.rewardStamps || 1));
      const rewardLabel = chData?.rewardLabel || prog.rewardLabel || '+1 Bonus Stamp';

      let nextStamps = cust.stamps || 0;
      let nextBanked = cust.bankedFreePlays || 0;
      let nextFreeReady = Boolean(cust.freeReady);
      let nextCycleCount = Number(cust.cycleRefCount || 0);
      let nextCycleClaimed = Boolean(cust.cycleRefClaimed);
      let nextSpecialRewards = [...(cust.specialRewards || [])];
      let nextHistory = [...(cust.recentHistory || [])];
      let nextPopups = [...(cust.unreadPopups || [])];
      let stampsDelta = 0;
      let bankedDelta = 0;
      let chTxnId = 'TXN-CH-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

      if (rewardType === 'SPECIAL_REWARD') {
        const rId = 'RWD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
        nextSpecialRewards.unshift({
          id: rId,
          title: rewardLabel,
          challengeId: prog.challengeId,
          status: 'AVAILABLE',
          issuedAt: nowIso,
          redeemedAt: null,
          redeemedBy: null
        });
        nextHistory.unshift({
          id: chTxnId,
          type: 'CHALLENGE_BONUS',
          delta: `Reward: ${rewardLabel}`,
          stampsAfter: nextStamps,
          staffId: admin.staffId,
          staffName: admin.displayName,
          time: nowIso,
          challengeId: prog.challengeId,
          note: prog.challengeTitle
        });
        nextPopups.push({
          id: 'POP-CHAPP-' + Date.now(),
          iconType: 'gift',
          badge: 'CHALLENGE APPROVED',
          title: prog.challengeTitle,
          message: `Approved! You unlocked "${rewardLabel}". Open My Rewards to redeem at the booth!`,
          createdAt: nowIso
        });
      } else {
        const res = applyStampsToAccount(nextStamps, nextBanked, rewardStamps);
        stampsDelta = res.stamps - nextStamps;
        bankedDelta = res.bankedFreePlays - nextBanked;
        nextStamps = res.stamps;
        nextBanked = res.bankedFreePlays;
        nextFreeReady = res.freeReady;
        if (bankedDelta > 0) {
          nextCycleCount = 0;
          nextCycleClaimed = false;
        }
        nextHistory.unshift({
          id: chTxnId,
          type: 'CHALLENGE_BONUS',
          delta: `+${rewardStamps} Bonus Stamp (${prog.challengeTitle})`,
          stampsAfter: nextStamps,
          staffId: admin.staffId,
          staffName: admin.displayName,
          time: nowIso,
          challengeId: prog.challengeId,
          note: prog.challengeTitle
        });
        nextPopups.push({
          id: 'POP-CHAPP-' + Date.now(),
          iconType: 'gift',
          badge: 'CHALLENGE APPROVED',
          title: prog.challengeTitle,
          message: `Approved! +${rewardStamps} bonus stamp(s) added to your loyalty card.${bankedDelta > 0 ? ' Your 10th Free Play is now READY!' : ''}`,
          createdAt: nowIso
        });
      }

      const nextChallengesCompleted = Number(cust.challengesCompleted || 0) + 1;
      const badgeRes = computeUpdatedBadges(cust, {
        challengesCompleted: nextChallengesCompleted,
        completedCards: (cust.freeRedeemed || 0) + nextBanked,
        nowIso
      });
      badgeRes.newlyUnlocked.forEach(b => {
        nextPopups.push({
          id: 'POP-BADGE-' + b.id + '-' + Date.now(),
          iconType: 'gift',
          badge: 'BADGE UNLOCKED',
          title: b.name,
          message: `You unlocked the ${b.name} badge!`,
          createdAt: nowIso
        });
      });

      const updatedCust = {
        ...cust,
        stamps: nextStamps,
        bankedFreePlays: nextBanked,
        freeReady: nextFreeReady,
        cycleRefCount: nextCycleCount,
        cycleRefClaimed: nextCycleClaimed,
        badges: badgeRes.badges,
        specialRewards: nextSpecialRewards.slice(0, 50),
        challengesCompleted: nextChallengesCompleted,
        recentHistory: nextHistory.slice(0, 40),
        unreadPopups: nextPopups.slice(-20),
        updatedAt: nowIso
      };

      tx.set(reqRef, {
        id: requestId,
        action: 'CHALLENGE_APPROVE',
        actorUid: admin.uid,
        targetMemberId: cust.id,
        createdAt: nowIso
      });
      tx.update(progRef, {
        status: 'APPROVED',
        rewardGranted: true,
        reviewedAt: nowIso,
        reviewedBy: admin.staffId,
        reviewNote: 'Approved by Admin',
        updatedAt: nowIso
      });
      tx.update(custRef, {
        stamps: updatedCust.stamps,
        bankedFreePlays: updatedCust.bankedFreePlays,
        freeReady: updatedCust.freeReady,
        cycleRefCount: updatedCust.cycleRefCount,
        cycleRefClaimed: updatedCust.cycleRefClaimed,
        badges: updatedCust.badges,
        specialRewards: updatedCust.specialRewards,
        challengesCompleted: updatedCust.challengesCompleted,
        recentHistory: updatedCust.recentHistory,
        unreadPopups: updatedCust.unreadPopups,
        updatedAt: nowIso
      });
      tx.set(custCommRef, buildCommunityProfilePayload(
        updatedCust,
        custCommSnap.exists() ? custCommSnap.data() : null,
        {
          now,
          nowIso,
          stampsDelta: rewardType === 'STAMP' ? rewardStamps : 0,
          challengeDelta: 1,
          badges: badgeRes.badges
        }
      ));
      tx.set(doc(db, 'transactions', chTxnId), {
        id: chTxnId,
        customerId: cust.id,
        customerName: cust.name,
        type: 'CHALLENGE_BONUS',
        delta: (rewardType === 'STAMP' ? `+${rewardStamps} Stamp (${prog.challengeTitle})` : `Reward: ${rewardLabel}`).slice(0, 60),
        stampChange: stampsDelta,
        bankedChange: bankedDelta,
        staffId: admin.staffId,
        staffName: admin.displayName,
        time: nowIso,
        dayKey,
        undone: false,
        undoneBy: null,
        undoReason: null,
        qualifiedReferrerId: null,
        challengeId: prog.challengeId,
        requestId,
        note: prog.challengeTitle
      });
      tx.set(doc(db, 'stats', 'summary'), {
        totalMembers: increment(0),
        totalPaidPlays: increment(0),
        totalFreeRedeemed: increment(0),
        totalReferralBonuses: increment(0),
        totalChallengeBonuses: increment(1),
        updatedAt: nowIso
      }, { merge: true });
      tx.set(doc(db, 'stats_daily', dayKey), {
        dayKey,
        newSignups: increment(0),
        paidPlays: increment(0),
        freeRedeemed: increment(0),
        referralBonuses: increment(0),
        challengeBonuses: increment(1),
        updatedAt: nowIso
      }, { merge: true });
    });

    state.adminChallengeProgressLoaded = false;
    state.adminOverviewLoaded = false;
    state.adminTxnsLoaded = false;
    state.communityLoadedAt = 0;
    await loadAdminChallengeProgress(true);
    showToast('success', isApprove ? 'Challenge Approved' : 'Claim Rejected', isApprove ? 'Reward credited to member!' : 'Submission marked rejected.');
  } catch (err) {
    showToast('error', 'Action Failed', err.message || 'Could not update challenge claim.');
  } finally {
    state.busy = false;
    render();
  }
};

window.addVrGame = async (e) => {
  e.preventDefault();
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin') return;
  const name = document.getElementById('new-vr-game-name')?.value.trim();
  const category = document.getElementById('new-vr-game-cat')?.value.trim() || 'VR';
  if (!name) return;
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || ('game-' + Date.now());
  const nowIso = new Date().toISOString();
  try {
    await trackedSetDoc(doc(db, 'vrGames', id), {
      id,
      name: name.slice(0, 80),
      category: category.slice(0, 40),
      active: true,
      sortOrder: (state.vrGames?.length || 0) + 1,
      createdAt: nowIso,
      updatedAt: nowIso
    });
    document.getElementById('new-vr-game-name').value = '';
    await loadVrGames(true);
    showToast('success', 'VR Game Added', `${name} added to booth selector.`);
  } catch (err) {
    showToast('error', 'Add Game Failed', err.message);
  }
};

window.toggleVrGameActive = async (gameId, curActive) => {
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin') return;
  const existing = state.vrGames.find(g => g.id === gameId);
  const nowIso = new Date().toISOString();
  try {
    await trackedSetDoc(doc(db, 'vrGames', gameId), {
      id: gameId,
      name: existing?.name || gameId,
      category: existing?.category || 'VR',
      active: !curActive,
      sortOrder: existing?.sortOrder || 1,
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso
    });
    await loadVrGames(true);
  } catch (err) {
    showToast('error', 'Update Failed', err.message);
  }
};

window.seedDefaultVrGames = async () => {
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin') return;
  const nowIso = new Date().toISOString();
  try {
    for (const g of DEFAULT_VR_GAMES) {
      await trackedSetDoc(doc(db, 'vrGames', g.id), {
        ...g,
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }
    await loadVrGames(true);
    showToast('success', 'VR Catalog Synced', `${DEFAULT_VR_GAMES.length} VR games saved.`);
  } catch (err) {
    showToast('error', 'Sync Failed', err.message);
  }
};

window.syncAllCustomersToCommunity = async () => {
  if (!db || !state.staffProfile || state.staffProfile.role !== 'admin' || state.busy) return;
  state.busy = true;
  render();
  try {
    const [custSnaps, commSnaps] = await Promise.all([
      trackedGetDocs(collection(db, 'customers')),
      trackedGetDocs(collection(db, 'communityProfiles'))
    ]);
    const existingMap = new Map(commSnaps.docs.map(d => [d.id, d.data()]));
    const nowIso = new Date().toISOString();
    let count = 0;

    const docs = custSnaps.docs;
    for (let i = 0; i < docs.length; i += 350) {
      const batch = writeBatch(db);
      docs.slice(i, i + 350).forEach(d => {
        const cust = d.data();
        const prevComm = existingMap.get(cust.id) || null;
        const badgeRes = computeUpdatedBadges(cust, { nowIso });
        const payload = buildCommunityProfilePayload(
          { ...cust, badges: badgeRes.badges },
          prevComm,
          { nowIso, badges: badgeRes.badges }
        );
        batch.set(doc(db, 'communityProfiles', cust.id), payload);
        count += 1;
      });
      await batch.commit();
      trackFirebaseOps(0, count);
    }

    state.communityLoadedAt = 0;
    await loadCommunityProfiles(true);
    showToast('success', 'Leaderboard Synced', `Synced ${count} member(s) to the VR Community Leaderboard.`);
  } catch (err) {
    showToast('error', 'Sync Failed', err.message);
  } finally {
    state.busy = false;
    render();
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
    } else if (h.type === 'CHALLENGE_BONUS') {
      const m = String(h.delta || '').match(/\+(\d+)\s*(Bonus\s*)?Stamp/i);
      const count = m ? Math.max(1, parseInt(m[1], 10)) : (String(h.delta || '').includes('Stamp') ? 1 : 0);
      for (let k = 0; k < count; k++) {
        if (slots.length >= 9) slots = ['chal'];
        else slots.push('chal');
      }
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
  const hasRefOnCard = types.includes('ref');
  const rawClaimed = Boolean(cust.cycleRefClaimed);
  const cycleClaimed = rawClaimed && !showAllNine && hasRefOnCard;
  const cycleCount = cycleClaimed ? 3 : (showAllNine && rawClaimed ? 0 : Number(cust.cycleRefCount || 0));
  return { cycleClaimed, cycleCount };
}

function renderCustomerCommunityBanner(cust) {
  const badgesCount = getBadgeProgressList(cust).filter(b => b.unlocked).length;
  const availSpecial = (cust.specialRewards || []).filter(r => r.status === 'AVAILABLE').length;
  const totalRewardsReady = (cust.bankedFreePlays || 0) + availSpecial;
  const weekPlays = cust.weeklyStats?.weekKey === getWeekKey() ? Number(cust.weeklyStats?.plays || 0) : 0;

  return `
    <div class="max-w-md mx-auto vr-cyber text-white rounded-3xl p-4 shadow-md space-y-3">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${cust.photo}" alt="${escapeHtml(cust.name)}" class="w-11 h-11 rounded-2xl object-cover border-2 border-indigo-400/70 flex-shrink-0 bg-slate-800" />
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] font-black uppercase tracking-wider text-cyan-300">VR Community</span>
              <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-amber-300 font-bold">${escapeHtml(cust.id)}</span>
            </div>
            <p class="text-sm font-black truncate">${escapeHtml(cust.name)}</p>
          </div>
        </div>
        <button onclick="openCustomerSection('REWARDS', 'REWARDS')" class="px-2.5 py-1.5 rounded-xl text-left ${totalRewardsReady > 0 ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white'} flex-shrink-0">
          <p class="text-[9px] font-extrabold uppercase opacity-80">Rewards</p>
          <p class="text-xs font-black">${totalRewardsReady} Ready</p>
        </button>
      </div>
      <div class="grid grid-cols-3 gap-2 text-center">
        <button onclick="openCustomerSection('CHALLENGES')" class="rounded-xl bg-white/10 hover:bg-white/15 px-2 py-2 transition">
          <p class="text-[10px] text-slate-300 font-bold">This Week</p>
          <p class="text-xs font-black text-cyan-300 mt-0.5">${weekPlays} Plays</p>
        </button>
        <button onclick="openCustomerSection('COMMUNITY', 'ACHIEVEMENTS')" class="rounded-xl bg-white/10 hover:bg-white/15 px-2 py-2 transition">
          <p class="text-[10px] text-slate-300 font-bold">Badges</p>
          <p class="text-xs font-black text-amber-300 mt-0.5">${badgesCount}/${BADGE_CATALOG.length}</p>
        </button>
        <button onclick="openCustomerSection('COMMUNITY', 'LEADERBOARD')" class="rounded-xl bg-white/10 hover:bg-white/15 px-2 py-2 transition">
          <p class="text-[10px] text-slate-300 font-bold">Referrals</p>
          <p class="text-xs font-black text-emerald-300 mt-0.5">${cust.qualifiedReferrals || 0} Joined</p>
        </button>
      </div>
    </div>
  `;
}

window.openCustomerSection = (tab, subTab = '') => {
  state.customerTab = tab;
  if (tab === 'COMMUNITY' && subTab) state.communitySubTab = subTab;
  if (tab === 'REWARDS' && subTab) state.rewardsSubTab = subTab;
  render();
};

function renderLoyaltyCard(cust) {
  const banked = cust.bankedFreePlays || 0;
  const stamps = cust.stamps || 0;
  const showAllNine = banked > 0 && stamps === 0;
  const directPassUrl = getPortalUrl(`member=${cust.id}`);
  const stampTypes = getCurrentCardStampTypes(cust);
  const paidStampCount = stampTypes.filter(t => t === 'paid').length;
  const refStampCount = stampTypes.filter(t => t === 'ref').length;
  const chalStampCount = stampTypes.filter(t => t === 'chal').length;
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
    } else if (kind === 'chal') {
      boxesHTML += `<div class="aspect-square rounded-xl border-2 border-emerald-500 bg-emerald-600 text-white shadow-sm flex flex-col items-center justify-center p-1" title="Challenge Bonus Stamp #${i}">
           <img src="./pdvr_logo-D3KNpztM.png" alt="Challenge Stamp" class="w-6 h-6 rounded-md object-cover border border-white/40" />
           <span class="text-[8px] font-black tracking-wide leading-none mt-0.5">BONUS</span>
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

  return `
    <div class="max-w-md mx-auto space-y-3">
      ${renderCustomerCommunityBanner(cust)}

      <div class="rounded-3xl overflow-hidden border border-[#E2D6BE] shadow-sm bg-[#F5EFE2] text-slate-900">
        <!-- Warm Cream Split Header: Left Details + Large Bold Amber ID | Right Tap-to-Zoom QR -->
        <div class="bg-[#EADFC8] px-4 py-4 border-b border-[#DFD2B6] flex items-center justify-between gap-3">
          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="inline-flex items-center gap-1.5">
              <img src="./pdvr_logo-D3KNpztM.png" alt="PDVR" class="w-5 h-5 rounded-md object-cover border border-white/80" />
              <span class="text-[10px] font-black uppercase tracking-[0.18em] text-[#6E5F44]">My Loyalty Card</span>
            </div>
            <h2 class="text-base font-bold text-slate-950 leading-snug break-words">
              ${escapeHtml(cust.name)}
            </h2>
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
              <span>${paidStampCount} Paid • ${refStampCount} Ref${chalStampCount > 0 ? ` • ${chalStampCount} Bonus` : ''}</span>
              <span>${stampTypes.length}/9 Stamps</span>
            </div>
            <div class="grid grid-cols-5 gap-2">${boxesHTML}</div>
          </div>

          <div class="rounded-2xl p-3 border ${cycleClaimed ? 'bg-emerald-50/90 border-emerald-200' : 'bg-white/75 border-[#E2D6BE]'}">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-extrabold uppercase ${cycleClaimed ? 'text-emerald-800' : 'text-[#6F6249]'}">3-Friend Referral Bonus</span>
              <span class="px-2.5 py-0.5 rounded-full bg-white text-[10px] font-extrabold border ${cycleClaimed ? 'text-emerald-700 border-emerald-200' : 'text-[#6F6249] border-[#D8C9AA]'}">
                ${cycleClaimed ? '1/1 CLAIMED' : `${cycleCount} / 3 PLAYED`}
              </span>
            </div>
            <p class="text-[11px] text-slate-600 mt-1 leading-relaxed">
              ${cycleClaimed
      ? 'Bonus stamp earned on this card! Complete your 9 stamps to unlock another 3-friend referral bonus.'
      : `Refer ${3 - cycleCount} more friend(s) who complete 1 paid play to earn +1 bonus stamp.`}
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Links to Community & Dashboard Sections -->
      <div class="grid grid-cols-2 gap-2.5">
        <button onclick="openCustomerSection('CHALLENGES')"
          class="bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:border-indigo-300 shadow-sm transition flex items-center gap-3">
          <span class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">${ICONS.target}</span>
          <div class="min-w-0">
            <p class="text-xs font-black text-slate-900 truncate">Weekly Challenges</p>
            <p class="text-[10px] text-slate-500 truncate">Earn bonus stamps</p>
          </div>
        </button>
        <button onclick="openCustomerSection('COMMUNITY', 'LEADERBOARD')"
          class="bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:border-amber-300 shadow-sm transition flex items-center gap-3">
          <span class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">${ICONS.trophy}</span>
          <div class="min-w-0">
            <p class="text-xs font-black text-slate-900 truncate">Leaderboard</p>
            <p class="text-[10px] text-slate-500 truncate">Top VR gamers</p>
          </div>
        </button>
        <button onclick="openCustomerSection('COMMUNITY', 'REFERRALS')"
          class="bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:border-emerald-300 shadow-sm transition flex items-center gap-3">
          <span class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">${ICONS.users}</span>
          <div class="min-w-0">
            <p class="text-xs font-black text-slate-900 truncate">My Referral Code</p>
            <p class="text-[10px] text-slate-500 font-mono truncate">${escapeHtml(cust.id)}</p>
          </div>
        </button>
        <button onclick="openCustomerSection('REWARDS', 'HISTORY')"
          class="bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:border-cyan-300 shadow-sm transition flex items-center gap-3">
          <span class="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center flex-shrink-0">${ICONS.history}</span>
          <div class="min-w-0">
            <p class="text-xs font-black text-slate-900 truncate">My Game History</p>
            <p class="text-[10px] text-slate-500 truncate">${cust.paidPlays || 0} sessions</p>
          </div>
        </button>
      </div>

      <!-- Two Clean Bottom Invite Tiles -->
      <div class="grid grid-cols-2 gap-3">
        <button onclick="shareWhatsApp('${escapeHtml(escapeJsArg(cust.id))}')"
          class="bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:border-emerald-300 shadow-sm transition space-y-1.5">
          <span class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">${ICONS.share}</span>
          <div>
            <p class="text-xs font-black text-slate-900 leading-snug">Invite on WhatsApp</p>
            <p class="text-[11px] text-slate-500 mt-0.5">Earn 3-friend bonus</p>
          </div>
        </button>
        <button onclick="nativeShareInvite('${escapeHtml(escapeJsArg(cust.id))}')"
          class="bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:border-[#B9A47C] shadow-sm transition space-y-1.5">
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
          Sign Out / Switch Loyalty Card
        </button>
      </div>
    </div>
  `;
}

function renderCustomerChallengesSection(cust) {
  if (!state.challengesLoaded) loadChallenges();
  if (state.myChallengeProgressLoadedFor !== cust.id) loadMyChallengeProgress(cust.id);

  const todayKey = getDayKey();
  const activeChallenges = (state.challenges || []).filter(ch => isChallengeActiveOnDay(ch, todayKey));

  return `
    <div class="max-w-md mx-auto space-y-4">
      <div class="vr-cyber text-white rounded-3xl p-5 space-y-2 shadow-md">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-indigo-500/30 border border-indigo-400/40 text-cyan-300 flex items-center justify-center">${ICONS.target}</span>
            <div>
              <h2 class="text-base font-black">Weekly VR Challenges</h2>
              <p class="text-[11px] text-slate-300">Complete challenges to earn bonus stamps &amp; rewards</p>
            </div>
          </div>
          <button onclick="loadChallenges(true); loadMyChallengeProgress('${escapeHtml(escapeJsArg(cust.id))}', true);"
            class="px-2.5 py-1 rounded-xl bg-white/10 text-[11px] font-bold text-cyan-300">
            Refresh
          </button>
        </div>
      </div>

      ${activeChallenges.length === 0 ? `
        <div class="app-card rounded-3xl p-6 text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">${ICONS.gamepad}</div>
          <p class="text-sm font-black text-slate-900">No Active Weekly Challenges Yet</p>
          <p class="text-xs text-slate-500">Check back soon! Our VR arena launches fresh weekly challenges every week.</p>
        </div>
      ` : activeChallenges.map(ch => {
    const prog = state.myChallengeProgress[ch.id] || null;
    const status = prog?.status || 'IN_PROGRESS';
    const target = Number(ch.targetCount || 1);
    const cur = Math.min(target, Number(prog?.progressCount || 0));
    const pct = status === 'APPROVED' ? 100 : Math.min(100, Math.round((cur / target) * 100));
    const badgeCls = status === 'APPROVED'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : status === 'PENDING_APPROVAL'
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : status === 'REJECTED'
          ? 'bg-rose-100 text-rose-700 border-rose-200'
          : 'bg-indigo-50 text-indigo-700 border-indigo-200';
    const statusLabel = status === 'APPROVED'
      ? 'APPROVED & REWARDED'
      : status === 'PENDING_APPROVAL'
        ? 'PENDING ADMIN APPROVAL'
        : status === 'REJECTED'
          ? 'NEEDS RETRY'
          : 'IN PROGRESS';

    return `
          <div class="app-card rounded-3xl p-4 space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 text-slate-600">
                  ${escapeHtml(CHALLENGE_TYPE_META[ch.type]?.shortLabel || ch.type)}
                </span>
                <h3 class="text-sm font-black text-slate-900 mt-1">${escapeHtml(ch.title)}</h3>
              </div>
              <span class="px-2.5 py-1 rounded-full border text-[10px] font-black flex-shrink-0 ${badgeCls}">
                ${statusLabel}
              </span>
            </div>

            ${ch.description ? `<p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(ch.description)}</p>` : ''}

            <div class="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span class="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
                Reward: ${escapeHtml(ch.rewardLabel)}
              </span>
              <span class="text-slate-500">Ends ${escapeHtml(ch.endDate)}</span>
              ${ch.targetGame ? `<span class="text-indigo-600">Game: ${escapeHtml(ch.targetGame)}</span>` : ''}
              ${ch.targetScore ? `<span class="text-indigo-600">Target Score: ${Number(ch.targetScore).toLocaleString()}</span>` : ''}
            </div>

            <div class="space-y-1">
              <div class="flex justify-between text-[11px] font-bold text-slate-600">
                <span>${ch.type === 'UNIQUE_GAMES' ? 'Different VR Games' : ch.type === 'REFERRALS_WEEK' ? 'Qualified Friends' : 'Completion'}</span>
                <span>${status === 'APPROVED' ? `${target}/${target}` : `${cur}/${target}`} (${pct}%)</span>
              </div>
              <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full ${status === 'APPROVED' ? 'bg-emerald-500' : 'vr-gradient'} rounded-full transition-all" style="width:${Math.max(4, pct)}%"></div>
              </div>
              ${prog?.uniqueGames?.length ? `<p class="text-[10px] text-slate-500">Played: ${prog.uniqueGames.map(escapeHtml).join(', ')}</p>` : ''}
              ${prog?.bestScore !== null && prog?.bestScore !== undefined ? `<p class="text-[10px] text-indigo-600 font-bold">Best Score: ${Number(prog.bestScore).toLocaleString()}</p>` : ''}
            </div>

            ${ch.type === 'GAME_SCORE_OR_BEAT' && status !== 'APPROVED' ? `
              <button onclick="openChallengeSubmitModal('${escapeHtml(escapeJsArg(ch.id))}')"
                class="w-full py-2.5 rounded-2xl ${status === 'PENDING_APPROVAL' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'vr-gradient text-white shadow-sm'} text-xs font-extrabold">
                ${status === 'PENDING_APPROVAL' ? 'Update Submitted Score / Note' : 'Submit Score / Completion Claim'}
              </button>
            ` : ''}
          </div>
        `;
  }).join('')}
    </div>
  `;
}

function renderCustomerReferralSection(cust) {
  loadMyPendingReferrals(cust.id);
  const qualifiedRefs = cust.referralsList || [];
  const qualifiedIds = new Set(qualifiedRefs.map(r => r.refereeId));
  const pendingOnly = (state.pendingReferrals || []).filter(p => !qualifiedIds.has(p.refereeId));
  const refs = [...pendingOnly, ...qualifiedRefs];
  const { cycleClaimed, cycleCount } = getEffectiveCycleStatus(cust);
  const inviteUrl = getPortalUrl(`ref=${cust.id}`);

  return `
    <div class="max-w-md mx-auto space-y-4">
      <div class="app-card rounded-3xl p-5 space-y-3.5">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-black text-slate-900">My Referral Code</h2>
          <span class="px-2.5 py-1 rounded-full border text-xs font-extrabold ${cycleClaimed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}">
            ${cycleClaimed ? 'Bonus Claimed (3/3)' : `${cycleCount} / 3 This Card`}
          </span>
        </div>

        <div class="vr-cyber text-white rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <p class="text-[10px] uppercase tracking-wider font-bold text-cyan-300">Your Unique Code</p>
            <p class="text-xl font-mono font-black tracking-wider text-amber-300 mt-0.5">${escapeHtml(cust.id)}</p>
          </div>
          <button onclick="copyText('${escapeHtml(escapeJsArg(cust.id))}', 'Referral Code')"
            class="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 flex-shrink-0">
            ${ICONS.copy}<span>Copy Code</span>
          </button>
        </div>

        <p class="text-xs text-slate-600 leading-relaxed">
          Invite friends with your code or link! When <strong>3 new friends</strong> register and complete their <strong>first paid VR game</strong>, you earn <strong>+1 bonus stamp</strong> toward your free 10th play.
        </p>

        <div class="grid grid-cols-2 gap-2.5">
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
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-black text-slate-900">Invited Friends (${refs.length})</h3>
          <span class="text-xs font-bold text-emerald-700">${cust.qualifiedReferrals || 0} Qualified</span>
        </div>
        ${refs.length === 0 ? `<p class="text-xs text-slate-500 text-center py-4">No referrals yet. Share your code above.</p>` : `
          <div class="space-y-2">
            ${refs.map(r => `
              <div class="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl p-3">
                <div>
                  <p class="text-xs font-extrabold text-slate-900">${escapeHtml(r.refereeName)}</p>
                  <p class="text-[11px] text-slate-500 font-mono">${escapeHtml(r.refereeId)}</p>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold ${r.status === 'QUALIFIED'
        ? 'bg-emerald-100 text-emerald-700'
        : r.status === 'CYCLE_CAPPED'
          ? 'bg-slate-200 text-slate-700'
          : 'bg-amber-100 text-amber-700'
      }">
                  ${r.status === 'CYCLE_CAPPED' ? 'CARD CAP REACHED' : escapeHtml(r.status)}
                </span>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

function renderCustomerLeaderboardSection(cust) {
  loadCommunityProfiles();
  const period = state.leaderboardPeriod || 'WEEKLY';
  const category = state.leaderboardCategory || 'TOP_GAMERS';
  const rows = rankLeaderboard(state.communityProfiles, { period, category });

  return `
    <div class="max-w-md mx-auto space-y-4">
      <div class="app-card rounded-3xl p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">${ICONS.trophy}</span>
            <div>
              <h2 class="text-base font-black text-slate-900">Leaderboard</h2>
              <p class="text-[11px] text-slate-500">${period === 'WEEKLY' ? `Week ${getWeekKey()}` : `Month ${getMonthKey()}`}</p>
            </div>
          </div>
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button onclick="state.leaderboardPeriod='WEEKLY'; render();"
              class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${period === 'WEEKLY' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}">
              Weekly
            </button>
            <button onclick="state.leaderboardPeriod='MONTHLY'; render();"
              class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${period === 'MONTHLY' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}">
              Monthly
            </button>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-1.5">
          ${[
      ['TOP_GAMERS', 'Top Gamers'],
      ['MOST_ACTIVE', 'Most Active'],
      ['REFERRAL_CHAMPIONS', 'Referrals']
    ].map(([cat, lbl]) => `
            <button onclick="state.leaderboardCategory='${cat}'; render();"
              class="py-2 px-2 rounded-xl text-[11px] font-extrabold border transition ${category === cat ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}">
              ${lbl}
            </button>
          `).join('')}
        </div>

        ${rows.length === 0 ? `
          <div class="text-center py-6 space-y-1.5">
            <p class="text-xs font-bold text-slate-700">No rankings yet for this period</p>
            <p class="text-[11px] text-slate-500">Play VR games or refer friends to climb the PDVR leaderboard!</p>
          </div>
        ` : `
          <div class="space-y-2">
            ${rows.map((r, idx) => {
      const isMe = r.id === cust.id;
      const rankBadge = idx === 0
        ? 'bg-amber-400 text-slate-950'
        : idx === 1
          ? 'bg-slate-300 text-slate-900'
          : idx === 2
            ? 'bg-amber-700 text-white'
            : 'bg-slate-200 text-slate-700';
      const metricText = category === 'REFERRAL_CHAMPIONS'
        ? `${r.periodRefs} Ref (${r.totalRefs} Total)`
        : category === 'MOST_ACTIVE'
          ? `${r.periodPlays} Plays • ${r.uniqueGamesCount} Games`
          : `${r.gamerScore} pts • ${r.challenges} Chal`;

      return `
                <div class="flex items-center justify-between gap-2 p-3 rounded-2xl border ${isMe ? 'bg-indigo-50 border-indigo-300' : 'bg-slate-50 border-slate-200'}">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-7 h-7 rounded-full ${rankBadge} text-xs font-black flex items-center justify-center flex-shrink-0">${idx + 1}</span>
                    <div class="min-w-0">
                      <p class="text-xs font-black text-slate-900 truncate">
                        ${escapeHtml(r.name)} ${isMe ? '<span class="text-indigo-600">(You)</span>' : ''}
                      </p>
                      <p class="text-[10px] font-mono text-slate-500">${escapeHtml(r.id)} • ${r.badgesCount} Badge(s)</p>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-[11px] font-extrabold text-indigo-700 flex-shrink-0">
                    ${escapeHtml(metricText)}
                  </span>
                </div>
              `;
    }).join('')}
          </div>
        `}
        <button onclick="loadCommunityProfiles(true)" class="w-full py-2 rounded-xl bg-slate-100 text-slate-600 text-[11px] font-bold">
          Refresh Rankings
        </button>
      </div>
    </div>
  `;
}

function renderCustomerAchievementsSection(cust) {
  const list = getBadgeProgressList(cust);
  const unlockedCount = list.filter(b => b.unlocked).length;
  const iconMap = {
    bolt: ICONS.bolt,
    compass: ICONS.compass,
    trophy: ICONS.trophy,
    users: ICONS.users,
    gift: ICONS.gift,
    medal: ICONS.medal
  };

  return `
    <div class="max-w-md mx-auto space-y-4">
      <div class="app-card rounded-3xl p-5 space-y-3.5">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-base font-black text-slate-900">My Achievements</h2>
            <p class="text-xs text-slate-500">Unlock badges as you play, explore &amp; invite friends</p>
          </div>
          <span class="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-black">
            ${unlockedCount}/${list.length}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          ${list.map(b => `
            <div class="rounded-2xl p-3.5 border ${b.unlocked ? 'bg-gradient-to-br from-indigo-50 to-amber-50/70 border-indigo-300 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-75'} space-y-2">
              <div class="flex items-center justify-between">
                <span class="w-9 h-9 rounded-xl flex items-center justify-center ${b.unlocked ? 'vr-gradient text-white shadow-sm' : 'bg-slate-200 text-slate-500'}">
                  ${iconMap[b.icon] || ICONS.medal}
                </span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${b.unlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                  ${b.unlocked ? b.tier : 'LOCKED'}
                </span>
              </div>
              <div>
                <p class="text-xs font-black text-slate-900">${escapeHtml(b.name)}</p>
                <p class="text-[10px] text-slate-600 mt-0.5 leading-snug">${escapeHtml(b.description)}</p>
              </div>
              <p class="text-[10px] font-extrabold ${b.unlocked ? 'text-emerald-700' : 'text-indigo-600'}">
                ${b.unlocked ? 'Unlocked' : escapeHtml(b.progressLabel)}
              </p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderCustomerHistorySection(cust) {
  const hist = cust.recentHistory || [];
  const uniqueGames = collectCustomerUniqueGames(cust);

  return `
    <div class="max-w-md mx-auto app-card rounded-3xl p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-black text-slate-900">My Game History</h2>
        <span class="text-xs font-bold text-indigo-600">${uniqueGames.length} VR Titles</span>
      </div>
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
          <p class="text-[10px] font-bold text-slate-500 uppercase">Paid Plays</p>
          <p class="text-lg font-black text-slate-900 mt-0.5">${cust.paidPlays || 0}</p>
        </div>
        <div class="bg-amber-50 p-2.5 rounded-2xl border border-amber-200">
          <p class="text-[10px] font-bold text-amber-700 uppercase">Free Used</p>
          <p class="text-lg font-black text-amber-700 mt-0.5">${cust.freeRedeemed || 0}</p>
        </div>
        <div class="bg-indigo-50 p-2.5 rounded-2xl border border-indigo-200">
          <p class="text-[10px] font-bold text-indigo-700 uppercase">Challenges</p>
          <p class="text-lg font-black text-indigo-700 mt-0.5">${cust.challengesCompleted || 0}</p>
        </div>
      </div>
      ${hist.length === 0 ? `<p class="text-xs text-slate-500 text-center py-6">No plays recorded yet.</p>` : `
        <div class="space-y-2">
          ${hist.map(h => `
            <div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <p class="text-xs font-extrabold text-slate-900">${escapeHtml(h.gameName || h.type.replace(/_/g, ' '))}</p>
                  ${h.beatGame ? `<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-black">BEAT</span>` : ''}
                </div>
                <p class="text-[11px] text-slate-500">
                  ${escapeHtml(formatShortTime(h.time))}${h.note ? ' • ' + escapeHtml(h.note) : ''}
                </p>
              </div>
              <span class="text-xs font-extrabold text-indigo-600 flex-shrink-0">${escapeHtml(h.delta)}</span>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderCustomerRewardsSection(cust) {
  const banked = cust.bankedFreePlays || 0;
  const specialRewards = cust.specialRewards || [];
  const availableRewards = specialRewards.filter(r => r.status === 'AVAILABLE');
  const redeemedRewards = specialRewards.filter(r => r.status === 'REDEEMED');

  return `
    <div class="max-w-md mx-auto space-y-4">
      <div class="app-card rounded-3xl p-5 space-y-3.5">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-black text-slate-900">My Rewards</h2>
          <button onclick="openLargeQRModal('${escapeHtml(escapeJsArg(cust.id))}', '${escapeHtml(escapeJsArg(cust.name))}')"
            class="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-extrabold flex items-center gap-1">
            ${ICONS.qr}<span>Show Pass QR</span>
          </button>
        </div>

        <div class="rounded-2xl p-4 border ${banked > 0 ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'} flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="w-10 h-10 rounded-xl ${banked > 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-500'} flex items-center justify-center flex-shrink-0">
              ${ICONS.gift}
            </span>
            <div>
              <p class="text-sm font-black text-slate-900">${banked} Free VR Play${banked === 1 ? '' : 's'}</p>
              <p class="text-[11px] text-slate-600">${banked > 0 ? 'Show your QR code at the VR counter to redeem' : `${9 - (cust.stamps || 0)} more stamp(s) to unlock next Free Play`}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[10px] font-black ${banked > 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-600'}">
            ${banked > 0 ? 'READY' : `${cust.stamps || 0}/9`}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2.5 text-center">
          <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <p class="text-[10px] font-bold text-slate-500 uppercase">Free Plays Used</p>
            <p class="text-lg font-black text-slate-900 mt-0.5">${cust.freeRedeemed || 0}</p>
          </div>
          <div class="bg-emerald-50 p-3 rounded-2xl border border-emerald-200">
            <p class="text-[10px] font-bold text-emerald-700 uppercase">Special Rewards</p>
            <p class="text-lg font-black text-emerald-700 mt-0.5">${availableRewards.length} Ready</p>
          </div>
        </div>
      </div>

      <div class="app-card rounded-3xl p-5 space-y-3">
        <h3 class="text-sm font-black text-slate-900">Challenge Special Rewards</h3>
        ${specialRewards.length === 0 ? `
          <p class="text-xs text-slate-500 text-center py-4">Complete Weekly VR Challenges to unlock special rewards here.</p>
        ` : `
          <div class="space-y-2">
            ${[...availableRewards, ...redeemedRewards].map(r => `
              <div class="flex items-center justify-between gap-2 p-3 rounded-2xl border ${r.status === 'AVAILABLE' ? 'bg-emerald-50/80 border-emerald-200' : 'bg-slate-50 border-slate-200 opacity-70'}">
                <div>
                  <p class="text-xs font-black text-slate-900">${escapeHtml(r.title)}</p>
                  <p class="text-[10px] text-slate-500">Issued ${escapeHtml(formatShortTime(r.issuedAt))}${r.redeemedAt ? ' • Redeemed ' + escapeHtml(formatShortTime(r.redeemedAt)) : ''}</p>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-black ${r.status === 'AVAILABLE' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}">
                  ${escapeHtml(r.status)}
                </span>
              </div>
            `).join('')}
          </div>
        `}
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
        <input id="reg-mobile" type="tel" required placeholder="10-digit mobile number"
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
        <p class="text-[11px] text-slate-500 mt-1">Counts toward your friend's 3-referral bonus after your first paid VR play.</p>
      </div>

      <button type="submit" ${state.busy ? 'disabled' : ''} class="w-full py-3.5 rounded-2xl vr-gradient text-white font-black text-sm shadow-md">
        ${state.busy ? 'Creating Pass...' : 'Create Digital Pass'}
      </button>
    </form>
  `;
}

function renderCustomerPortal(root, nav, badge, subtitle) {
  if (badge) {
    badge.textContent = 'VR Community';
    badge.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200';
  }
  if (subtitle) subtitle.textContent = 'Digital Loyalty Card & VR Community';

  const cust = state.activeCustomer;
  const activeNavKey = (['COMMUNITY', 'LEADERBOARD', 'REFERRALS', 'ACHIEVEMENTS'].includes(state.customerTab))
    ? 'COMMUNITY'
    : (['REWARDS', 'HISTORY'].includes(state.customerTab))
      ? 'REWARDS'
      : state.customerTab;

  nav.classList.remove('hidden');
  nav.innerHTML = `
    <div class="max-w-md mx-auto grid grid-cols-5 gap-0.5 px-1.5 pt-1.5">
      ${[
      ['CARD', 'My Card', ICONS.card],
      ['CHALLENGES', 'Challenges', ICONS.target],
      ['COMMUNITY', 'Community', ICONS.trophy],
      ['REWARDS', 'Rewards', ICONS.gift],
      ['REGISTER', 'New Pass', ICONS.userPlus]
    ].map(([tab, label, icon]) => `
        <button onclick="state.customerTab='${tab}'; render();"
          class="flex flex-col items-center py-1.5 rounded-xl text-[10px] font-bold transition ${activeNavKey === tab ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
      }">
          ${icon}<span class="mt-0.5 truncate max-w-full">${label}</span>
        </button>
      `).join('')}
    </div>
  `;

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
    root.innerHTML = `
      ${renderAuthErrorBanner()}
      <form onsubmit="customerSignIn(event)" class="max-w-md mx-auto app-card rounded-3xl p-6 space-y-4 mt-4">
        <div>
          <h2 class="text-lg font-black text-slate-900">Sign In to Your Loyalty Card</h2>
          <p class="text-xs text-slate-500 mt-0.5">Enter your registered Mobile Number and 4-digit Pass PIN.</p>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 block mb-1">Registered Mobile Number</label>
          <input id="cust-login-mobile" type="tel" required autocomplete="tel" placeholder="10-digit mobile number"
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
  } else if (state.customerTab === 'CHALLENGES') {
    root.innerHTML = renderCustomerChallengesSection(cust);
  } else if (state.customerTab === 'COMMUNITY' || state.customerTab === 'LEADERBOARD' || state.customerTab === 'REFERRALS' || state.customerTab === 'ACHIEVEMENTS') {
    const sub = state.customerTab === 'LEADERBOARD'
      ? 'LEADERBOARD'
      : state.customerTab === 'REFERRALS'
        ? 'REFERRALS'
        : state.customerTab === 'ACHIEVEMENTS'
          ? 'ACHIEVEMENTS'
          : (state.communitySubTab || 'LEADERBOARD');
    state.communitySubTab = sub;
    const subPills = `
      <div class="max-w-md mx-auto grid grid-cols-3 gap-1.5 mb-4 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
        ${[
      ['LEADERBOARD', 'Leaderboard'],
      ['REFERRALS', 'Referral Code'],
      ['ACHIEVEMENTS', 'Achievements']
    ].map(([k, lbl]) => `
          <button onclick="openCustomerSection('COMMUNITY', '${k}')"
            class="py-2 px-2 rounded-xl text-[11px] font-extrabold transition ${sub === k ? 'vr-gradient text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
            ${lbl}
          </button>
        `).join('')}
      </div>
    `;
    const bodyHtml = sub === 'REFERRALS'
      ? renderCustomerReferralSection(cust)
      : sub === 'ACHIEVEMENTS'
        ? renderCustomerAchievementsSection(cust)
        : renderCustomerLeaderboardSection(cust);
    root.innerHTML = subPills + bodyHtml;
  } else if (state.customerTab === 'REWARDS' || state.customerTab === 'HISTORY') {
    const sub = state.customerTab === 'HISTORY' ? 'HISTORY' : (state.rewardsSubTab || 'REWARDS');
    state.rewardsSubTab = sub;
    const subPills = `
      <div class="max-w-md mx-auto grid grid-cols-2 gap-1.5 mb-4 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
        ${[
      ['REWARDS', 'My Rewards'],
      ['HISTORY', 'My Game History']
    ].map(([k, lbl]) => `
          <button onclick="openCustomerSection('REWARDS', '${k}')"
            class="py-2 px-2 rounded-xl text-xs font-extrabold transition ${sub === k ? 'vr-gradient text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
            ${lbl}
          </button>
        `).join('')}
      </div>
    `;
    root.innerHTML = subPills + (sub === 'HISTORY' ? renderCustomerHistorySection(cust) : renderCustomerRewardsSection(cust));
  }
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

  if (subtitle) subtitle.textContent = `${state.staffProfile.displayName} (${state.staffProfile.staffId}) • v11`;
  nav.classList.remove('hidden');
  nav.innerHTML = `
    <div class="max-w-md mx-auto grid grid-cols-4 gap-1 px-2 pt-1.5">
      ${[
      ['SCAN', 'Scan', ICONS.qr],
      ['REGISTER', 'Register', ICONS.userPlus],
      ['SHIFT', 'My Shift', ICONS.history]
    ].map(([tab, label, icon]) => `
        <button onclick="switchStaffTab('${tab}')"
          class="flex flex-col items-center py-1.5 rounded-xl text-[11px] font-bold transition ${state.staffTab === tab ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
      }">
          ${icon}<span class="mt-0.5">${label}</span>
        </button>
      `).join('')}
      <button onclick="handleSignOut()" class="flex flex-col items-center py-1.5 rounded-xl text-[11px] font-bold text-rose-600">
        ${ICONS.logout}<span class="mt-0.5">Sign Out</span>
      </button>
    </div>
  `;

  if (state.staffTab === 'REGISTER') {
    root.innerHTML = renderRegistrationForm(false);
    return;
  }

  if (state.staffTab === 'SHIFT') {
    if (!state.shiftLoaded) loadStaffShiftTxns();
    root.innerHTML = `
      <div class="max-w-lg mx-auto app-card rounded-3xl p-5 space-y-4">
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
    `;
    return;
  }

  // Staff SCAN Tab
  if (!state.vrGamesLoaded) loadVrGames();
  const c = state.scannedCustomer;
  const isVerified = Boolean(state.verifiedToken);
  const vrGames = getActiveVrGamesList();
  const availRewards = (c?.specialRewards || []).filter(r => r.status === 'AVAILABLE');

  root.innerHTML = `
    <div class="max-w-lg mx-auto space-y-4">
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
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 font-mono text-xs font-extrabold text-indigo-700">${escapeHtml(c.id)}</span>
              <h3 class="text-lg font-black text-slate-900 truncate">${escapeHtml(c.name)}</h3>
              <p class="text-xs font-mono text-slate-500">${escapeHtml(maskMobile(c.mobile))}</p>
              <p class="text-xs font-extrabold ${(c.bankedFreePlays || 0) > 0 ? 'text-amber-600' : 'text-indigo-600'}">
                Stamps: ${c.stamps || 0}/9 ${(c.bankedFreePlays || 0) > 0 ? `• ${c.bankedFreePlays} Free Play(s) Ready` : ''}
              </p>
              ${availRewards.length > 0 ? `<p class="text-[11px] font-black text-emerald-700">${availRewards.length} Special Challenge Reward(s) Ready</p>` : ''}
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

          <div class="${isVerified ? '' : 'opacity-40 pointer-events-none'} transition space-y-3">
            <p class="text-xs font-extrabold text-slate-500 uppercase">3. Record Session &amp; Game (Optional for Challenges)</p>
            <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2.5">
              <div>
                <label class="text-[11px] font-bold text-slate-600 block mb-1">VR Game Played</label>
                <select onchange="state.staffSelectedGame=this.value" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold">
                  <option value="">General VR Session (or pick game)</option>
                  ${vrGames.map(g => `<option value="${escapeHtml(g.name)}" ${state.staffSelectedGame === g.name ? 'selected' : ''}>${escapeHtml(g.name)} (${escapeHtml(g.category || 'VR')})</option>`).join('')}
                </select>
              </div>
              <div class="flex flex-wrap gap-1.5">
                ${vrGames.slice(0, 4).map(g => `
                  <button type="button" onclick="state.staffSelectedGame='${escapeHtml(escapeJsArg(g.name))}'; render();"
                    class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${state.staffSelectedGame === g.name ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}">
                    ${escapeHtml(g.name)}
                  </button>
                `).join('')}
              </div>
              <div class="grid grid-cols-2 gap-2 items-center">
                <input type="number" min="0" value="${escapeHtml(state.staffScoreInput)}" oninput="state.staffScoreInput=this.value"
                  placeholder="Score (optional)" class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold" />
                <label class="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 cursor-pointer">
                  <input type="checkbox" ${state.staffBeatGame ? 'checked' : ''} onchange="state.staffBeatGame=this.checked" class="w-4 h-4 accent-indigo-600" />
                  <span class="text-[11px] font-bold text-slate-800">Beat Stage / Boss</span>
                </label>
              </div>
            </div>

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

            ${availRewards.length > 0 ? `
              <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-2">
                <p class="text-[11px] font-black uppercase text-emerald-800">Available Challenge Rewards</p>
                ${availRewards.map(r => `
                  <div class="flex items-center justify-between gap-2 bg-white border border-emerald-200 rounded-xl p-2.5">
                    <span class="text-xs font-extrabold text-slate-900 truncate">${escapeHtml(r.title)}</span>
                    <button onclick="redeemSpecialReward('${escapeHtml(escapeJsArg(r.id))}')" ${state.busy ? 'disabled' : ''}
                      class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black flex-shrink-0">
                      Redeem
                    </button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      ` : `
        <div class="app-card rounded-3xl p-8 text-center text-slate-500">
          <p class="text-sm font-bold text-slate-800">Ready to Scan</p>
          <p class="text-xs mt-1">Scan a player's QR code or enter their Member ID / Mobile number above.</p>
        </div>
      `}
    </div>
  `;
}

window.switchStaffTab = async (tab) => {
  await stopCameraScanner();
  state.staffTab = tab;
  render();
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

  if (subtitle) subtitle.textContent = `${state.staffProfile.displayName} • Management • v11`;
  nav.classList.remove('hidden');
  nav.innerHTML = `
    <div class="max-w-2xl mx-auto grid grid-cols-7 gap-0.5 px-1 pt-1.5">
      ${[
      ['OVERVIEW', 'Reports', ICONS.chart],
      ['MEMBERS', 'Members', ICONS.users],
      ['CHALLENGES', 'Quests', ICONS.target],
      ['STAFF', 'Staff', ICONS.shield],
      ['ACTIVITY', 'Activity', ICONS.history],
      ['USAGE', 'Usage', ICONS.gauge],
      ['SETTINGS', 'Setup', ICONS.settings]
    ].map(([tab, label, icon]) => `
        <button onclick="switchAdminTab('${tab}')"
          class="flex flex-col items-center py-1.5 rounded-xl text-[9px] sm:text-[10px] font-bold transition ${state.adminTab === tab ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
      }">
          ${icon}<span class="mt-0.5 truncate max-w-full">${label}</span>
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
          ${state.adminMembers.length === 0 ? `<p class="text-xs text-slate-500 text-center py-6">No members found.</p>` : state.adminMembers.map(c => `
            <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <div onclick="viewCustomerDetailAdmin('${escapeHtml(c.id)}')" class="flex items-center gap-3 min-w-0 cursor-pointer flex-1">
                <img src="${c.photo}" class="w-11 h-11 rounded-xl object-cover bg-slate-200 flex-shrink-0" />
                <div class="min-w-0">
                  <p class="text-xs font-extrabold text-slate-900 truncate">${escapeHtml(c.name)} <span class="font-mono text-indigo-600">(${escapeHtml(c.id)})</span></p>
                  <p class="text-[11px] text-slate-500">${escapeHtml(c.mobile)} • ${c.stamps || 0}/9 • Free: ${c.bankedFreePlays || 0}</p>
                </div>
              </div>
              <div class="flex items-center gap-1 flex-shrink-0">
                <button onclick="openEditCustomerModal('${escapeHtml(escapeJsArg(c.id))}')" class="p-2 rounded-xl bg-white border border-slate-200 text-slate-700" title="Edit">${ICONS.edit}</button>
                <button onclick="confirmDeleteCustomer('${escapeHtml(escapeJsArg(c.id))}', '${escapeHtml(escapeJsArg(c.name))}')" class="p-2 rounded-xl bg-white border border-rose-200 text-rose-600" title="Delete">${ICONS.trash}</button>
              </div>
            </div>
          `).join('')}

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

  if (state.adminTab === 'CHALLENGES') {
    if (!state.challengesLoaded) loadChallenges();
    if (!state.vrGamesLoaded) loadVrGames();
    if (!state.adminChallengeProgressLoaded) loadAdminChallengeProgress();

    const filter = state.adminChallengeFilter || 'PENDING_APPROVAL';
    const allProg = state.adminChallengeProgressList || [];
    const pendingCount = allProg.filter(p => p.status === 'PENDING_APPROVAL').length;
    const filteredProg = filter === 'ALL' ? allProg : allProg.filter(p => p.status === filter);
    const vrGames = state.vrGames || DEFAULT_VR_GAMES;

    root.innerHTML = `
      <div class="space-y-4">
        <div class="vr-cyber text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div>
            <h2 class="text-base font-black">Admin Challenge Management</h2>
            <p class="text-xs text-slate-300 mt-0.5">Create weekly challenges, track player progress &amp; approve rewards.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="openChallengeModal()" class="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black">
              + New Challenge
            </button>
            <button onclick="seedStarterChallenges()" ${state.busy ? 'disabled' : ''} class="px-3 py-2 rounded-xl bg-white/10 text-cyan-300 text-xs font-extrabold">
              Add 3 Weekly Starters
            </button>
          </div>
        </div>

        <!-- Customer Challenge Progress & Approval Queue -->
        <div class="app-card rounded-3xl p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-black text-slate-900">Player Progress &amp; Approvals</h3>
              ${pendingCount > 0 ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">${pendingCount} Pending</span>` : ''}
            </div>
            <button onclick="loadAdminChallengeProgress(true)" class="text-xs font-bold text-indigo-600">Refresh</button>
          </div>

          <div class="grid grid-cols-4 gap-1.5">
            ${[
      ['PENDING_APPROVAL', 'Pending'],
      ['IN_PROGRESS', 'Active'],
      ['APPROVED', 'Approved'],
      ['ALL', 'All']
    ].map(([k, lbl]) => `
              <button onclick="state.adminChallengeFilter='${k}'; render();"
                class="py-2 rounded-xl text-[11px] font-extrabold border ${filter === k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}">
                ${lbl}
              </button>
            `).join('')}
          </div>

          ${filteredProg.length === 0 ? `<p class="text-xs text-slate-500 text-center py-5">No player challenge records in this filter.</p>` : `
            <div class="space-y-2.5">
              ${filteredProg.map(p => `
                <div class="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <p class="text-xs font-black text-slate-900 truncate">
                        ${escapeHtml(p.memberName)} <span class="font-mono text-indigo-600">(${escapeHtml(p.memberId)})</span>
                      </p>
                      <p class="text-xs font-bold text-slate-700 mt-0.5">${escapeHtml(p.challengeTitle)}</p>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-black flex-shrink-0 ${p.status === 'APPROVED'
        ? 'bg-emerald-100 text-emerald-800'
        : p.status === 'PENDING_APPROVAL'
          ? 'bg-amber-100 text-amber-800'
          : p.status === 'REJECTED'
            ? 'bg-rose-100 text-rose-700'
            : 'bg-indigo-100 text-indigo-700'
      }">
                      ${escapeHtml(p.status.replace('_', ' '))}
                    </span>
                  </div>
                  <div class="text-[11px] text-slate-600 space-y-0.5">
                    <p>Progress: <strong>${p.progressCount}/${p.targetCount}</strong> • Reward: <strong>${escapeHtml(p.rewardLabel)}</strong></p>
                    ${p.uniqueGames?.length ? `<p>Games: ${p.uniqueGames.map(escapeHtml).join(', ')}</p>` : ''}
                    ${p.submittedScore !== null && p.submittedScore !== undefined ? `<p>Submitted Score: <strong>${Number(p.submittedScore).toLocaleString()}</strong></p>` : ''}
                    ${p.bestScore !== null && p.bestScore !== undefined ? `<p>Booth Best Score: <strong>${Number(p.bestScore).toLocaleString()}</strong></p>` : ''}
                    ${p.proofNote ? `<p class="italic text-slate-500">Note: ${escapeHtml(p.proofNote)}</p>` : ''}
                  </div>
                  ${!p.rewardGranted && (p.status === 'PENDING_APPROVAL' || p.status === 'IN_PROGRESS' || p.status === 'REJECTED') ? `
                    <div class="grid grid-cols-2 gap-2 pt-1">
                      <button onclick="reviewChallengeClaim('${escapeHtml(escapeJsArg(p.id))}', 'APPROVE')" ${state.busy ? 'disabled' : ''}
                        class="py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
                        Approve &amp; Reward
                      </button>
                      <button onclick="reviewChallengeClaim('${escapeHtml(escapeJsArg(p.id))}', 'REJECT')" ${state.busy ? 'disabled' : ''}
                        class="py-2 rounded-xl bg-white border border-rose-200 text-rose-600 text-xs font-extrabold">
                        Reject
                      </button>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- Configured Weekly Challenges -->
        <div class="app-card rounded-3xl p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-black text-slate-900">Weekly Challenges (${state.challenges.length})</h3>
            <button onclick="loadChallenges(true)" class="text-xs font-bold text-indigo-600">Refresh</button>
          </div>
          ${state.challenges.length === 0 ? `<p class="text-xs text-slate-500 text-center py-4">No challenges yet. Click "+ New Challenge" or "Add 3 Weekly Starters" above.</p>` : `
            <div class="space-y-2.5">
              ${state.challenges.map(ch => `
                <div class="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${ch.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                          ${ch.active ? 'ACTIVE' : 'PAUSED'}
                        </span>
                        <span class="text-[10px] font-bold text-slate-500">${escapeHtml(ch.startDate)} to ${escapeHtml(ch.endDate)}</span>
                      </div>
                      <p class="text-xs font-black text-slate-900 mt-1">${escapeHtml(ch.title)}</p>
                      <p class="text-[11px] text-slate-500">${escapeHtml(CHALLENGE_TYPE_META[ch.type]?.label || ch.type)} • Reward: ${escapeHtml(ch.rewardLabel)}</p>
                    </div>
                    <div class="flex items-center gap-1 flex-shrink-0">
                      <button onclick="openChallengeModal('${escapeHtml(escapeJsArg(ch.id))}')" class="p-2 rounded-xl bg-white border border-slate-200 text-slate-700" title="Edit">${ICONS.edit}</button>
                      <button onclick="toggleChallengeActive('${escapeHtml(escapeJsArg(ch.id))}', ${Boolean(ch.active)})"
                        class="px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold border ${ch.active ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}">
                        ${ch.active ? 'Pause' : 'Activate'}
                      </button>
                      <button onclick="deleteChallenge('${escapeHtml(escapeJsArg(ch.id))}', '${escapeHtml(escapeJsArg(ch.title))}')" class="p-2 rounded-xl bg-white border border-rose-200 text-rose-600" title="Delete">${ICONS.trash}</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- VR Games Catalog + Leaderboard Backfill Sync -->
        <div class="app-card rounded-3xl p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm font-black text-slate-900">VR Games &amp; Leaderboard Sync</h3>
            <div class="flex flex-wrap gap-2">
              <button onclick="seedDefaultVrGames()" class="text-xs font-extrabold text-indigo-600">Seed Default Games</button>
              <span class="text-slate-300">•</span>
              <button onclick="syncAllCustomersToCommunity()" ${state.busy ? 'disabled' : ''} class="text-xs font-extrabold text-emerald-700">Sync Members to Leaderboard</button>
            </div>
          </div>
          <form onsubmit="addVrGame(event)" class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input id="new-vr-game-name" type="text" required placeholder="VR Game Title" class="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold" />
            <input id="new-vr-game-cat" type="text" placeholder="Category (e.g. Action)" class="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
            <button type="submit" class="py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold">+ Add VR Game</button>
          </form>
          <div class="flex flex-wrap gap-1.5">
            ${vrGames.map(g => `
              <button onclick="toggleVrGameActive('${escapeHtml(escapeJsArg(g.id))}', ${g.active !== false})"
                class="px-2.5 py-1 rounded-xl text-[11px] font-bold border ${g.active !== false ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-slate-100 text-slate-400 border-slate-200 line-through'}">
                ${escapeHtml(g.name)}
              </button>
            `).join('')}
          </div>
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

        <div class="app-card rounded-3xl p-5 space-y-3">
          <h3 class="text-sm font-black text-slate-900">Active Accounts (${state.adminStaffList.length})</h3>
          <div class="space-y-2">
            ${state.adminStaffList.map(st => `
              <div class="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl p-3">
                <div>
                  <p class="text-xs font-extrabold text-slate-900">${escapeHtml(st.displayName)} <span class="font-mono text-indigo-600">(${escapeHtml(st.staffId)})</span></p>
                  <p class="text-[11px] text-slate-500 uppercase font-bold">${escapeHtml(st.role)} • ${st.active ? 'ACTIVE' : 'DISABLED'}</p>
                </div>
                ${st.role !== 'admin' ? `
                  <div class="flex items-center gap-1.5">
                    <button onclick="toggleStaffActive('${escapeHtml(st.uid)}', ${Boolean(st.active)})"
                      class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border ${st.active ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}">
                      ${st.active ? 'Disable' : 'Enable'}
                    </button>
                    <button onclick="deleteStaffRecord('${escapeHtml(st.uid)}', '${escapeHtml(st.staffId)}')"
                      class="p-2 rounded-xl bg-white border border-rose-200 text-rose-600">
                      ${ICONS.trash}
                    </button>
                  </div>
                ` : `<span class="text-[10px] font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">OWNER</span>`}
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
window.loadChallenges = loadChallenges;
window.loadMyChallengeProgress = loadMyChallengeProgress;
window.loadCommunityProfiles = loadCommunityProfiles;
window.loadAdminChallengeProgress = loadAdminChallengeProgress;
window.loadVrGames = loadVrGames;
window.renderRegistrationForm = renderRegistrationForm;

render();
