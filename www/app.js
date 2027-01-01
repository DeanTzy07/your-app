/* Yours — Meteran Nafas Keuangan */

const STORAGE_KEY = 'sisa_app_state_v1'; // Keep key so existing saved data stays intact
const RING_CIRCUMFERENCE = 2 * Math.PI * 92;

const CATEGORY_MAP = [
  { key: 'Makan & Minum', icon: '🍜', words: ['makan', 'soto', 'nasi', 'bakso', 'mie', 'ayam', 'kopi', 'kafe', 'cafe', 'minum', 'teh', 'boba', 'sarapan', 'snack', 'jajan', 'roti', 'geprek', 'seblak', 'warung', 'resto', 'martabak'] },
  { key: 'Transportasi', icon: '🛵', words: ['ojol', 'gojek', 'grab', 'maxim', 'bensin', 'pertamax', 'pertalite', 'parkir', 'tol', 'mrt', 'krl', 'transjakarta', 'bus', 'kereta', 'taxi', 'taksi', 'motor', 'servis'] },
  { key: 'Belanja', icon: '🛍️', words: ['beli', 'belanja', 'baju', 'sepatu', 'shopee', 'tokped', 'lazada', 'tiktok', 'indomaret', 'alfamart', 'supermarket', 'skincare', 'buku', 'headphone', 'hp', 'gadget'] },
  { key: 'Tagihan & Rumah', icon: '🏠', words: ['listrik', 'token', 'air', 'pdam', 'wifi', 'indihome', 'kuota', 'pulsa', 'paket', 'kos', 'kontrakan', 'sewa', 'netflix', 'spotify', 'icloud', 'langganan'] },
  { key: 'Hiburan', icon: '🎬', words: ['nonton', 'bioskop', 'game', 'topup', 'steam', 'nongkrong', 'liburan', 'hotel', 'konser', 'gym'] },
  { key: 'Kesehatan', icon: '💊', words: ['obat', 'apotek', 'dokter', 'rs', 'klinik', 'vitamin', 'sehat', 'gigi'] },
];

const INCOME_WORDS = ['gaji', 'bonus', 'thr', 'freelance', 'proyek', 'project', 'jual', 'dapat', 'dapet', 'transfer', 'tf masuk', 'pemasukan', 'masuk', 'cair', 'untung', 'komisi', 'cashback', 'refund', 'dividen', 'bunga'];
const PAYMENT_WORDS = [
  { key: 'QRIS', words: ['qris'] },
  { key: 'Cash', words: ['cash', 'tunai'] },
  { key: 'Transfer', words: ['transfer', 'tf', 'bca', 'mandiri', 'bni', 'bri', 'jago', 'seabank'] },
  { key: 'E-Wallet', words: ['gopay', 'ovo', 'dana', 'shopeepay', 'spay', 'linkaja'] },
];

function createDemoState() {
  const now = Date.now();
  const hour = 3600 * 1000;
  return {
    isDemo: true,
    settings: {
      startingBalance: 2450000,
      cycleDays: 18,
      monthlyIncome: 6500000,
      hoursPerWeek: 40,
      theme: 'emerald',
    },
    transactions: [
      { id: 't1', type: 'income', title: 'Freelance desain poster', amount: 450000, category: 'Pemasukan', icon: '💸', payment: 'Transfer', createdAt: now - 30 * hour },
      { id: 't2', type: 'expense', title: 'Belanja Indomaret', amount: 68000, category: 'Belanja', icon: '🛍️', payment: 'QRIS', createdAt: now - 22 * hour },
      { id: 't3', type: 'expense', title: 'Kopi susu pagi', amount: 18000, category: 'Makan & Minum', icon: '🍜', payment: 'QRIS', createdAt: now - 5 * hour },
      { id: 't4', type: 'expense', title: 'Makan siang ayam geprek', amount: 27000, category: 'Makan & Minum', icon: '🍜', payment: 'QRIS', createdAt: now - 3 * hour },
      { id: 't5', type: 'expense', title: 'Ojol pulang kerja', amount: 15000, category: 'Transportasi', icon: '🛵', payment: 'E-Wallet', createdAt: now - 1 * hour },
    ],
    cooldowns: [
      {
        id: 'c1',
        name: 'TWS Earbuds baru',
        price: 389000,
        createdAt: now - 4 * hour,
        expiresAt: now + 20 * hour,
      },
    ],
    lockedBills: [
      { id: 'b1', name: 'Kuota & WiFi', amount: 150000, paid: false },
    ],
    savedFromCooldown: 145000,
    filter: 'all',
  };
}

function createEmptyState(theme = 'emerald') {
  return {
    isDemo: false,
    settings: {
      startingBalance: 0,
      cycleDays: 30,
      monthlyIncome: 0,
      hoursPerWeek: 40,
      theme,
    },
    transactions: [],
    cooldowns: [],
    lockedBills: [],
    savedFromCooldown: 0,
    filter: 'all',
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Jika sebelumnya masih memakai data contoh bawaan, mulai bersih tanpa data dummy
      if (parsed.isDemo === true) {
        return createEmptyState(parsed.settings?.theme || 'emerald');
      }
      return {
        ...createEmptyState(),
        ...parsed,
        settings: { ...createEmptyState().settings, ...(parsed.settings || {}) },
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        cooldowns: Array.isArray(parsed.cooldowns) ? parsed.cooldowns : [],
        lockedBills: Array.isArray(parsed.lockedBills) ? parsed.lockedBills : [],
        filter: 'all',
      };
    }
  } catch (e) {
    console.warn('Gagal membaca storage:', e);
  }
  return createEmptyState();
}

function saveState() {
  try {
    const toSave = { ...state };
    delete toSave.filter;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.warn('Gagal menyimpan storage:', e);
  }
}

/* ---------- Helpers ---------- */
function formatRp(num) {
  const rounded = Math.round(num);
  const abs = Math.abs(rounded).toLocaleString('id-ID');
  return (rounded < 0 ? '-Rp' : 'Rp') + abs;
}

function formatCompactRp(num) {
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}Rp${(abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1)}jt`;
  if (abs >= 1_000) return `${sign}Rp${Math.round(abs / 1_000)}rb`;
  return `${sign}Rp${Math.round(abs)}`;
}

function getHourlyRate() {
  const monthlyHours = (state.settings.hoursPerWeek || 40) * 4.33;
  if (!state.settings.monthlyIncome || monthlyHours <= 0) return 0;
  return state.settings.monthlyIncome / monthlyHours;
}

function formatWorkTime(amount) {
  const rate = getHourlyRate();
  if (rate <= 0 || amount <= 0) return '';
  const hours = amount / rate;
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `≈ ${mins} mnt kerja`;
  }
  if (hours < 10) {
    return `≈ ${hours.toFixed(1).replace('.', ',')} jam kerja`;
  }
  return `≈ ${Math.round(hours)} jam kerja`;
}

function isToday(ts) {
  const d = new Date(ts);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() &&
         d.getMonth() === now.getMonth() &&
         d.getDate() === now.getDate();
}

function computeFinances() {
  let totalIncome = 0;
  let totalExpense = 0;
  let todayExpense = 0;

  for (const tx of state.transactions) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
      if (isToday(tx.createdAt) && !tx.isLockedBill) todayExpense += tx.amount;
    }
  }

  const currentBalance = Math.max(0, state.settings.startingBalance + totalIncome - totalExpense);
  const bills = Array.isArray(state.lockedBills) ? state.lockedBills : [];
  const unpaidBills = bills.filter((b) => !b.paid);
  const lockedTotal = unpaidBills.reduce((sum, b) => sum + (b.amount || 0), 0);
  const spendableBalance = Math.max(0, currentBalance - lockedTotal);
  const cycleDays = Math.max(1, state.settings.cycleDays || 18);

  // Jatah harian dihitung dari Uang Bebas Pakai (Saldo - Tagihan Terkunci)
  const balanceStartOfToday = spendableBalance + todayExpense;
  const dailyAllowance = balanceStartOfToday / cycleDays;
  const dailyRemaining = dailyAllowance - todayExpense;

  // Runway berdasarkan rata-rata pengeluaran per hari (fallback ke jatah harian jika belum ada)
  const avgDailySpend = todayExpense > 0
    ? Math.max(todayExpense, totalExpense / Math.max(1, uniqueSpendDays()))
    : (dailyAllowance > 0 ? dailyAllowance : 50000);
  const runwayDays = avgDailySpend > 0 ? Math.max(0, Math.floor(spendableBalance / avgDailySpend)) : 0;

  const batteryRatio = dailyAllowance > 0
    ? Math.max(0, Math.min(1, dailyRemaining / dailyAllowance))
    : 0;

  let mood = 'aman';
  let moodLabel = 'Aman';
  if (spendableBalance <= 0 || dailyRemaining < 0 || batteryRatio < 0.25) {
    mood = 'kritis';
    moodLabel = dailyRemaining < 0 ? 'Lewat Jatah' : 'Menipis';
  } else if (batteryRatio < 0.55 || runwayDays < Math.min(7, cycleDays)) {
    mood = 'waspada';
    moodLabel = 'Hati-hati';
  }

  return {
    totalIncome,
    totalExpense,
    todayExpense,
    currentBalance,
    lockedTotal,
    unpaidBillsCount: unpaidBills.length,
    spendableBalance,
    cycleDays,
    dailyAllowance,
    dailyRemaining,
    runwayDays,
    batteryRatio,
    mood,
    moodLabel,
  };
}

function uniqueSpendDays() {
  const days = new Set();
  for (const tx of state.transactions) {
    if (tx.type === 'expense') {
      const d = new Date(tx.createdAt);
      days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    }
  }
  return days.size || 1;
}

/* ---------- Spoken Indonesian Normalizer ---------- */
function normalizeSpokenIndonesian(text) {
  let s = String(text || '').toLowerCase().trim();
  const numWords = {
    'sejuta': '1jt',
    'seribu': '1rb',
    'setengah juta': '500rb',
    'seratus': '100',
    'dua ratus': '200',
    'tiga ratus': '300',
    'empat ratus': '400',
    'lima ratus': '500',
    'enam ratus': '600',
    'tujuh ratus': '700',
    'delapan ratus': '800',
    'sembilan ratus': '900',
    'satu': '1', 'dua': '2', 'tiga': '3', 'empat': '4', 'lima': '5',
    'enam': '6', 'tujuh': '7', 'delapan': '8', 'sembilan': '9', 'sepuluh': '10',
  };
  for (const [k, v] of Object.entries(numWords)) {
    s = s.replace(new RegExp(`\\b${k}\\b`, 'g'), v);
  }
  s = s.replace(/\b(\d+)\s*ribu\b/g, '$1rb');
  s = s.replace(/\b(\d+)\s*juta\b/g, '$1jt');
  s = s.replace(/\brupiah\b/g, '');
  s = s.replace(/\s{2,}/g, ' ').trim();
  return s;
}

/* ---------- 2-Second Smart Chat Parser ---------- */
function parseSmartInput(raw) {
  const text = normalizeSpokenIndonesian(raw);
  if (!text) return null;

  // Match Indonesian nominal formats: 25rb, 25k, 1.5jt, 1,5jt, 25000, 25.000
  const amountRegex = /(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/gi;
  let match;
  let bestMatch = null;
  while ((match = amountRegex.exec(text)) !== null) {
    const unit = (match[2] || '').toLowerCase();
    const numRaw = match[1];
    // Prefer tokens with explicit unit or >= 100
    if (unit || numRaw.replace(/[.,]/g, '').length >= 3) {
      bestMatch = match;
      break;
    }
    if (!bestMatch) bestMatch = match;
  }

  if (!bestMatch) return null;

  let value = 0;
  const unit = (bestMatch[2] || '').toLowerCase();
  if (unit === 'jt' || unit === 'juta') {
    value = parseFloat(bestMatch[1].replace(',', '.')) * 1_000_000;
  } else if (unit === 'rb' || unit === 'ribu' || unit === 'k') {
    value = parseFloat(bestMatch[1].replace(',', '.')) * 1_000;
  } else {
    value = parseInt(bestMatch[1].replace(/[.,]/g, ''), 10);
  }

  if (!Number.isFinite(value) || value <= 0) return null;

  const lower = text.toLowerCase();
  const isIncome = INCOME_WORDS.some((w) => lower.includes(w));

  let payment = 'QRIS';
  for (const p of PAYMENT_WORDS) {
    if (p.words.some((w) => lower.includes(w))) {
      payment = p.key;
      break;
    }
  }

  let category = isIncome ? 'Pemasukan' : 'Lainnya';
  let icon = isIncome ? '💸' : '🧾';
  if (!isIncome) {
    for (const c of CATEGORY_MAP) {
      if (c.words.some((w) => lower.includes(w))) {
        category = c.key;
        icon = c.icon;
        break;
      }
    }
  }

  // Clean title by removing the matched nominal and payment keyword
  let title = text
    .replace(bestMatch[0], '')
    .replace(/\b(qris|cash|tunai|transfer|tf|gopay|ovo|dana|shopeepay|spay|linkaja|bca|mandiri|bni|bri|jago|seabank)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!title) {
    title = isIncome ? 'Pemasukan' : category;
  } else {
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  return {
    type: isIncome ? 'income' : 'expense',
    title,
    amount: Math.round(value),
    category,
    icon,
    payment,
  };
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

/* ---------- Rendering ---------- */
const THEME_LABELS = {
  emerald: 'Emerald',
  ocean: 'Ocean',
  violet: 'Violet',
  sunset: 'Sunset',
  sakura: 'Sakura Anime',
  tokyo: 'Tokyo Anime',
  kitsune: 'Kitsune Anime',
  ronin: 'Ronin Anime',
};

const THEME_COLORS = {
  emerald: '#10b981',
  ocean: '#38bdf8',
  violet: '#a78bfa',
  sunset: '#fb923c',
  sakura: '#f472b6',
  tokyo: '#22d3ee',
  kitsune: '#fbbf24',
  ronin: '#2dd4bf',
};

function computeStreak(dailyAllowance, dailyRemaining) {
  if (dailyRemaining < 0) return 0;
  const spendByDay = {};
  for (const tx of state.transactions) {
    if (tx.type === 'expense' && !tx.isLockedBill) {
      const d = new Date(tx.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      spendByDay[key] = (spendByDay[key] || 0) + tx.amount;
    }
  }
  const limit = dailyAllowance > 0 ? dailyAllowance : Infinity;
  let streak = 1; // Hari ini aman (<= jatah harian)
  const cursor = new Date();
  for (let i = 1; i <= 30; i++) {
    cursor.setDate(cursor.getDate() - 1);
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (key in spendByDay) {
      if (spendByDay[key] <= limit) streak++;
      else break;
    } else {
      break;
    }
  }
  return streak;
}

function renderAll() {
  const fin = computeFinances();
  const theme = THEME_LABELS[state.settings.theme] ? state.settings.theme : 'emerald';
  const streak = computeStreak(fin.dailyAllowance, fin.dailyRemaining);

  // Adaptive mood + personal theme
  document.body.dataset.theme = theme;
  document.body.dataset.mood = fin.mood;
  document.getElementById('mood-pill').textContent = fin.moodLabel;
  const streakPill = document.getElementById('streak-pill');
  if (streakPill) {
    streakPill.textContent = streak > 0 ? `🔥 ${streak} hr` : '⚠️ Reset';
    streakPill.title = streak > 0
      ? `Streak hemat ${streak} hari berturut-turut di bawah jatah harian`
      : 'Hari ini lewat jatah harian, besok mulai streak baru!';
  }
  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.content = fin.mood === 'kritis'
      ? '#f43f5e'
      : fin.mood === 'waspada'
        ? '#f59e0b'
        : (THEME_COLORS[theme] || '#10b981');
  }

  // Update theme swatch active state
  document.querySelectorAll('.theme-swatch').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themePick === theme);
  });
  const themeLabel = document.getElementById('theme-active-label');
  if (themeLabel) themeLabel.textContent = THEME_LABELS[theme] || 'Emerald';

  // Hero Ring
  const ring = document.getElementById('ring-progress');
  const offset = RING_CIRCUMFERENCE * (1 - fin.batteryRatio);
  ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
  ring.style.strokeDashoffset = `${offset}`;

  document.getElementById('daily-safe-amount').textContent = formatRp(fin.dailyRemaining);
  document.getElementById('daily-spent-info').textContent =
    fin.todayExpense > 0
      ? `Terpakai ${formatCompactRp(fin.todayExpense)} dari ${formatCompactRp(fin.dailyAllowance)}`
      : `Belum ada pengeluaran hari ini`;
  document.getElementById('runway-days').textContent = `${fin.runwayDays} hari`;
  document.getElementById('total-balance').textContent = formatCompactRp(fin.currentBalance);
  document.getElementById('days-to-payday').textContent = `${fin.cycleDays} hari`;

  // Locked Bills Pill on Hero
  const lockedPill = document.getElementById('locked-pill');
  if (fin.lockedTotal > 0) {
    lockedPill.classList.remove('hidden');
    document.getElementById('locked-pill-text').textContent =
      `🔒 Terkunci ${formatCompactRp(fin.lockedTotal)} (${fin.unpaidBillsCount} tagihan rutin)`;
  } else {
    lockedPill.classList.add('hidden');
  }

  // Cooldown Banner
  const activeCd = state.cooldowns.length;
  const banner = document.getElementById('cooldown-banner');
  if (activeCd > 0) {
    banner.classList.remove('hidden');
    document.getElementById('cooldown-banner-text').textContent =
      `${activeCd} barang lagi ditahan 24 jam`;
  } else {
    banner.classList.add('hidden');
  }

  renderTxList();
  renderCooldownList();
  renderBillsList();
  renderStory(fin);
  renderImpactPreview();
}

function renderTxList() {
  const listEl = document.getElementById('tx-list');
  const filtered = state.transactions
    .filter((tx) => state.filter === 'all' || tx.type === state.filter)
    .sort((a, b) => b.createdAt - a.createdAt);

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Belum ada jejak transaksi di sini.<br/>Ketik di kotak atas untuk mulai mencatat dalam 2 detik.</div>`;
    return;
  }

  listEl.innerHTML = filtered.map((tx) => {
    const workLabel = tx.type === 'expense' ? formatWorkTime(tx.amount) : '';
    const d = new Date(tx.createdAt);
    const timeStr = isToday(tx.createdAt)
      ? `Hari ini ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

    return `
      <div class="tx-item">
        <div class="tx-icon">${tx.icon || '🧾'}</div>
        <div class="tx-info">
          <div class="tx-title">${escapeHtml(tx.title)}</div>
          <div class="tx-meta">
            <span>${escapeHtml(tx.category)} · ${escapeHtml(tx.payment || 'QRIS')}</span>
            <span>· ${timeStr}</span>
            ${workLabel ? `<span class="tx-work-badge">${workLabel}</span>` : ''}
          </div>
        </div>
        <div class="tx-right">
          <div class="tx-amount ${tx.type}">${tx.type === 'income' ? '+' : '-'}${formatCompactRp(tx.amount)}</div>
          <button class="tx-delete" data-delete-tx="${tx.id}">Hapus</button>
        </div>
      </div>
    `;
  }).join('');
}

function formatRemainingTime(expiresAt) {
  const diff = expiresAt - Date.now();
  if (diff <= 0) return 'Selesai ditahan! Masih mau beli?';
  const totalSec = Math.floor(diff / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  return `Sisa jeda: ${h} jam ${m} menit`;
}

function renderCooldownList() {
  document.getElementById('saved-total-badge').textContent = `Hemat ${formatCompactRp(state.savedFromCooldown)}`;
  const el = document.getElementById('cooldown-list');

  if (state.cooldowns.length === 0) {
    el.innerHTML = `<div class="empty-state">Daftar tunggu kosong.<br/>Gunakan form di atas kalau tiba-tiba tergoda checkout.</div>`;
    return;
  }

  el.innerHTML = state.cooldowns.map((item) => `
    <div class="cooldown-item">
      <div class="cd-top">
        <div>
          <div class="cd-name">${escapeHtml(item.name)}</div>
          <div class="cd-timer">${formatRemainingTime(item.expiresAt)} · ${formatWorkTime(item.price)}</div>
        </div>
        <div class="cd-price">${formatCompactRp(item.price)}</div>
      </div>
      <div class="cd-actions">
        <button class="btn-primary" data-cancel-cd="${item.id}">Batal (Hemat!)</button>
        <button class="btn-ghost" data-buy-cd="${item.id}">Jadi Beli</button>
      </div>
    </div>
  `).join('');
}

function renderImpactPreview() {
  const name = document.getElementById('imp-name').value.trim();
  const rawPrice = document.getElementById('imp-price').value.replace(/\D/g, '');
  const price = parseInt(rawPrice, 10) || 0;
  const box = document.getElementById('impact-box');
  const btnHold = document.getElementById('btn-hold-24h');
  const btnBuy = document.getElementById('btn-buy-now');

  if (price <= 0) {
    box.innerHTML = `<div class="impact-empty">Masukkan harga di atas untuk lihat simulasi dampaknya.</div>`;
    btnHold.disabled = true;
    btnBuy.disabled = true;
    return;
  }

  btnHold.disabled = false;
  btnBuy.disabled = false;

  const fin = computeFinances();
  const afterBalance = fin.currentBalance - price;
  const afterDaily = Math.max(0, (afterBalance + fin.todayExpense) / fin.cycleDays) - fin.todayExpense;
  const dayDrop = fin.dailyAllowance > 0 ? Math.ceil(price / fin.dailyAllowance) : 0;
  const workStr = formatWorkTime(price);
  const isRisky = afterBalance < 0 || afterDaily < fin.dailyRemaining * 0.55;

  box.innerHTML = `
    <div class="impact-row">
      <span>Jatah harianmu</span>
      <strong>${formatCompactRp(fin.dailyRemaining)} → ${formatCompactRp(afterDaily)}</strong>
    </div>
    <div class="impact-row">
      <span>Dampak nafas uang</span>
      <strong>-${dayDrop} hari jatah</strong>
    </div>
    ${workStr ? `<div class="impact-row"><span>Setara tenaga</span><strong>${workStr}</strong></div>` : ''}
    <div class="impact-verdict ${isRisky ? 'warn' : ''}">
      ${isRisky
        ? `⚠️ Lumayan menguras! Kalau ${name ? `<strong>${escapeHtml(name)}</strong> ` : ''}ditahan 24 jam, biasanya besok sudah nggak seingin hari ini.`
        : `Masih cukup aman, tapi tetap boleh ditahan 24 jam untuk memastikan memang butuh.`}
    </div>
  `;
}

function renderStory(fin) {
  document.getElementById('story-income').textContent = formatCompactRp(fin.totalIncome);
  document.getElementById('story-expense').textContent = formatCompactRp(fin.totalExpense);
  const rate = getHourlyRate();
  const hoursSpent = rate > 0 ? fin.totalExpense / rate : 0;
  document.getElementById('story-hours').textContent = `${hoursSpent.toFixed(1).replace('.', ',')} jam`;
  document.getElementById('story-saved').textContent = formatCompactRp(state.savedFromCooldown);

  // Category aggregation
  const catTotals = {};
  for (const tx of state.transactions) {
    if (tx.type === 'expense') {
      catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
    }
  }
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const topCat = sortedCats[0];

  const narrativeEl = document.getElementById('story-narrative');
  const lines = [];
  if (fin.mood === 'aman') {
    lines.push(`Nafas uangmu saat ini <span class="story-highlight">terlihat tenang</span>. Dengan saldo ${formatRp(fin.currentBalance)}, kamu masih aman melaju sekitar ${fin.runwayDays} hari ke depan.`);
  } else if (fin.mood === 'waspada') {
    lines.push(`Dompetmu mulai masuk mode <span class="story-highlight">hati-hati</span>. Sisa jatah hari ini ${formatRp(fin.dailyRemaining)}—enak untuk ngerem jajan tipis-tipis.`);
  } else {
    lines.push(`Hari ini nafas uangmu <span class="story-highlight">lagi ketat</span>. Fokus dulu ke kebutuhan utama sampai siklus gajian berikutnya.`);
  }

  if (topCat) {
    lines.push(`Pos pengeluaran terbesar sejauh ini ada di <span class="story-highlight">${escapeHtml(topCat[0])}</span> (${formatCompactRp(topCat[1])}). Total waktu kerjamu yang sudah terpakai sekitar ${hoursSpent.toFixed(1).replace('.', ',')} jam.`);
  } else {
    lines.push(`Belum ada pengeluaran tercatat. Begitu kamu mulai mencatat, aku akan merangkum ceritanya di sini.`);
  }

  if (state.savedFromCooldown > 0) {
    lines.push(`Kabar baiknya: kamu sudah berhasil <span class="story-highlight">menyelamatkan ${formatCompactRp(state.savedFromCooldown)}</span> dari keputusan impulsif!`);
  }
  if (fin.lockedTotal > 0) {
    lines.push(`Sebesar <span class="story-highlight">${formatCompactRp(fin.lockedTotal)}</span> sudah dikunci aman untuk ${fin.unpaidBillsCount} tagihan rutin yang belum dibayar.`);
  }
  const streakNow = computeStreak(fin.dailyAllowance, fin.dailyRemaining);
  if (streakNow > 0) {
    lines.push(`🔥 Streak hematmu saat ini <span class="story-highlight">${streakNow} hari berturut-turut</span> tetap di bawah jatah harian.`);
  }

  narrativeEl.innerHTML = lines.map((l) => `<p>${l}</p>`).join('');

  // Category bars
  const barsEl = document.getElementById('cat-bars');
  if (sortedCats.length === 0) {
    barsEl.innerHTML = `<div class="empty-state">Belum ada data kategori pengeluaran.</div>`;
    return;
  }
  const maxVal = topCat[1];
  barsEl.innerHTML = sortedCats.map(([cat, val]) => {
    const pct = Math.max(6, Math.round((val / maxVal) * 100));
    return `
      <div class="cat-row">
        <div class="cat-row-top">
          <span>${escapeHtml(cat)}</span>
          <strong>${formatCompactRp(val)}</strong>
        </div>
        <div class="cat-track">
          <div class="cat-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderBillsList() {
  const bills = Array.isArray(state.lockedBills) ? state.lockedBills : [];
  const unpaid = bills.filter((b) => !b.paid);
  const lockedSum = unpaid.reduce((s, b) => s + (b.amount || 0), 0);
  const totalBadge = document.getElementById('locked-total-badge');
  const listEl = document.getElementById('bills-list');
  const resetBtn = document.getElementById('btn-reset-bills');
  if (!listEl || !totalBadge) return;

  totalBadge.textContent = lockedSum > 0 ? `Terkunci ${formatCompactRp(lockedSum)}` : 'Rp0';
  const hasPaid = bills.some((b) => b.paid);
  if (resetBtn) resetBtn.classList.toggle('hidden', !hasPaid);

  if (bills.length === 0) {
    listEl.innerHTML = `<div class="empty-state" style="padding:14px;">Belum ada tagihan rutin terkunci (mis. Kos, WiFi, Kuota).</div>`;
    return;
  }

  listEl.innerHTML = bills.map((b) => `
    <div class="bill-item ${b.paid ? 'paid' : ''}">
      <div class="bill-info">
        <div class="bill-name">${escapeHtml(b.name)}</div>
        <div class="bill-meta">${formatRp(b.amount)} · ${b.paid ? 'Sudah dibayar' : '🔒 Terkunci'}</div>
      </div>
      <div class="bill-actions">
        <button class="bill-pay-btn" type="button" data-toggle-bill="${b.id}">${b.paid ? 'Buka' : 'Bayar'}</button>
        <button class="bill-del-btn" type="button" data-del-bill="${b.id}" aria-label="Hapus tagihan">✕</button>
      </div>
    </div>
  `).join('');
}

function fillSettingsForm() {
  document.getElementById('set-balance').value = state.settings.startingBalance;
  document.getElementById('set-cycle-days').value = state.settings.cycleDays;
  document.getElementById('set-monthly-income').value = state.settings.monthlyIncome;
  document.getElementById('set-hours-week').value = state.settings.hoursPerWeek;
  updateCurrentBalanceHint();
  updateHourlyHint();
  renderBillsList();
}

function updateCurrentBalanceHint() {
  const start = parseInt(document.getElementById('set-balance').value, 10) || 0;
  let inc = 0;
  let exp = 0;
  for (const tx of state.transactions) {
    if (tx.type === 'income') inc += tx.amount;
    else exp += tx.amount;
  }
  const nowBal = Math.max(0, start + inc - exp);
  const el = document.getElementById('current-balance-hint');
  if (el) {
    el.textContent = `Saldo saat ini: ${formatRp(nowBal)} (Awal + Masuk − Keluar)`;
  }
}

function updateHourlyHint() {
  const inc = parseFloat(document.getElementById('set-monthly-income').value) || 0;
  const hrs = parseFloat(document.getElementById('set-hours-week').value) || 40;
  const rate = hrs > 0 ? inc / (hrs * 4.33) : 0;
  document.getElementById('hourly-rate-hint').textContent = `Nilai waktumu: ${formatRp(rate)} / jam`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

/* ---------- Navigation ---------- */
function switchTab(tabId) {
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === tabId));
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tabId));
  document.getElementById('viewport').scrollTop = 0;
  if (tabId === 'view-settings') fillSettingsForm();
}

/* ---------- Event Listeners ---------- */
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('btn-quick-settings').addEventListener('click', () => switchTab('view-settings'));
document.getElementById('cooldown-banner').addEventListener('click', () => switchTab('view-impulse'));
document.getElementById('locked-pill').addEventListener('click', () => {
  switchTab('view-settings');
  setTimeout(() => {
    const card = document.getElementById('locked-bills-card');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 80);
});

// Smart Input live preview & submit
const smartInput = document.getElementById('smart-input');
const parsePreview = document.getElementById('parse-preview');

function updateParsePreview() {
  const parsed = parseSmartInput(smartInput.value);
  if (!smartInput.value.trim()) {
    parsePreview.innerHTML = `<span class="preview-hint">Cukup tulis nama + nominal. Bisa pakai <strong>rb</strong>, <strong>k</strong>, atau <strong>jt</strong>.</span>`;
    return;
  }
  if (!parsed) {
    parsePreview.innerHTML = `<span class="preview-hint">Tambahkan nominal, misalnya <strong>25rb</strong> atau <strong>1.5jt</strong>.</span>`;
    return;
  }
  const workStr = parsed.type === 'expense' ? formatWorkTime(parsed.amount) : '';
  parsePreview.innerHTML = `
    <span class="preview-pill ${parsed.type}">${parsed.type === 'income' ? '+ Masuk' : '- Keluar'} ${formatCompactRp(parsed.amount)}</span>
    <span class="preview-pill">${parsed.icon} ${escapeHtml(parsed.category)}</span>
    <span class="preview-pill">${escapeHtml(parsed.payment)}</span>
    ${workStr ? `<span class="preview-pill time">${workStr}</span>` : ''}
  `;
}

function submitSmartTx() {
  const parsed = parseSmartInput(smartInput.value);
  if (!parsed) {
    showToast('Tulis nama & nominal dulu ya (mis. kopi 18rb)');
    smartInput.focus();
    return;
  }
  state.isDemo = false;
  state.transactions.push({
    id: 't_' + Date.now(),
    ...parsed,
    createdAt: Date.now(),
  });
  saveState();
  smartInput.value = '';
  updateParsePreview();
  renderAll();
  showToast(parsed.type === 'income' ? `Masuk ${formatCompactRp(parsed.amount)} tercatat!` : `Keluar ${formatCompactRp(parsed.amount)} tercatat`);
}

smartInput.addEventListener('input', updateParsePreview);
smartInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitSmartTx();
});
document.getElementById('btn-send-tx').addEventListener('click', submitSmartTx);

// Voice Input (Web Speech API, Bahasa Indonesia)
const voiceBtn = document.getElementById('btn-voice');
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;

if (SpeechRec) {
  recognition = new SpeechRec();
  recognition.lang = 'id-ID';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    voiceBtn.classList.add('listening');
    smartInput.placeholder = 'Mendengarkan... coba bilang "kopi 18rb qris"';
    showToast('Silakan bicara...');
  };

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    smartInput.value = normalizeSpokenIndonesian(transcript);
    updateParsePreview();
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed') {
      showToast('Izin mikrofon ditolak. Aktifkan di pengaturan browser.');
    } else if (event.error !== 'aborted') {
      showToast('Suara belum terbaca, coba lagi ya.');
    }
  };

  recognition.onend = () => {
    isListening = false;
    voiceBtn.classList.remove('listening');
    smartInput.placeholder = 'Ketik atau bicara: "soto 22rb qris"';
    const parsed = parseSmartInput(smartInput.value);
    if (parsed) {
      showToast(`Terdeteksi ${parsed.type === 'income' ? 'Masuk' : 'Keluar'} ${formatCompactRp(parsed.amount)} — tekan kirim`);
      smartInput.focus();
    }
  };
}

voiceBtn.addEventListener('click', () => {
  if (!recognition) {
    showToast('Browser ini belum mendukung input suara. Coba pakai Chrome atau Edge.');
    return;
  }
  if (isListening) {
    recognition.stop();
  } else {
    try {
      recognition.start();
    } catch (err) {
      showToast('Mikrofon sedang sibuk, coba sebentar lagi.');
    }
  }
});

// Quick fill chips
document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    smartInput.value = chip.dataset.fill;
    updateParsePreview();
    smartInput.focus();
  });
});

// Filter pills
document.querySelectorAll('.filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    state.filter = pill.dataset.filter;
    document.querySelectorAll('.filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderTxList();
  });
});

// Delete transaction (delegation)
document.getElementById('tx-list').addEventListener('click', (e) => {
  const id = e.target.dataset.deleteTx;
  if (!id) return;
  const targetTx = state.transactions.find((tx) => tx.id === id);
  state.transactions = state.transactions.filter((tx) => tx.id !== id);
  if (targetTx && targetTx.isLockedBill) {
    (state.lockedBills || []).forEach((b) => {
      if ((targetTx.billId && b.id === targetTx.billId) || (b.paid && targetTx.title === `Tagihan: ${b.name}` && targetTx.amount === b.amount)) {
        b.paid = false;
      }
    });
  }
  saveState();
  renderAll();
  showToast('Transaksi dihapus');
});

// Impulse simulator
document.getElementById('imp-name').addEventListener('input', renderImpactPreview);
document.getElementById('imp-price').addEventListener('input', (e) => {
  const digits = e.target.value.replace(/\D/g, '');
  e.target.value = digits ? parseInt(digits, 10).toLocaleString('id-ID') : '';
  renderImpactPreview();
});

document.getElementById('btn-hold-24h').addEventListener('click', () => {
  const name = document.getElementById('imp-name').value.trim() || 'Barang keinginan';
  const price = parseInt(document.getElementById('imp-price').value.replace(/\D/g, ''), 10) || 0;
  if (price <= 0) return;

  state.cooldowns.unshift({
    id: 'c_' + Date.now(),
    name,
    price,
    createdAt: Date.now(),
    expiresAt: Date.now() + 24 * 3600 * 1000,
  });
  saveState();
  document.getElementById('imp-name').value = '';
  document.getElementById('imp-price').value = '';
  renderAll();
  showToast('Ditahan 24 jam! Tenang dulu sebelum checkout.');
});

document.getElementById('btn-buy-now').addEventListener('click', () => {
  const name = document.getElementById('imp-name').value.trim() || 'Belanja impulsif';
  const price = parseInt(document.getElementById('imp-price').value.replace(/\D/g, ''), 10) || 0;
  if (price <= 0) return;

  state.transactions.push({
    id: 't_' + Date.now(),
    type: 'expense',
    title: name,
    amount: price,
    category: 'Belanja',
    icon: '🛍️',
    payment: 'QRIS',
    createdAt: Date.now(),
  });
  saveState();
  document.getElementById('imp-name').value = '';
  document.getElementById('imp-price').value = '';
  renderAll();
  showToast(`Tercatat sebagai pengeluaran ${formatCompactRp(price)}`);
});

// Cooldown list actions
document.getElementById('cooldown-list').addEventListener('click', (e) => {
  const cancelId = e.target.dataset.cancelCd;
  const buyId = e.target.dataset.buyCd;

  if (cancelId) {
    const item = state.cooldowns.find((c) => c.id === cancelId);
    if (!item) return;
    state.savedFromCooldown += item.price;
    state.cooldowns = state.cooldowns.filter((c) => c.id !== cancelId);
    saveState();
    renderAll();
    showToast(`Keren! Kamu hemat ${formatCompactRp(item.price)}`);
  }

  if (buyId) {
    const item = state.cooldowns.find((c) => c.id === buyId);
    if (!item) return;
    state.transactions.push({
      id: 't_' + Date.now(),
      type: 'expense',
      title: item.name,
      amount: item.price,
      category: 'Belanja',
      icon: '🛍️',
      payment: 'QRIS',
      createdAt: Date.now(),
    });
    state.cooldowns = state.cooldowns.filter((c) => c.id !== buyId);
    saveState();
    renderAll();
    showToast(`Pembelian ${item.name} dicatat`);
  }
});

// Theme picker (instant live preview)
document.querySelectorAll('.theme-swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    const pick = btn.dataset.themePick;
    if (!THEME_LABELS[pick]) return;
    state.settings.theme = pick;
    saveState();
    renderAll();
    showToast(`Tema ${THEME_LABELS[pick]} aktif`);
  });
});

// Settings
document.getElementById('set-balance').addEventListener('input', updateCurrentBalanceHint);
document.getElementById('set-monthly-income').addEventListener('input', updateHourlyHint);
document.getElementById('set-hours-week').addEventListener('input', updateHourlyHint);

document.getElementById('btn-save-settings').addEventListener('click', () => {
  state.settings.startingBalance = Math.max(0, parseInt(document.getElementById('set-balance').value, 10) || 0);
  state.settings.cycleDays = Math.max(1, parseInt(document.getElementById('set-cycle-days').value, 10) || 18);
  state.settings.monthlyIncome = Math.max(0, parseInt(document.getElementById('set-monthly-income').value, 10) || 0);
  state.settings.hoursPerWeek = Math.max(1, parseInt(document.getElementById('set-hours-week').value, 10) || 40);

  if (state.isDemo && state.transactions.length > 0) {
    const clearDemo = confirm('Saat ini masih ada transaksi contoh (demo) termasuk pengeluaran hari ini.\n\nKlik OK untuk menghapus data contoh agar perhitungan jatah harianmu bersih dan akurat.');
    if (clearDemo) {
      state.transactions = [];
      state.cooldowns = [];
      state.lockedBills = [];
      state.savedFromCooldown = 0;
      state.isDemo = false;
    }
  }

  saveState();
  renderAll();
  showToast('Pengaturan disimpan');
  switchTab('view-home');
});

// Locked Bills actions
document.getElementById('bill-amount').addEventListener('input', (e) => {
  const digits = e.target.value.replace(/\D/g, '');
  e.target.value = digits ? parseInt(digits, 10).toLocaleString('id-ID') : '';
});

document.getElementById('btn-add-bill').addEventListener('click', () => {
  const name = document.getElementById('bill-name').value.trim();
  const amount = parseInt(document.getElementById('bill-amount').value.replace(/\D/g, ''), 10) || 0;
  if (!name || amount <= 0) {
    showToast('Isi nama dan nominal tagihan dulu ya');
    return;
  }
  state.isDemo = false;
  if (!Array.isArray(state.lockedBills)) state.lockedBills = [];
  state.lockedBills.unshift({ id: 'b_' + Date.now(), name, amount, paid: false });
  document.getElementById('bill-name').value = '';
  document.getElementById('bill-amount').value = '';
  saveState();
  renderAll();
  showToast(`Terkunci ${formatCompactRp(amount)} untuk ${name}`);
});

document.getElementById('bills-list').addEventListener('click', (e) => {
  const toggleId = e.target.dataset.toggleBill;
  const delId = e.target.dataset.delBill;

  if (toggleId) {
    const bill = (state.lockedBills || []).find((b) => b.id === toggleId);
    if (!bill) return;
    if (!bill.paid) {
      bill.paid = true;
      state.transactions.push({
        id: 't_bill_' + Date.now(),
        billId: bill.id,
        type: 'expense',
        title: `Tagihan: ${bill.name}`,
        amount: bill.amount,
        category: 'Tagihan & Rumah',
        icon: '🏠',
        payment: 'Transfer',
        isLockedBill: true,
        createdAt: Date.now(),
      });
      showToast(`${bill.name} dibayar & tercatat!`);
    } else {
      bill.paid = false;
      state.transactions = state.transactions.filter(
        (tx) => tx.billId !== bill.id && !(tx.isLockedBill && tx.title === `Tagihan: ${bill.name}` && tx.amount === bill.amount)
      );
      showToast(`${bill.name} dibuka & dikunci kembali`);
    }
    saveState();
    renderAll();
  }

  if (delId) {
    const bill = (state.lockedBills || []).find((b) => b.id === delId);
    state.lockedBills = (state.lockedBills || []).filter((b) => b.id !== delId);
    if (bill && bill.paid) {
      state.transactions = state.transactions.filter(
        (tx) => tx.billId !== bill.id && !(tx.isLockedBill && tx.title === `Tagihan: ${bill.name}` && tx.amount === bill.amount)
      );
    }
    saveState();
    renderAll();
    showToast('Tagihan dihapus & jatah harian diperbarui');
  }
});

document.getElementById('btn-reset-bills').addEventListener('click', () => {
  (state.lockedBills || []).forEach((b) => { b.paid = false; });
  saveState();
  renderAll();
  showToast('Semua tagihan dikunci untuk bulan baru');
});

document.getElementById('btn-load-demo').addEventListener('click', () => {
  state = createDemoState();
  saveState();
  fillSettingsForm();
  renderAll();
  showToast('Data contoh dimuat');
});

function exportPdfReport() {
  const fin = computeFinances();
  const theme = THEME_LABELS[state.settings.theme] ? state.settings.theme : 'emerald';
  const accent = THEME_COLORS[theme] || '#10b981';
  const streak = computeStreak(fin.dailyAllowance, fin.dailyRemaining);
  const rate = getHourlyRate();
  const hoursSpent = rate > 0 ? fin.totalExpense / rate : 0;
  const nowStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  // Category breakdown
  const catTotals = {};
  for (const tx of state.transactions) {
    if (tx.type === 'expense') {
      catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
    }
  }
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const maxCat = sortedCats[0] ? sortedCats[0][1] : 1;

  const catHtml = sortedCats.length > 0
    ? sortedCats.map(([cat, val]) => {
        const pct = fin.totalExpense > 0 ? Math.round((val / fin.totalExpense) * 100) : 0;
        const barW = Math.max(4, Math.round((val / maxCat) * 100));
        return `
          <div class="cat-row">
            <div class="cat-meta">
              <span class="cat-name">${escapeHtml(cat)}</span>
              <span class="cat-val">${formatRp(val)} <em>(${pct}%)</em></span>
            </div>
            <div class="cat-track"><div class="cat-bar" style="width:${barW}%;background:${accent};"></div></div>
          </div>`;
      }).join('')
    : '<p class="muted">Belum ada pengeluaran tercatat.</p>';

  const sortedTx = [...state.transactions].sort((a, b) => b.createdAt - a.createdAt);
  const txRows = sortedTx.length > 0
    ? sortedTx.map((tx) => {
        const d = new Date(tx.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        const work = tx.type === 'expense' ? formatWorkTime(tx.amount) : '—';
        return `
          <tr>
            <td>${d}</td>
            <td><strong>${escapeHtml(tx.title)}</strong></td>
            <td><span class="pill-cat">${escapeHtml(tx.category)}</span></td>
            <td>${escapeHtml(tx.payment || 'QRIS')}</td>
            <td class="muted">${work || '—'}</td>
            <td class="num ${tx.type}">${tx.type === 'income' ? '+' : '-'}${formatRp(tx.amount)}</td>
          </tr>`;
      }).join('')
    : '<tr><td colspan="6" class="empty-cell">Belum ada transaksi tercatat.</td></tr>';

  const bills = Array.isArray(state.lockedBills) ? state.lockedBills : [];
  const billsSection = bills.length > 0
    ? `
      <section class="section">
        <h2>🔒 Tagihan Rutin Terkunci</h2>
        <table>
          <thead><tr><th>Nama Tagihan</th><th>Status</th><th class="num">Nominal</th></tr></thead>
          <tbody>
            ${bills.map((b) => `
              <tr>
                <td><strong>${escapeHtml(b.name)}</strong></td>
                <td><span class="status-tag ${b.paid ? 'paid' : 'locked'}">${b.paid ? 'Sudah Dibayar' : 'Terkunci'}</span></td>
                <td class="num">${formatRp(b.amount)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </section>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Keuangan Yours — ${new Date().toISOString().slice(0, 10)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;
      color: #0f172a;
      background: #f1f5f9;
      padding: 20px;
    }
    .sheet {
      max-width: 780px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12);
    }
    .banner {
      background: linear-gradient(135deg, #0b1116 0%, #16222c 65%, ${accent}44 100%);
      color: #f8fafc;
      padding: 28px 32px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-size: 1.5rem; font-weight: 800; letter-spacing: -0.03em; }
    .dot { width: 12px; height: 12px; border-radius: 50%; background: ${accent}; box-shadow: 0 0 12px ${accent}; }
    .banner-sub { margin: 6px 0 0; font-size: 0.84rem; color: #cbd5e1; }
    .badges { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
    .badge {
      font-size: 0.72rem; font-weight: 700; padding: 5px 12px; border-radius: 999px;
      background: rgba(255,255,255,0.12); color: #f8fafc; border: 1px solid rgba(255,255,255,0.18);
    }
    .body { padding: 26px 32px 30px; }
    .kpi-grid {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 18px;
    }
    .kpi {
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 13px 14px;
    }
    .kpi .label { font-size: 0.7rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; }
    .kpi .value { margin-top: 5px; font-size: 1.05rem; font-weight: 800; color: #0f172a; }
    .kpi .value.income { color: #059669; }
    .kpi .value.expense { color: #e11d48; }
    .meta-strip {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;
      background: ${accent}14; border: 1px solid ${accent}40;
      border-radius: 12px; padding: 11px 14px; margin-bottom: 22px; font-size: 0.78rem;
    }
    .meta-strip span { display: block; color: #475569; font-size: 0.68rem; margin-bottom: 2px; }
    .meta-strip strong { color: #0f172a; font-weight: 800; }
    .section { margin-bottom: 22px; }
    .section h2 {
      margin: 0 0 11px; font-size: 0.96rem; font-weight: 800; color: #0f172a;
      border-bottom: 2px solid #f1f5f9; padding-bottom: 6px;
    }
    .cat-row { margin-bottom: 10px; }
    .cat-meta { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; }
    .cat-name { font-weight: 600; }
    .cat-val em { color: #64748b; font-style: normal; }
    .cat-track { height: 9px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .cat-bar { height: 100%; border-radius: 999px; }
    table { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
    thead th {
      text-align: left; padding: 9px 8px; background: #f8fafc; color: #475569;
      font-weight: 700; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.03em;
      border-bottom: 1px solid #cbd5e1;
    }
    tbody td { padding: 9px 8px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .num { text-align: right; font-weight: 700; white-space: nowrap; }
    .num.income { color: #059669; }
    .num.expense { color: #e11d48; }
    .pill-cat {
      display: inline-block; padding: 2px 8px; border-radius: 999px;
      background: #f1f5f9; color: #334155; font-size: 0.69rem; font-weight: 600;
    }
    .status-tag {
      display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.69rem; font-weight: 700;
    }
    .status-tag.paid { background: #d1fae5; color: #065f46; }
    .status-tag.locked { background: #dbeafe; color: #1e40af; }
    .muted { color: #64748b; font-size: 0.74rem; }
    .empty-cell { text-align: center; padding: 18px; color: #64748b; }
    .footer {
      border-top: 1px solid #e2e8f0; padding: 14px 32px; background: #f8fafc;
      display: flex; justify-content: space-between; font-size: 0.72rem; color: #64748b;
    }
    .print-bar {
      max-width: 780px; margin: 0 auto 14px; display: flex; justify-content: space-between; align-items: center;
      background: #0f172a; color: #fff; padding: 10px 16px; border-radius: 12px; font-size: 0.8rem;
    }
    .print-btn {
      border: none; border-radius: 9px; padding: 8px 16px; font-family: inherit;
      font-weight: 700; font-size: 0.8rem; cursor: pointer; background: ${accent}; color: #062118;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { box-shadow: none; border-radius: 0; max-width: none; }
      .print-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <span>Pratinjau Laporan PDF <strong>Yours</strong> — pilih <em>Save as PDF</em> saat mencetak</span>
    <button class="print-btn" onclick="window.print()">Cetak / Simpan PDF</button>
  </div>

  <div class="sheet">
    <div class="banner">
      <div>
        <div class="brand"><span class="dot"></span>Yours</div>
        <p class="banner-sub">Laporan Ringkasan Keuangan Personal · ${nowStr}</p>
      </div>
      <div class="badges">
        <span class="badge">Status: ${escapeHtml(fin.moodLabel)}</span>
        <span class="badge">🔥 Streak ${streak} hari</span>
      </div>
    </div>

    <div class="body">
      <div class="kpi-grid">
        <div class="kpi"><div class="label">Total Saldo</div><div class="value">${formatRp(fin.currentBalance)}</div></div>
        <div class="kpi"><div class="label">Jatah Aman / Hari</div><div class="value">${formatRp(fin.dailyRemaining)}</div></div>
        <div class="kpi"><div class="label">Total Pemasukan</div><div class="value income">+${formatRp(fin.totalIncome)}</div></div>
        <div class="kpi"><div class="label">Total Pengeluaran</div><div class="value expense">-${formatRp(fin.totalExpense)}</div></div>
      </div>

      <div class="meta-strip">
        <div><span>Nafas Uang</span><strong>${fin.runwayDays} hari lagi</strong></div>
        <div><span>Uang Terkunci</span><strong>${formatRp(fin.lockedTotal)}</strong></div>
        <div><span>Waktu Kerja Terpakai</span><strong>${hoursSpent.toFixed(1).replace('.', ',')} jam</strong></div>
        <div><span>Berhasil Ditahan</span><strong>${formatRp(state.savedFromCooldown)}</strong></div>
      </div>

      <section class="section">
        <h2>Distribusi Pengeluaran per Kategori</h2>
        ${catHtml}
      </section>

      ${billsSection}

      <section class="section">
        <h2>Riwayat Transaksi (${sortedTx.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Keterangan</th>
              <th>Kategori</th>
              <th>Metode</th>
              <th>Setara Kerja</th>
              <th class="num">Nominal</th>
            </tr>
          </thead>
          <tbody>${txRows}</tbody>
        </table>
      </section>
    </div>

    <div class="footer">
      <span>Dibuat otomatis oleh <strong>Yours</strong> — Meteran Nafas Keuangan</span>
      <span>Tema laporan: ${escapeHtml(THEME_LABELS[theme] || 'Emerald')}</span>
    </div>
  </div>

  <script>
    window.addEventListener('load', () => {
      setTimeout(() => window.print(), 450);
    });
  </script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (!win) {
    showToast('Izinkan pop-up browser untuk membuka pratinjau PDF.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  showToast('Membuka laporan PDF...');
}

document.getElementById('btn-export-pdf').addEventListener('click', exportPdfReport);
const storyPdfBtn = document.getElementById('btn-export-pdf-story');
if (storyPdfBtn) storyPdfBtn.addEventListener('click', exportPdfReport);

document.getElementById('btn-reset-all').addEventListener('click', () => {
  if (!confirm('Hapus semua transaksi dan mulai dari nol?')) return;
  state = {
    isDemo: false,
    settings: { startingBalance: 0, cycleDays: 30, monthlyIncome: 5000000, hoursPerWeek: 40, theme: state.settings.theme || 'emerald' },
    transactions: [],
    cooldowns: [],
    lockedBills: [],
    savedFromCooldown: 0,
    filter: 'all',
  };
  saveState();
  fillSettingsForm();
  renderAll();
  showToast('Semua data direset');
});

// Refresh cooldown countdown every minute
setInterval(() => {
  if (document.getElementById('view-impulse').classList.contains('active')) {
    renderCooldownList();
  }
}, 60000);

// Initial render
renderAll();

// Dismiss Splash / Loading Screen with silky 60fps requestAnimationFrame easing
window.addEventListener('load', () => {
  const splash = document.getElementById('splash-screen');
  const bar = document.getElementById('splash-bar-fill');
  const pctEl = document.getElementById('splash-pct');
  const statusEl = document.getElementById('splash-status');
  if (!splash) return;

  const duration = 2200;
  const start = performance.now();
  let lastStatus = '';

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function frame(now) {
    const rawT = Math.min(1, (now - start) / duration);
    const eased = easeOutCubic(rawT);
    const pct = Math.round(eased * 100);

    if (bar) bar.style.transform = `scaleX(${eased.toFixed(4)})`;
    if (pctEl) pctEl.textContent = `${pct}%`;

    const nextStatus = pct < 38
      ? 'Preparing your vault...'
      : pct < 78
        ? 'Calibrating daily rhythm...'
        : pct < 100
          ? 'Almost ready...'
          : 'Ready.';
    if (statusEl && nextStatus !== lastStatus) {
      statusEl.textContent = nextStatus;
      lastStatus = nextStatus;
    }

    if (rawT < 1) {
      requestAnimationFrame(frame);
    } else {
      setTimeout(() => {
        splash.classList.add('hide');
        setTimeout(() => splash.remove(), 600);
      }, 280);
    }
  }

  requestAnimationFrame(frame);
});
