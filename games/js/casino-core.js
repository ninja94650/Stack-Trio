import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, updateDoc, addDoc, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// ==================== CONSTANTS & TABLE DEFINITIONS ====================
const AVATARS = ['🦊', '🦁', '🐼', '🐯', '🦄', '🐙', '🦉', '🐺', '🐲', '🤖', '🎩', '⚡'];
const DEPARTMENTS = ['All', 'CSE', 'ECE', 'Mech', 'Design', 'MBA', 'Civil', 'BioTech', 'Guest'];

const TABLES = [
  {
    id: 't1',
    name: 'Blackjack 21 (Classic)',
    game: 'blackjack',
    icon: '🃏',
    minBet: 25,
    maxBet: 250,
    maxSeats: 6,
    summary: 'Beat the dealer to 21. Blackjack pays 3:2, Win pays 1:1.',
    rules: [
      '<strong>Goal:</strong> Get closer to 21 than the dealer without going over (Bust).',
      '<strong>Card Values:</strong> Number cards = face value, J/Q/K = 10, Ace = 1 or 11 automatically.',
      '<strong>Controls:</strong> <em>Hit</em> for another card, <em>Stand</em> to hold, or <em>Double Down</em> to double your bet for 1 final card.',
      '<strong>Payouts:</strong> Natural Blackjack pays <strong>3:2</strong>, Win pays <strong>1:1</strong>, Tie (Push) returns your bet.'
    ]
  },
  {
    id: 't2',
    name: '7 Up / 7 Down Dice',
    game: 'dice',
    icon: '🎲',
    minBet: 20,
    maxBet: 200,
    maxSeats: 8,
    summary: 'Two dice roll: Under 7 (2x), Over 7 (2x), or Exact 7 (5x).',
    rules: [
      '<strong>Goal:</strong> Predict whether the sum of two 6-sided dice will be Under 7, Exact 7, or Over 7.',
      '<strong>Under 7 (2–6):</strong> Pays <strong>2x</strong> your wager.',
      '<strong>Over 7 (8–12):</strong> Pays <strong>2x</strong> your wager.',
      '<strong>Exact 7:</strong> Pays a huge <strong>5x</strong> your wager!'
    ]
  },
  {
    id: 't3',
    name: 'Fest Roulette',
    game: 'roulette',
    icon: '🎡',
    minBet: 25,
    maxBet: 500,
    maxSeats: 8,
    summary: 'Spin the wheel! Bet Red/Black (2x), Dozens (3x), Green 0 (18x) or Numbers (36x).',
    rules: [
      '<strong>Multi-Betting:</strong> Select a chip size and click multiple spots on the board before spinning.',
      '<strong>Outside Bets:</strong> Red, Black, Even, or Odd pay <strong>2x</strong>. Dozens (1–12, 13–24, 25–36) pay <strong>3x</strong>.',
      '<strong>Lucky Green 0:</strong> Pays <strong>18x</strong> your bet on 0.',
      '<strong>Single Number (1–36):</strong> Pick a lucky number for a massive <strong>36x</strong> payout!'
    ]
  },
  {
    id: 't4',
    name: 'Card Hi-Lo Streak',
    game: 'hilo',
    icon: '📈',
    minBet: 25,
    maxBet: 300,
    maxSeats: 6,
    summary: 'Guess Higher or Lower to build multipliers up to 12x. Cash out anytime!',
    rules: [
      '<strong>Goal:</strong> Predict if the next card is Higher or Lower than the current card.',
      '<strong>Card Order:</strong> Ace (1) is lowest, King (13) is highest. Exact ties push safely without breaking your streak!',
      '<strong>Multipliers:</strong> 1st win <strong>1.4x</strong> → <strong>2.0x</strong> → <strong>2.8x</strong> → <strong>4.0x</strong> → <strong>5.8x</strong> → <strong>8.5x</strong> → <strong>12.0x</strong>.',
      '<strong>Cash Out:</strong> Lock in your winnings after any correct guess, or risk it for the next tier.'
    ]
  },
  {
    id: 't5',
    name: 'High-Roller Blackjack',
    game: 'blackjack',
    icon: '👑',
    minBet: 100,
    maxBet: 1000,
    maxSeats: 5,
    summary: 'VIP high-stakes 21 table. Min 100 / Max 1,000 chips. Limited 5 seats!',
    rules: [
      '<strong>VIP Limits:</strong> Minimum 100 chips, Maximum 1,000 chips per hand.',
      '<strong>Goal:</strong> Beat the dealer to 21 without busting. Dealer stands on 17+.',
      '<strong>Double Down:</strong> Double your high-stakes wager on your opening two cards.',
      '<strong>Payouts:</strong> Natural Blackjack pays <strong>3:2</strong>, Win pays <strong>1:1</strong>, Push returns bet.'
    ]
  }
];

const SEED_PLAYERS = [
  { id: 'seed_1', name: 'Rohan_Ace', dept: 'CSE', avatar: '🦊', chips: 2850, biggestWin: 900, roundsPlayed: 14, currentTableId: 't5', bustReliefUsed: false, isSeed: true },
  { id: 'seed_2', name: 'Ananya_V', dept: 'Design', avatar: '🦄', chips: 2420, biggestWin: 750, roundsPlayed: 11, currentTableId: 't5', bustReliefUsed: false, isSeed: true },
  { id: 'seed_3', name: 'Kabir_M', dept: 'ECE', avatar: '🦁', chips: 1980, biggestWin: 600, roundsPlayed: 9, currentTableId: 't5', bustReliefUsed: false, isSeed: true },
  { id: 'seed_4', name: 'Diya_S', dept: 'MBA', avatar: '🦉', chips: 1750, biggestWin: 500, roundsPlayed: 8, currentTableId: 't5', bustReliefUsed: false, isSeed: true },
  { id: 'seed_5', name: 'Vikram_99', dept: 'Mech', avatar: '🐯', chips: 1620, biggestWin: 450, roundsPlayed: 10, currentTableId: 't1', bustReliefUsed: false, isSeed: true },
  { id: 'seed_6', name: 'Meera_K', dept: 'CSE', avatar: '🐼', chips: 1490, biggestWin: 400, roundsPlayed: 7, currentTableId: 't1', bustReliefUsed: false, isSeed: true },
  { id: 'seed_7', name: 'Siddharth', dept: 'Civil', avatar: '🐺', chips: 1340, biggestWin: 320, roundsPlayed: 6, currentTableId: 't2', bustReliefUsed: false, isSeed: true },
  { id: 'seed_8', name: 'Neha_R', dept: 'BioTech', avatar: '🐙', chips: 1180, biggestWin: 250, roundsPlayed: 5, currentTableId: 't3', bustReliefUsed: false, isSeed: true },
  { id: 'seed_9', name: 'Arjun_D', dept: 'ECE', avatar: '🐲', chips: 920, biggestWin: 200, roundsPlayed: 6, currentTableId: 't4', bustReliefUsed: false, isSeed: true },
  { id: 'seed_10', name: 'Tanvi_P', dept: 'Design', avatar: '🎩', chips: 780, biggestWin: 150, roundsPlayed: 4, currentTableId: 't3', bustReliefUsed: false, isSeed: true }
];

const SEED_ACTIVITIES = [
  { id: 'act_1', text: '🦊 Rohan_Ace hit Blackjack at High-Roller table (+450 chips)!', ts: Date.now() - 180000 },
  { id: 'act_2', text: '🦄 Ananya_V won 5x on Exact 7 at 7 Up / 7 Down (+500 chips)!', ts: Date.now() - 120000 },
  { id: 'act_3', text: '🦁 Kabir_M joined High-Roller Blackjack (4/5 seats filled)', ts: Date.now() - 60000 }
];

// ==================== GLOBAL APP STATE ====================
let db = null;
let auth = null;
let currentUser = null;
let isFirebaseReady = false;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'fest-casino-night';

let playersMap = new Map(); // id -> player object
let activities = [...SEED_ACTIVITIES];
let currentPlayerId = null;
let selectedAvatar = AVATARS[0];
let activeTab = 'lobby';
let lbSelectedDept = 'All';

// Game-specific runtime states
let bjState = { phase: 'betting', bet: 50, deck: [], playerHand: [], dealerHand: [], message: 'Place your wager and click Deal.' };
let diceState = { rolling: false, bet: 50, choice: 'under', d1: 3, d2: 4, message: 'Pick Under 7, Exact 7, or Over 7 and roll!' };
let rouletteState = { spinning: false, chipSize: 25, bets: {}, lastBets: {}, wheelAngle: 0, lastResult: null, message: 'Select a chip size and place bets on the board.' };
let hiloState = { phase: 'betting', bet: 50, deck: [], currentCard: null, streak: 0, multipliers: [1, 1.4, 2.0, 2.8, 4.0, 5.8, 8.5, 12.0], message: 'Place your bet to draw the starting card.' };

// ==================== FIREBASE INITIALIZATION ====================
async function initFirebase() {
  try {
    if (typeof __firebase_config === 'undefined' || !__firebase_config) {
      throw new Error('No Firebase config provided; using local mode.');
    }
    const firebaseConfig = JSON.parse(__firebase_config);
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);

    // RULE 3: Authenticate FIRST before any Firestore queries
    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
      await signInWithCustomToken(auth, __initial_auth_token);
    } else {
      await signInAnonymously(auth);
    }
    currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Auth failed');

    isFirebaseReady = true;
    setupRealtimeListeners();
  } catch (err) {
    console.warn('Running in local in-memory mode:', err.message);
    isFirebaseReady = false;
    SEED_PLAYERS.forEach(p => playersMap.set(p.id, { ...p }));
    renderAllViews();
  }
}

function setupRealtimeListeners() {
  if (!isFirebaseReady || !currentUser) return;

  // RULE 1 & 2: Simple collection query on strict public path
  const playersRef = collection(db, 'artifacts', appId, 'public', 'data', 'players');
  onSnapshot(playersRef, (snapshot) => {
    if (snapshot.empty) {
      // Seed initial fest players once
      SEED_PLAYERS.forEach(async (sp) => {
        try {
          await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'players', sp.id), sp);
        } catch (e) { console.error('Seed error:', e); }
      });
      SEED_PLAYERS.forEach(p => playersMap.set(p.id, { ...p }));
    } else {
      const nextMap = new Map();
      snapshot.forEach(docSnap => {
        nextMap.set(docSnap.id, { id: docSnap.id, ...docSnap.data() });
      });
      playersMap = nextMap;
    }
    renderAllViews();
  }, (error) => {
    console.error('Players listener error:', error);
  });

  const actRef = collection(db, 'artifacts', appId, 'public', 'data', 'activity');
  onSnapshot(actRef, (snapshot) => {
    if (!snapshot.empty) {
      const list = [];
      snapshot.forEach(d => list.push({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.ts || 0) - (a.ts || 0));
      activities = list.slice(0, 12);
      renderActivityTicker();
    }
  }, (error) => {
    console.error('Activity listener error:', error);
  });
}

async function savePlayerToStore(playerObj) {
  playersMap.set(playerObj.id, { ...playerObj });
  renderAllViews();
  if (isFirebaseReady && currentUser) {
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'players', playerObj.id), playerObj);
    } catch (e) {
      console.error('Failed to sync player:', e);
    }
  }
}

async function postActivity(text) {
  const entry = { text, ts: Date.now() };
  activities.unshift({ id: 'local_' + Date.now(), ...entry });
  activities = activities.slice(0, 12);
  renderActivityTicker();
  if (isFirebaseReady && currentUser) {
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'activity'), entry);
    } catch (e) {
      console.error('Failed to post activity:', e);
    }
  }
}

// ==================== PLAYER HELPERS & CHIP MATH ====================
function getMe() {
  return currentPlayerId ? playersMap.get(currentPlayerId) : null;
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  const colors = {
    info: 'bg-gray-900 border-gray-700 text-gray-100',
    win: 'bg-emerald-950/95 border-emerald-500/60 text-emerald-200',
    loss: 'bg-rose-950/95 border-rose-500/60 text-rose-200',
    gold: 'bg-amber-950/95 border-amber-500/60 text-amber-200'
  };
  el.className = `pointer-events-auto px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-xl transition-all duration-300 ${colors[type] || colors.info}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

function animateChipDelta(delta) {
  if (!delta) return;
  const container = document.getElementById('chip-delta-container');
  const span = document.createElement('span');
  span.className = `chip-delta inline-block font-display font-bold text-sm ${delta > 0 ? 'text-emerald-400' : 'text-rose-400'}`;
  span.textContent = delta > 0 ? `+${delta.toLocaleString()}` : `${delta.toLocaleString()}`;
  container.appendChild(span);
  setTimeout(() => span.remove(), 1200);
}

// Airtight chip adjustment: never allows negative balances
function adjustChips(delta, { isRoundEnd = false, netWin = 0 } = {}) {
  const me = getMe();
  if (!me) return false;
  const nextChips = Math.max(0, Math.floor(me.chips + delta));
  me.chips = nextChips;
  if (isRoundEnd) {
    me.roundsPlayed = (me.roundsPlayed || 0) + 1;
    if (netWin > (me.biggestWin || 0)) {
      me.biggestWin = netWin;
    }
    if (netWin >= 150) {
      const table = TABLES.find(t => t.id === me.currentTableId);
      postActivity(`${me.avatar} ${me.name} won +${netWin.toLocaleString()} chips at ${table ? table.name : 'the floor'}!`);
    }
  }
  me.updatedAt = Date.now();
  animateChipDelta(delta);
  savePlayerToStore(me);
  return true;
}

window.claimBustRelief = function() {
  const me = getMe();
  if (!me || me.chips > 0 || me.bustReliefUsed) return;
  me.chips = 250;
  me.bustReliefUsed = true;
  me.updatedAt = Date.now();
  animateChipDelta(250);
  savePlayerToStore(me);
  showToast('🆘 Bust Relief claimed! +250 Fest Chips credited.', 'gold');
  postActivity(`🆘 ${me.avatar} ${me.name} claimed Bust Relief (+250 chips) and is back in action!`);
};

// ==================== REGISTRATION MODAL ====================
function renderAvatarPicker() {
  const el = document.getElementById('avatar-picker');
  el.innerHTML = AVATARS.map(av => `
    <button type="button" onclick="selectAvatar('${av}')" class="h-10 rounded-xl text-xl flex items-center justify-center border transition ${selectedAvatar === av ? 'bg-amber-500/25 border-amber-400 scale-105' : 'bg-gray-950 border-gray-800 hover:border-gray-600'}">
      ${av}
    </button>
  `).join('');
}

window.selectAvatar = function(av) {
  selectedAvatar = av;
  renderAvatarPicker();
  if (window.setMascotAvatar) window.setMascotAvatar(av);
};

window.openRegistrationModal = function(canClose = true) {
  document.getElementById('registration-modal').classList.remove('hidden');
  document.getElementById('reg-close-btn').classList.toggle('hidden', !canClose);
  renderAvatarPicker();
};

window.closeRegistrationModal = function() {
  document.getElementById('registration-modal').classList.add('hidden');
  try { sessionStorage.setItem('fest_guest_browse', 'true'); } catch (e) {}
};

window.handleRegistration = function(e) {
  e.preventDefault();
  const nameInput = document.getElementById('reg-name').value.trim();
  const deptInput = document.getElementById('reg-dept').value;
  if (!nameInput) return;

  // If switching from an existing player, vacate their seat first
  const prev = getMe();
  if (prev && prev.currentTableId) {
    prev.currentTableId = null;
    savePlayerToStore(prev);
  }

  const newId = 'player_' + Math.random().toString(36).substring(2, 10);
  currentPlayerId = newId;
  const newPlayer = {
    id: newId,
    name: nameInput,
    dept: deptInput,
    avatar: selectedAvatar,
    chips: 1000,
    biggestWin: 0,
    roundsPlayed: 0,
    currentTableId: null,
    bustReliefUsed: false,
    updatedAt: Date.now()
  };

  savePlayerToStore(newPlayer);
  if (window.setMascotAvatar) window.setMascotAvatar(newPlayer.avatar);
  closeRegistrationModal();
  document.getElementById('header-player-bar').classList.remove('hidden');
  showToast(`Welcome ${newPlayer.avatar} ${newPlayer.name}! 1,000 Fest Chips credited.`, 'gold');
  postActivity(`🎟️ ${newPlayer.avatar} ${newPlayer.name} (${newPlayer.dept}) joined Fest Casino Night!`);
};

// ==================== NAVIGATION & VIEW RENDERING ====================
window.FestActiveTab = 'lobby';
window.switchTab = function(tabName) {
  activeTab = tabName;
  window.FestActiveTab = tabName;
  const registeredTabs = ['lobby', 'table', 'leaderboard', 'rules', 'interview'];
  if (window.FestPlatform && Array.isArray(window.FestPlatform.extraTabs)) {
    window.FestPlatform.extraTabs.forEach(t => {
      if (!registeredTabs.includes(t.id)) registeredTabs.push(t.id);
    });
  }
  registeredTabs.forEach(t => {
    const el = document.getElementById(`tab-${t}`);
    if (!el) return;
    const isTarget = t === tabName;
    el.classList.toggle('hidden', !isTarget);
    if (isTarget) {
      el.classList.remove('tab-fade-in');
      void el.offsetWidth;
      el.classList.add('tab-fade-in');
    }
  });
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle('border-amber-400', isActive);
    btn.classList.toggle('text-amber-400', isActive);
    btn.classList.toggle('border-transparent', !isActive);
    btn.classList.toggle('text-gray-400', !isActive);
  });
  if (window.FestPlatform) {
    window.FestPlatform.trackEvent('tabView', tabName);
    const matchedDrop = window.FestPlatform.extraTabs.find(t => t.id === tabName);
    if (matchedDrop && typeof matchedDrop.onActivate === 'function') matchedDrop.onActivate();
  }
  renderAllViews();
};

function renderAllViews() {
  renderHeader();
  renderActivityTicker();
  if (activeTab === 'lobby') renderLobby();
  if (activeTab === 'table') renderTableView();
  if (activeTab === 'leaderboard') renderLeaderboard();
  document.getElementById('lb-sticky-bar').classList.toggle('hidden', activeTab !== 'leaderboard' || !getMe());
}

function renderHeader() {
  const me = getMe();
  if (!me) return;
  document.getElementById('header-player-bar').classList.remove('hidden');
  document.getElementById('header-chip-balance').textContent = me.chips.toLocaleString();
  document.getElementById('header-avatar').textContent = me.avatar;
  if (window.setMascotAvatar) window.setMascotAvatar(me.avatar);
  document.getElementById('header-name').textContent = me.name;
  document.getElementById('header-dept').textContent = me.dept;

  const seatedPill = document.getElementById('header-seated-pill');
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (table) {
    seatedPill.classList.remove('hidden');
    seatedPill.classList.add('inline-flex');
    document.getElementById('header-seated-name').textContent = table.name;
  } else {
    seatedPill.classList.add('hidden');
    seatedPill.classList.remove('inline-flex');
  }

  // Bust Relief button visibility: only at 0 chips, unused, and not mid-round
  const midRound = bjState.phase === 'playing' || diceState.rolling || rouletteState.spinning || hiloState.phase === 'playing';
  const bustBtn = document.getElementById('bust-relief-btn');
  if (me.chips === 0 && !me.bustReliefUsed && !midRound) {
    bustBtn.classList.remove('hidden');
    bustBtn.classList.add('inline-flex');
  } else {
    bustBtn.classList.add('hidden');
    bustBtn.classList.remove('inline-flex');
  }
}

function renderActivityTicker() {
  const el = document.getElementById('activity-ticker');
  if (!activities.length) return;
  el.innerHTML = activities.map(a => `
    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-800/80 border border-gray-700/70 text-xs text-gray-200">
      ${a.text}
    </span>
  `).join('');
}

// ==================== LOBBY & LIVE TABLES ====================
function getSeatedPlayers(tableId) {
  return Array.from(playersMap.values()).filter(p => p.currentTableId === tableId);
}

function renderLobby() {
  const me = getMe();
  const allPlayers = Array.from(playersMap.values());
  document.getElementById('lobby-active-count').textContent = allPlayers.length;
  const totalChips = allPlayers.reduce((s, p) => s + (p.chips || 0), 0);
  const totalRounds = allPlayers.reduce((s, p) => s + (p.roundsPlayed || 0), 0);
  const statPlayers = document.getElementById('stat-players-online');
  const statChips = document.getElementById('stat-chips-in-play');
  const statRounds = document.getElementById('stat-rounds-played');
  if (statPlayers) statPlayers.textContent = allPlayers.length.toLocaleString();
  if (statChips) statChips.textContent = totalChips.toLocaleString();
  if (statRounds) statRounds.textContent = totalRounds.toLocaleString();

  const topBoardEl = document.getElementById('lobby-top-board');
  if (topBoardEl) {
    const top3 = allPlayers.slice().sort((a, b) => (b.chips || 0) - (a.chips || 0)).slice(0, 3);
    const medals = ['🥇', '🥈', '🥉'];
    topBoardEl.innerHTML = top3.length ? top3.map((p, i) => `
      <div class="flex items-center justify-between gap-2 bg-gray-950/75 border border-gray-800 rounded-xl px-3 py-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-base">${medals[i] || '🏅'}</span>
          <span class="text-base">${p.avatar}</span>
          <span class="text-xs font-bold text-white truncate">${p.name}</span>
        </div>
        <span class="font-display font-bold text-xs text-amber-300 shrink-0">${(p.chips || 0).toLocaleString()}</span>
      </div>
    `).join('') : '<div class="text-xs text-gray-400 italic">No players yet — claim 1,000 chips to lead!</div>';
  }

  let openCount = 0;
  const grid = document.getElementById('tables-grid');

  grid.innerHTML = TABLES.map(table => {
    const seated = getSeatedPlayers(table.id);
    const count = seated.length;
    const isFull = count >= table.maxSeats;
    const isFillingFast = !isFull && count >= Math.ceil(table.maxSeats * 0.65);
    const amISeatedHere = me && me.currentTableId === table.id;
    if (!isFull) openCount++;

    let statusBadge = `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">OPEN</span>`;
    if (isFull) {
      statusBadge = `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/40">FULL</span>`;
    } else if (isFillingFast) {
      statusBadge = `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40">FILLING FAST</span>`;
    }

    // Visual seat occupancy dots
    const seatDots = Array.from({ length: table.maxSeats }).map((_, idx) => {
      const occupied = idx < count;
      return `<span class="w-2.5 h-2.5 rounded-full ${occupied ? 'bg-amber-400 shadow-sm shadow-amber-400/50' : 'bg-gray-700 border border-gray-600'}"></span>`;
    }).join('');

    // Seated players avatars
    const seatedHtml = seated.length
      ? seated.map(p => `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-800/90 border border-gray-700 text-[11px] text-gray-200">${p.avatar} ${p.name}</span>`).join('')
      : `<span class="text-xs text-gray-500 italic">No players seated yet — be the first!</span>`;

    const btnDisabled = isFull && !amISeatedHere;
    const btnText = amISeatedHere ? 'Resume Table →' : (isFull ? 'Table Full' : 'Join Table');

    return `
      <div class="surface-card bg-gray-900/95 border ${amISeatedHere ? 'border-amber-400/70 ring-1 ring-amber-400/30' : 'border-gray-800 hover:border-gray-700'} rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-lg">
        <div>
          <div class="flex items-start justify-between gap-2 mb-3">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-xl bg-emerald-950/90 border border-emerald-500/30 flex items-center justify-center text-2xl">${table.icon}</div>
              <div>
                <h3 class="font-display font-bold text-base text-white">${table.name}</h3>
                <div class="text-xs text-amber-300/90 font-semibold">Min ${table.minBet} • Max ${table.maxBet} chips</div>
              </div>
            </div>
            ${statusBadge}
          </div>

          <p class="text-xs text-gray-400 leading-relaxed mb-4">${table.summary}</p>

          <!-- Occupancy Dots -->
          <div class="flex items-center justify-between bg-gray-950/70 border border-gray-800/80 rounded-xl px-3 py-2 mb-3">
            <span class="text-xs text-gray-400 font-medium">Seats (${count}/${table.maxSeats})</span>
            <div class="flex items-center gap-1.5">${seatDots}</div>
          </div>

          <!-- Seated Players -->
          <div class="flex flex-wrap gap-1.5 min-h-[28px]">
            ${seatedHtml}
          </div>
        </div>

        <button onclick="joinTable('${table.id}')" ${btnDisabled ? 'disabled' : ''} class="w-full py-2.5 rounded-xl font-display font-bold text-sm transition ${
          amISeatedHere
            ? 'bg-emerald-500 hover:bg-emerald-400 text-gray-950'
            : btnDisabled
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-gray-950 shadow-md shadow-amber-500/15'
        }">
          ${btnText}
        </button>
      </div>
    `;
  }).join('');

  document.getElementById('lobby-open-tables').textContent = `${openCount}/${TABLES.length}`;
}

window.joinTable = function(tableId) {
  const me = getMe();
  if (!me) {
    openRegistrationModal(false);
    return;
  }
  const table = TABLES.find(t => t.id === tableId);
  if (!table) return;

  const seated = getSeatedPlayers(tableId);
  if (me.currentTableId !== tableId && seated.length >= table.maxSeats) {
    showToast('That table is currently full!', 'loss');
    return;
  }

  const changedTable = me.currentTableId !== tableId;
  me.currentTableId = tableId;
  me.updatedAt = Date.now();
  savePlayerToStore(me);

  if (changedTable) {
    // Reset game states to match table limits
    bjState = { phase: 'betting', bet: Math.min(Math.max(table.minBet, 50), table.maxBet), deck: [], playerHand: [], dealerHand: [], message: 'Place your wager and click Deal.' };
    diceState = { rolling: false, bet: Math.min(Math.max(table.minBet, 50), table.maxBet), choice: 'under', d1: 3, d2: 4, message: 'Pick Under 7, Exact 7, or Over 7 and roll!' };
    rouletteState = { spinning: false, chipSize: 25, bets: {}, lastBets: {}, wheelAngle: 0, lastResult: null, message: 'Select a chip size and place bets on the board.' };
    hiloState = { phase: 'betting', bet: Math.min(Math.max(table.minBet, 50), table.maxBet), deck: [], currentCard: null, streak: 0, multipliers: [1, 1.4, 2.0, 2.8, 4.0, 5.8, 8.5, 12.0], message: 'Place your bet to draw the starting card.' };
    postActivity(`🪑 ${me.avatar} ${me.name} took a seat at ${table.name}`);
  }

  switchTab('table');
};

window.leaveCurrentTable = function() {
  const me = getMe();
  if (!me) return;
  if (bjState.phase === 'playing' || diceState.rolling || rouletteState.spinning || hiloState.phase === 'playing') {
    showToast('Finish your current round before leaving the table.', 'loss');
    return;
  }
  me.currentTableId = null;
  me.updatedAt = Date.now();
  savePlayerToStore(me);
  switchTab('lobby');
};

// ==================== PLAY TABLE VIEW ROUTER ====================
function renderTableView() {
  const me = getMe();
  const table = me && me.currentTableId ? TABLES.find(t => t.id === me.currentTableId) : null;

  document.getElementById('no-table-view').classList.toggle('hidden', !!table);
  document.getElementById('active-table-view').classList.toggle('hidden', !table);
  if (!table) return;

  document.getElementById('table-view-icon').textContent = table.icon;
  document.getElementById('table-view-title').textContent = table.name;
  document.getElementById('table-view-limits').textContent = `Min ${table.minBet} • Max ${table.maxBet} chips`;

  const seated = getSeatedPlayers(table.id);
  document.getElementById('table-view-seated-list').textContent = `Seated (${seated.length}/${table.maxSeats}): ` + seated.map(p => `${p.avatar} ${p.name}`).join(', ');

  document.getElementById('table-rules-list').innerHTML = table.rules.map(r => `<li class="flex gap-2"><span class="text-amber-400">•</span><span>${r}</span></li>`).join('');
  document.getElementById('side-biggest-win').textContent = (me.biggestWin || 0).toLocaleString();
  document.getElementById('side-rounds-played').textContent = (me.roundsPlayed || 0).toLocaleString();

  if (table.game === 'blackjack') renderBlackjack(table);
  else if (table.game === 'dice') renderDiceGame(table);
  else if (table.game === 'roulette') renderRouletteGame(table);
  else if (table.game === 'hilo') renderHiLoGame(table);
}

// Shared Quick Bet Selector Helper
function renderQuickBetBar(currentBet, minBet, maxBet, onSetFnName, disabled = false) {
  const me = getMe();
  const chips = me ? me.chips : 0;
  const presets = [25, 50, 100, 250];
  return `
    <div class="flex flex-wrap items-center justify-center gap-2">
      ${presets.map(val => `
        <button ${disabled ? 'disabled' : ''} onclick="${onSetFnName}(${val})" class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${currentBet === val ? 'bg-amber-500 text-gray-950 border-amber-300' : 'bg-gray-950/70 text-amber-200 border-amber-500/30 hover:bg-amber-500/20'} ${disabled ? 'opacity-40 cursor-not-allowed' : ''}">
          ${val}
        </button>
      `).join('')}
      <button ${disabled ? 'disabled' : ''} onclick="${onSetFnName}(${Math.floor(chips / 2)})" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-950/70 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 transition ${disabled ? 'opacity-40 cursor-not-allowed' : ''}">
        Half
      </button>
      <button ${disabled ? 'disabled' : ''} onclick="${onSetFnName}(${Math.min(chips, maxBet)})" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-950/70 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 transition ${disabled ? 'opacity-40 cursor-not-allowed' : ''}">
        Max
      </button>
    </div>
  `;
}

// ==================== CARD DECK HELPERS ====================
function createDeck() {
  const suits = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck = [];
  for (const s of suits) {
    for (let i = 0; i < ranks.length; i++) {
      deck.push({ suit: s, rank: ranks[i], numVal: i + 1, isRed: s === '♥' || s === '♦' });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function renderCardHTML(card, hidden = false) {
  if (hidden) {
    return `<div class="playing-card card-back"></div>`;
  }
  const color = card.isRed ? 'text-red-600' : 'text-gray-900';
  return `
    <div class="playing-card ${color}">
      <div class="text-sm sm:text-base font-bold leading-none">${card.rank}<div class="text-xs">${card.suit}</div></div>
      <div class="text-2xl sm:text-3xl self-center leading-none">${card.suit}</div>
      <div class="text-sm sm:text-base font-bold leading-none self-end rotate-180">${card.rank}</div>
    </div>
  `;
}

// ==================== GAME 1: BLACKJACK 21 ====================
function calcBJTotal(hand) {
  let total = 0;
  let aces = 0;
  for (const c of hand) {
    if (c.rank === 'A') { total += 11; aces++; }
    else if (['J', 'Q', 'K'].includes(c.rank)) total += 10;
    else total += parseInt(c.rank, 10);
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

window.setBJBet = function(val) {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table || bjState.phase === 'playing') return;
  bjState.bet = Math.max(table.minBet, Math.min(val, table.maxBet, Math.max(table.minBet, me.chips)));
  renderBlackjack(table);
};

window.bjDeal = function() {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table) return;
  if (me.chips < bjState.bet || bjState.bet < table.minBet || bjState.bet > table.maxBet) {
    showToast(`Bet must be between ${table.minBet} and ${table.maxBet} chips (and within your balance).`, 'loss');
    return;
  }

  adjustChips(-bjState.bet);
  bjState.deck = createDeck();
  bjState.playerHand = [bjState.deck.pop(), bjState.deck.pop()];
  bjState.dealerHand = [bjState.deck.pop(), bjState.deck.pop()];
  bjState.phase = 'playing';
  bjState.message = 'Your turn: Hit, Stand, or Double Down.';

  // Check immediate Natural Blackjack
  if (calcBJTotal(bjState.playerHand) === 21) {
    bjResolve(true);
  } else {
    renderBlackjack(table);
  }
};

window.bjHit = function() {
  if (bjState.phase !== 'playing') return;
  bjState.playerHand.push(bjState.deck.pop());
  const total = calcBJTotal(bjState.playerHand);
  if (total > 21) {
    bjState.phase = 'done';
    bjState.message = `Bust with ${total}! Dealer wins.`;
    adjustChips(0, { isRoundEnd: true, netWin: 0 });
  } else if (total === 21) {
    bjStand();
    return;
  }
  renderTableView();
};

window.bjDouble = function() {
  const me = getMe();
  if (bjState.phase !== 'playing' || bjState.playerHand.length !== 2) return;
  if (me.chips < bjState.bet) {
    showToast('Not enough chips to Double Down!', 'loss');
    return;
  }
  adjustChips(-bjState.bet);
  bjState.bet *= 2;
  bjState.playerHand.push(bjState.deck.pop());
  if (calcBJTotal(bjState.playerHand) > 21) {
    bjState.phase = 'done';
    bjState.message = `Doubled & Busted with ${calcBJTotal(bjState.playerHand)}!`;
    adjustChips(0, { isRoundEnd: true, netWin: 0 });
    renderTableView();
  } else {
    bjStand();
  }
};

window.bjStand = function() {
  if (bjState.phase !== 'playing') return;
  while (calcBJTotal(bjState.dealerHand) < 17) {
    bjState.dealerHand.push(bjState.deck.pop());
  }
  bjResolve(false);
};

function bjResolve(isNatural) {
  bjState.phase = 'done';
  const pTotal = calcBJTotal(bjState.playerHand);
  const dTotal = calcBJTotal(bjState.dealerHand);

  if (isNatural && dTotal !== 21) {
    const payout = Math.floor(bjState.bet * 2.5);
    const net = payout - bjState.bet;
    bjState.message = `🔥 BLACKJACK! You win +${net.toLocaleString()} chips (3:2)!`;
    adjustChips(payout, { isRoundEnd: true, netWin: net });
  } else if (dTotal > 21 || pTotal > dTotal) {
    const payout = bjState.bet * 2;
    bjState.message = `🎉 You win! ${pTotal} beats Dealer's ${dTotal} (+${bjState.bet.toLocaleString()} chips).`;
    adjustChips(payout, { isRoundEnd: true, netWin: bjState.bet });
  } else if (pTotal === dTotal) {
    bjState.message = `🤝 Push (${pTotal} vs ${dTotal}). Bet of ${bjState.bet} returned.`;
    adjustChips(bjState.bet, { isRoundEnd: true, netWin: 0 });
  } else {
    bjState.message = `Dealer wins (${dTotal} vs ${pTotal}). Better luck next hand!`;
    adjustChips(0, { isRoundEnd: true, netWin: 0 });
  }
  renderTableView();
}

function renderBlackjack(table) {
  const container = document.getElementById('game-board-container');
  const isPlaying = bjState.phase === 'playing';
  const pTotal = calcBJTotal(bjState.playerHand);
  const dTotal = isPlaying && bjState.dealerHand.length
    ? calcBJTotal([bjState.dealerHand[0]])
    : calcBJTotal(bjState.dealerHand);

  container.innerHTML = `
    <!-- Dealer Area -->
    <div class="text-center space-y-2">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/10 text-xs font-semibold text-gray-200">
        Dealer Hand <span class="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold">${bjState.dealerHand.length ? (isPlaying ? dTotal + ' + ?' : dTotal) : '--'}</span>
      </div>
      <div class="flex justify-center gap-2 sm:gap-3 min-h-[118px] items-center flex-wrap">
        ${bjState.dealerHand.length
          ? bjState.dealerHand.map((c, i) => renderCardHTML(c, isPlaying && i === 1)).join('')
          : `<div class="text-emerald-200/40 text-sm font-medium">Dealer ready to deal</div>`}
      </div>
    </div>

    <!-- Status Banner -->
    <div class="bg-black/45 border border-amber-500/30 rounded-2xl px-4 py-2.5 text-center text-sm font-semibold text-amber-200">
      ${bjState.message}
    </div>

    <!-- Player Area -->
    <div class="text-center space-y-2">
      <div class="flex justify-center gap-2 sm:gap-3 min-h-[118px] items-center flex-wrap">
        ${bjState.playerHand.length
          ? bjState.playerHand.map(c => renderCardHTML(c, false)).join('')
          : `<div class="text-emerald-200/40 text-sm font-medium">Your cards appear here</div>`}
      </div>
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/10 text-xs font-semibold text-gray-200">
        Your Hand <span class="px-2 py-0.5 rounded-md bg-emerald-500/25 text-emerald-300 font-bold">${bjState.playerHand.length ? pTotal : '--'}</span>
        <span class="text-amber-300 ml-1">• Bet: ${bjState.bet} 🪙</span>
      </div>
    </div>

    <!-- Controls -->
    <div class="space-y-3 pt-2 border-t border-white/10">
      ${renderQuickBetBar(bjState.bet, table.minBet, table.maxBet, 'setBJBet', isPlaying)}
      <div class="flex flex-wrap justify-center gap-3">
        ${!isPlaying ? `
          <button onclick="bjDeal()" class="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-gray-950 font-display font-bold text-sm sm:text-base shadow-lg shadow-amber-500/25 hover:brightness-110 transition">
            🃏 Deal Hand (${bjState.bet} Chips)
          </button>
        ` : `
          <button onclick="bjHit()" class="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-display font-bold text-sm shadow-lg transition">
            ➕ Hit
          </button>
          <button onclick="bjStand()" class="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-display font-bold text-sm shadow-lg transition">
            ✋ Stand
          </button>
          ${bjState.playerHand.length === 2 ? `
            <button onclick="bjDouble()" class="px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-display font-bold text-sm shadow-lg transition">
              ⚡ Double Down
            </button>
          ` : ''}
        `}
      </div>
    </div>
  `;
}

// ==================== GAME 2: 7 UP / 7 DOWN DICE ====================
function renderDiceFace(val) {
  const patterns = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };
  const active = patterns[val] || [4];
  return `
    <div class="dice-box ${diceState.rolling ? 'dice-rolling' : ''}">
      ${Array.from({ length: 9 }).map((_, i) => active.includes(i) ? `<div class="dice-pip ${val === 1 || val === 4 ? 'red' : ''}"></div>` : `<div></div>`).join('')}
    </div>
  `;
}

window.setDiceBet = function(val) {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table || diceState.rolling) return;
  diceState.bet = Math.max(table.minBet, Math.min(val, table.maxBet, Math.max(table.minBet, me.chips)));
  renderDiceGame(table);
};

window.setDiceChoice = function(choice) {
  if (diceState.rolling) return;
  diceState.choice = choice;
  renderTableView();
};

window.rollDice = function() {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table || diceState.rolling) return;
  if (me.chips < diceState.bet || diceState.bet < table.minBet || diceState.bet > table.maxBet) {
    showToast(`Bet must be between ${table.minBet} and ${table.maxBet} chips (and within your balance).`, 'loss');
    return;
  }

  adjustChips(-diceState.bet);
  diceState.rolling = true;
  diceState.message = 'Rolling the dice...';
  renderDiceGame(table);

  setTimeout(() => {
    diceState.d1 = Math.floor(Math.random() * 6) + 1;
    diceState.d2 = Math.floor(Math.random() * 6) + 1;
    diceState.rolling = false;
    const sum = diceState.d1 + diceState.d2;

    let mult = 0;
    if (diceState.choice === 'under' && sum < 7) mult = 2;
    else if (diceState.choice === 'over' && sum > 7) mult = 2;
    else if (diceState.choice === 'exact' && sum === 7) mult = 5;

    if (mult > 0) {
      const payout = diceState.bet * mult;
      const net = payout - diceState.bet;
      diceState.message = `🎉 Rolled ${sum} (${diceState.d1} + ${diceState.d2})! You won +${net.toLocaleString()} chips (${mult}x)!`;
      adjustChips(payout, { isRoundEnd: true, netWin: net });
    } else {
      diceState.message = `Rolled ${sum} (${diceState.d1} + ${diceState.d2}). Not your call — roll again!`;
      adjustChips(0, { isRoundEnd: true, netWin: 0 });
    }
    renderTableView();
  }, 650);
};

function renderDiceGame(table) {
  const container = document.getElementById('game-board-container');
  const sum = diceState.d1 + diceState.d2;

  container.innerHTML = `
    <div class="text-center space-y-5 my-auto">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/10 text-xs font-semibold text-emerald-200">
        Last Roll Sum: <span class="text-amber-300 font-bold text-sm">${diceState.rolling ? '...' : sum}</span>
      </div>

      <div class="flex justify-center items-center gap-6 py-4">
        ${renderDiceFace(diceState.d1)}
        ${renderDiceFace(diceState.d2)}
      </div>

      <div class="bg-black/45 border border-amber-500/30 rounded-2xl px-4 py-2.5 text-sm font-semibold text-amber-200">
        ${diceState.message}
      </div>

      <!-- 3 Bet Options -->
      <div class="grid grid-cols-3 gap-3 max-w-lg mx-auto">
        <button onclick="setDiceChoice('under')" class="p-3.5 rounded-2xl border-2 transition text-center ${diceState.choice === 'under' ? 'bg-amber-500/25 border-amber-400 text-white shadow-lg' : 'bg-black/35 border-white/15 text-gray-300 hover:border-white/35'}">
          <div class="font-display font-bold text-base">Under 7</div>
          <div class="text-[11px] text-emerald-300 font-semibold">2–6 • Pays 2x</div>
        </button>
        <button onclick="setDiceChoice('exact')" class="p-3.5 rounded-2xl border-2 transition text-center ${diceState.choice === 'exact' ? 'bg-amber-500/25 border-amber-400 text-white shadow-lg' : 'bg-black/35 border-white/15 text-gray-300 hover:border-white/35'}">
          <div class="font-display font-bold text-base text-amber-300">Exact 7</div>
          <div class="text-[11px] text-amber-300 font-semibold">Lucky 7 • Pays 5x</div>
        </button>
        <button onclick="setDiceChoice('over')" class="p-3.5 rounded-2xl border-2 transition text-center ${diceState.choice === 'over' ? 'bg-amber-500/25 border-amber-400 text-white shadow-lg' : 'bg-black/35 border-white/15 text-gray-300 hover:border-white/35'}">
          <div class="font-display font-bold text-base">Over 7</div>
          <div class="text-[11px] text-emerald-300 font-semibold">8–12 • Pays 2x</div>
        </button>
      </div>
    </div>

    <div class="space-y-3 pt-3 border-t border-white/10">
      ${renderQuickBetBar(diceState.bet, table.minBet, table.maxBet, 'setDiceBet', diceState.rolling)}
      <div class="flex justify-center">
        <button onclick="rollDice()" ${diceState.rolling ? 'disabled' : ''} class="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-gray-950 font-display font-bold text-sm sm:text-base shadow-lg shadow-amber-500/25 hover:brightness-110 transition ${diceState.rolling ? 'opacity-50' : ''}">
          🎲 Roll Dice (${diceState.bet} Chips)
        </button>
      </div>
    </div>
  `;
}

// ==================== GAME 3: FEST ROULETTE ====================
const RED_NUMS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const WHEEL_ORDER = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];

function buildRouletteSVG() {
  const sliceDeg = 360 / WHEEL_ORDER.length;
  const slices = WHEEL_ORDER.map((num, idx) => {
    const startA = (idx * sliceDeg - 90) * Math.PI / 180;
    const endA = ((idx + 1) * sliceDeg - 90) * Math.PI / 180;
    const r = 135;
    const x1 = 150 + r * Math.cos(startA);
    const y1 = 150 + r * Math.sin(startA);
    const x2 = 150 + r * Math.cos(endA);
    const y2 = 150 + r * Math.sin(endA);
    const fill = num === 0 ? '#16a34a' : (RED_NUMS.has(num) ? '#dc2626' : '#111827');
    const midA = ((idx + 0.5) * sliceDeg - 90) * Math.PI / 180;
    const tx = 150 + 114 * Math.cos(midA);
    const ty = 150 + 114 * Math.sin(midA);
    return `
      <path d="M150,150 L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${fill}" stroke="#f59e0b" stroke-width="0.6"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#ffffff" font-size="8.5" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${num}</text>
    `;
  }).join('');

  return `
    <div class="relative w-52 h-52 sm:w-60 sm:h-60 mx-auto">
      <!-- Top Pointer -->
      <div class="absolute -top-2 left-1/2 -translate-x-1/2 z-10 text-amber-400 text-xl drop-shadow">▼</div>
      <svg viewBox="0 0 300 300" class="w-full h-full drop-shadow-2xl">
        <circle cx="150" cy="150" r="144" fill="#451a03" stroke="#f59e0b" stroke-width="4"/>
        <g id="roulette-wheel-group" style="transform: rotate(${rouletteState.wheelAngle}deg)">
          ${slices}
          <circle cx="150" cy="150" r="68" fill="#0b3f27" stroke="#f59e0b" stroke-width="3"/>
          <circle cx="150" cy="150" r="18" fill="#f59e0b"/>
        </g>
      </svg>
    </div>
  `;
}

window.setRouletteChip = function(val) {
  if (rouletteState.spinning) return;
  rouletteState.chipSize = val;
  renderTableView();
};

window.placeRouletteBet = function(spotKey) {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table || rouletteState.spinning) return;
  const totalCurrent = Object.values(rouletteState.bets).reduce((a, b) => a + b, 0);
  if (totalCurrent + rouletteState.chipSize > table.maxBet) {
    showToast(`Table max total bet is ${table.maxBet} chips.`, 'loss');
    return;
  }
  if (me.chips < rouletteState.chipSize) {
    showToast('Not enough chips for that bet!', 'loss');
    return;
  }
  adjustChips(-rouletteState.chipSize);
  rouletteState.bets[spotKey] = (rouletteState.bets[spotKey] || 0) + rouletteState.chipSize;
  renderTableView();
};

window.clearRouletteBets = function() {
  if (rouletteState.spinning) return;
  const total = Object.values(rouletteState.bets).reduce((a, b) => a + b, 0);
  if (total > 0) {
    adjustChips(total);
    rouletteState.bets = {};
    renderTableView();
  }
};

window.spinRoulette = function() {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table || rouletteState.spinning) return;
  const totalBet = Object.values(rouletteState.bets).reduce((a, b) => a + b, 0);
  if (totalBet < table.minBet) {
    showToast(`Place at least ${table.minBet} chips on the board to spin.`, 'loss');
    return;
  }

  rouletteState.spinning = true;
  rouletteState.message = 'No more bets! Wheel is spinning...';
  const winIndex = Math.floor(Math.random() * WHEEL_ORDER.length);
  const winNum = WHEEL_ORDER[winIndex];
  const sliceDeg = 360 / WHEEL_ORDER.length;
  const targetMod = 360 - ((winIndex + 0.5) * sliceDeg);
  const currentMod = ((rouletteState.wheelAngle % 360) + 360) % 360;
  const extraSpin = 360 * 4 + ((targetMod - currentMod + 360) % 360);
  rouletteState.wheelAngle += extraSpin;

  renderTableView();

  setTimeout(() => {
    rouletteState.spinning = false;
    rouletteState.lastResult = winNum;
    let totalPayout = 0;

    for (const [spot, amt] of Object.entries(rouletteState.bets)) {
      if (spot === 'red' && RED_NUMS.has(winNum)) totalPayout += amt * 2;
      else if (spot === 'black' && winNum !== 0 && !RED_NUMS.has(winNum)) totalPayout += amt * 2;
      else if (spot === 'even' && winNum !== 0 && winNum % 2 === 0) totalPayout += amt * 2;
      else if (spot === 'odd' && winNum % 2 === 1) totalPayout += amt * 2;
      else if (spot === 'd1' && winNum >= 1 && winNum <= 12) totalPayout += amt * 3;
      else if (spot === 'd2' && winNum >= 13 && winNum <= 24) totalPayout += amt * 3;
      else if (spot === 'd3' && winNum >= 25 && winNum <= 36) totalPayout += amt * 3;
      else if (spot === 'n0' && winNum === 0) totalPayout += amt * 18;
      else if (spot.startsWith('n') && parseInt(spot.slice(1), 10) === winNum && winNum !== 0) totalPayout += amt * 36;
    }

    const colorName = winNum === 0 ? 'GREEN' : (RED_NUMS.has(winNum) ? 'RED' : 'BLACK');
    const net = totalPayout - totalBet;
    if (totalPayout > 0) {
      rouletteState.message = `🎡 Ball landed on ${winNum} (${colorName})! Payout: ${totalPayout.toLocaleString()} chips!`;
      adjustChips(totalPayout, { isRoundEnd: true, netWin: Math.max(0, net) });
    } else {
      rouletteState.message = `🎡 Ball landed on ${winNum} (${colorName}). Try another spin!`;
      adjustChips(0, { isRoundEnd: true, netWin: 0 });
    }

    rouletteState.bets = {};
    renderTableView();
  }, 3500);
};

function renderRouletteGame(table) {
  const container = document.getElementById('game-board-container');
  const totalBet = Object.values(rouletteState.bets).reduce((a, b) => a + b, 0);
  const badge = (k) => rouletteState.bets[k] ? `<span class="ml-1 px-1.5 py-0.5 rounded-full bg-amber-400 text-gray-950 text-[10px] font-bold">${rouletteState.bets[k]}</span>` : '';

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
      <div class="md:col-span-5 text-center space-y-2">
        ${buildRouletteSVG()}
        ${rouletteState.lastResult !== null ? `
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/15 text-xs font-bold">
            Last: <span class="px-2 py-0.5 rounded ${rouletteState.lastResult === 0 ? 'bg-green-600' : (RED_NUMS.has(rouletteState.lastResult) ? 'bg-red-600' : 'bg-gray-900')} text-white">${rouletteState.lastResult}</span>
          </div>
        ` : ''}
      </div>

      <div class="md:col-span-7 space-y-2.5">
        <div class="bg-black/45 border border-amber-500/30 rounded-xl px-3 py-2 text-center text-xs sm:text-sm font-semibold text-amber-200">
          ${rouletteState.message}
        </div>

        <!-- Outside Bets -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button onclick="placeRouletteBet('red')" class="py-2.5 px-2 rounded-xl bg-red-700/90 hover:bg-red-600 border border-red-400/40 text-xs font-bold text-white">Red 2x ${badge('red')}</button>
          <button onclick="placeRouletteBet('black')" class="py-2.5 px-2 rounded-xl bg-gray-900/95 hover:bg-gray-800 border border-gray-600 text-xs font-bold text-white">Black 2x ${badge('black')}</button>
          <button onclick="placeRouletteBet('even')" class="py-2.5 px-2 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-xs font-bold text-white">Even 2x ${badge('even')}</button>
          <button onclick="placeRouletteBet('odd')" class="py-2.5 px-2 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-xs font-bold text-white">Odd 2x ${badge('odd')}</button>
        </div>

        <!-- Dozens + Green 0 -->
        <div class="grid grid-cols-4 gap-2">
          <button onclick="placeRouletteBet('n0')" class="py-2 px-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/50 text-xs font-bold text-white">0 (18x) ${badge('n0')}</button>
          <button onclick="placeRouletteBet('d1')" class="py-2 px-1 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-xs font-bold text-white">1–12 (3x) ${badge('d1')}</button>
          <button onclick="placeRouletteBet('d2')" class="py-2 px-1 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-xs font-bold text-white">13–24 (3x) ${badge('d2')}</button>
          <button onclick="placeRouletteBet('d3')" class="py-2 px-1 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-xs font-bold text-white">25–36 (3x) ${badge('d3')}</button>
        </div>

        <!-- Quick Lucky Numbers (36x) -->
        <div class="bg-black/30 rounded-xl p-2 border border-white/10">
          <div class="text-[10px] uppercase tracking-wider text-emerald-200/80 font-bold mb-1.5">Lucky Single Numbers (Pays 36x)</div>
          <div class="grid grid-cols-6 sm:grid-cols-9 gap-1">
            ${[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18].map(n => `
              <button onclick="placeRouletteBet('n${n}')" class="py-1 rounded-lg text-[11px] font-bold border ${RED_NUMS.has(n) ? 'bg-red-700/80 border-red-400/30' : 'bg-gray-900/90 border-gray-700'} text-white hover:brightness-125 relative">
                ${n}${rouletteState.bets['n' + n] ? `<span class="block text-[9px] text-amber-300">${rouletteState.bets['n' + n]}</span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Chip Selector & Spin Controls -->
    <div class="space-y-3 pt-3 border-t border-white/10">
      <div class="flex flex-wrap items-center justify-center gap-2">
        <span class="text-xs text-emerald-200 font-semibold mr-1">Chip Size:</span>
        ${[25, 50, 100, 250].map(v => `
          <button onclick="setRouletteChip(${v})" class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${rouletteState.chipSize === v ? 'bg-amber-500 text-gray-950 border-amber-300' : 'bg-gray-950/70 text-amber-200 border-amber-500/30 hover:bg-amber-500/20'}">${v}</button>
        `).join('')}
      </div>
      <div class="flex flex-wrap justify-center gap-3">
        <button onclick="clearRouletteBets()" ${rouletteState.spinning || totalBet === 0 ? 'disabled' : ''} class="px-4 py-2.5 rounded-xl bg-gray-900/90 border border-gray-700 text-gray-300 text-xs sm:text-sm font-bold hover:text-white transition disabled:opacity-40">
          Clear Bets
        </button>
        <button onclick="spinRoulette()" ${rouletteState.spinning || totalBet < table.minBet ? 'disabled' : ''} class="px-8 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-gray-950 font-display font-bold text-sm sm:text-base shadow-lg shadow-amber-500/25 hover:brightness-110 transition disabled:opacity-40">
          🎡 Spin Wheel (Total: ${totalBet} Chips)
        </button>
      </div>
    </div>
  `;
}

// ==================== GAME 4: CARD HI-LO STREAK ====================
window.setHiLoBet = function(val) {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table || hiloState.phase === 'playing') return;
  hiloState.bet = Math.max(table.minBet, Math.min(val, table.maxBet, Math.max(table.minBet, me.chips)));
  renderHiLoGame(table);
};

window.hiloStart = function() {
  const me = getMe();
  const table = TABLES.find(t => t.id === me.currentTableId);
  if (!table) return;
  if (me.chips < hiloState.bet || hiloState.bet < table.minBet || hiloState.bet > table.maxBet) {
    showToast(`Bet must be between ${table.minBet} and ${table.maxBet} chips (and within your balance).`, 'loss');
    return;
  }
  adjustChips(-hiloState.bet);
  hiloState.deck = createDeck();
  hiloState.currentCard = hiloState.deck.pop();
  hiloState.streak = 0;
  hiloState.phase = 'playing';
  hiloState.message = 'Will the next card be Higher or Lower?';
  renderTableView();
};

window.hiloGuess = function(dir) {
  if (hiloState.phase !== 'playing') return;
  if (hiloState.deck.length < 2) hiloState.deck = createDeck();
  const prev = hiloState.currentCard;
  const next = hiloState.deck.pop();
  hiloState.currentCard = next;

  if (next.numVal === prev.numVal) {
    hiloState.message = `🤝 Tie (${next.rank})! Streak stays alive — guess again!`;
    renderTableView();
    return;
  }

  const won = (dir === 'higher' && next.numVal > prev.numVal) || (dir === 'lower' && next.numVal < prev.numVal);
  if (won) {
    hiloState.streak = Math.min(hiloState.streak + 1, hiloState.multipliers.length - 1);
    const mult = hiloState.multipliers[hiloState.streak];
    const pot = Math.floor(hiloState.bet * mult);
    if (hiloState.streak === hiloState.multipliers.length - 1) {
      hiloState.phase = 'betting';
      hiloState.message = `🔥 MAX STREAK 12x! Auto-cashed out ${pot.toLocaleString()} chips!`;
      adjustChips(pot, { isRoundEnd: true, netWin: pot - hiloState.bet });
    } else {
      hiloState.message = `✅ Correct! Multiplier is now ${mult}x (${pot.toLocaleString()} chips). Cash out or keep going!`;
    }
  } else {
    hiloState.phase = 'betting';
    hiloState.streak = 0;
    hiloState.message = `❌ Drew ${next.rank}${next.suit}. Streak lost! Start a new round.`;
    adjustChips(0, { isRoundEnd: true, netWin: 0 });
  }
  renderTableView();
};

window.hiloCashOut = function() {
  if (hiloState.phase !== 'playing' || hiloState.streak === 0) return;
  const mult = hiloState.multipliers[hiloState.streak];
  const pot = Math.floor(hiloState.bet * mult);
  const net = pot - hiloState.bet;
  hiloState.phase = 'betting';
  hiloState.streak = 0;
  hiloState.message = `💰 Cashed out ${pot.toLocaleString()} chips (+${net.toLocaleString()} profit)!`;
  adjustChips(pot, { isRoundEnd: true, netWin: net });
  renderTableView();
};

function renderHiLoGame(table) {
  const container = document.getElementById('game-board-container');
  const isPlaying = hiloState.phase === 'playing';
  const currentMult = hiloState.multipliers[hiloState.streak];
  const cashoutAmt = Math.floor(hiloState.bet * currentMult);

  container.innerHTML = `
    <div class="text-center space-y-5 my-auto">
      <!-- Multiplier Ladder -->
      <div class="flex flex-wrap justify-center gap-1.5">
        ${hiloState.multipliers.slice(1).map((m, idx) => {
          const step = idx + 1;
          const active = isPlaying && hiloState.streak === step;
          const passed = isPlaying && hiloState.streak > step;
          return `<span class="px-2.5 py-1 rounded-lg text-xs font-bold border ${active ? 'bg-amber-400 text-gray-950 border-amber-200 scale-105' : passed ? 'bg-emerald-500/30 text-emerald-200 border-emerald-400/50' : 'bg-black/35 text-gray-400 border-white/10'}">${m}x</span>`;
        }).join('')}
      </div>

      <!-- Current Card -->
      <div class="flex justify-center py-2">
        ${hiloState.currentCard ? renderCardHTML(hiloState.currentCard, false) : renderCardHTML(null, true)}
      </div>

      <div class="bg-black/45 border border-amber-500/30 rounded-2xl px-4 py-2.5 text-sm font-semibold text-amber-200">
        ${hiloState.message}
      </div>
    </div>

    <div class="space-y-3 pt-3 border-t border-white/10">
      ${renderQuickBetBar(hiloState.bet, table.minBet, table.maxBet, 'setHiLoBet', isPlaying)}
      <div class="flex flex-wrap justify-center gap-3">
        ${!isPlaying ? `
          <button onclick="hiloStart()" class="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-gray-950 font-display font-bold text-sm sm:text-base shadow-lg shadow-amber-500/25 hover:brightness-110 transition">
            📈 Start Streak (${hiloState.bet} Chips)
          </button>
        ` : `
          <button onclick="hiloGuess('higher')" class="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-display font-bold text-sm shadow-lg transition">
            ⬆️ Higher
          </button>
          <button onclick="hiloGuess('lower')" class="px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display font-bold text-sm shadow-lg transition">
            ⬇️ Lower
          </button>
          ${hiloState.streak > 0 ? `
            <button onclick="hiloCashOut()" class="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-display font-bold text-sm shadow-lg transition">
              💰 Cash Out (${cashoutAmt.toLocaleString()})
            </button>
          ` : ''}
        `}
      </div>
    </div>
  `;
}

// ==================== LEADERBOARD ====================
window.setLBDept = function(dept) {
  lbSelectedDept = dept;
  renderLeaderboard();
};

window.renderLeaderboard = function() {
  const me = getMe();
  const searchQ = (document.getElementById('lb-search')?.value || '').trim().toLowerCase();

  // Full sorted list for true rank calculation
  const allSorted = Array.from(playersMap.values()).sort((a, b) => (b.chips || 0) - (a.chips || 0));

  // Render Department Filter Chips
  document.getElementById('lb-dept-filters').innerHTML = DEPARTMENTS.map(d => `
    <button onclick="setLBDept('${d}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${lbSelectedDept === d ? 'bg-amber-500 text-gray-950 border-amber-400' : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-600'}">
      ${d}
    </button>
  `).join('');

  // Top 3 Podium (always from global standings)
  const top3 = [allSorted[1], allSorted[0], allSorted[2]].filter(Boolean); // Silver, Gold, Bronze visual order
  const podiumStyles = {
    0: { label: '1st Place', medal: '🥇', ring: 'border-amber-400/70 bg-gradient-to-b from-amber-500/20 to-gray-900', height: 'sm:pb-8' },
    1: { label: '2nd Place', medal: '🥈', ring: 'border-gray-400/50 bg-gradient-to-b from-gray-400/15 to-gray-900', height: 'sm:pb-4' },
    2: { label: '3rd Place', medal: '🥉', ring: 'border-amber-700/60 bg-gradient-to-b from-amber-800/20 to-gray-900', height: 'sm:pb-2' }
  };

  document.getElementById('lb-podium').innerHTML = top3.map(p => {
    const rankIdx = allSorted.indexOf(p);
    const st = podiumStyles[rankIdx] || podiumStyles[2];
    return `
      <div class="rounded-2xl border p-5 text-center shadow-xl ${st.ring} ${st.height}">
        <div class="text-2xl mb-1">${st.medal}</div>
        <div class="text-4xl mb-2">${p.avatar}</div>
        <div class="font-display font-bold text-base text-white truncate">${p.name}</div>
        <div class="text-xs text-gray-400 mb-3">${p.dept}</div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/50 border border-amber-500/30 font-display font-bold text-lg text-amber-300">
          🪙 ${(p.chips || 0).toLocaleString()}
        </div>
      </div>
    `;
  }).join('');

  // Filtered table rows
  const filtered = allSorted.filter(p => {
    const matchDept = lbSelectedDept === 'All' || p.dept === lbSelectedDept;
    const matchSearch = !searchQ || p.name.toLowerCase().includes(searchQ) || p.dept.toLowerCase().includes(searchQ);
    return matchDept && matchSearch;
  });

  document.getElementById('lb-table-body').innerHTML = filtered.length ? filtered.map(p => {
    const globalRank = allSorted.indexOf(p) + 1;
    const isMe = me && p.id === me.id;
    const table = TABLES.find(t => t.id === p.currentTableId);
    const statusHtml = table
      ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">${table.icon} ${table.name}</span>`
      : `<span class="text-xs text-gray-500">In Lobby</span>`;

    return `
      <tr class="${isMe ? 'bg-amber-500/10' : 'hover:bg-gray-800/40'} transition">
        <td class="py-3.5 px-4 font-display font-bold ${globalRank <= 3 ? 'text-amber-400' : 'text-gray-400'}">#${globalRank}</td>
        <td class="py-3.5 px-4">
          <div class="flex items-center gap-2.5">
            <span class="text-xl">${p.avatar}</span>
            <span class="font-semibold text-white">${p.name} ${isMe ? '<span class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-500 text-gray-950 font-bold">YOU</span>' : ''}</span>
          </div>
        </td>
        <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded-md bg-gray-800 text-gray-300 text-xs font-semibold">${p.dept}</span></td>
        <td class="py-3.5 px-4">${statusHtml}</td>
        <td class="py-3.5 px-4 text-right text-gray-300 font-medium">+${(p.biggestWin || 0).toLocaleString()}</td>
        <td class="py-3.5 px-4 text-right font-display font-bold text-amber-300">${(p.chips || 0).toLocaleString()} 🪙</td>
      </tr>
    `;
  }).join('') : `<tr><td colspan="6" class="py-8 text-center text-gray-500">No players match your filter.</td></tr>`;

  // Sticky "Your Position" Bar
  if (me) {
    const myIdx = allSorted.findIndex(p => p.id === me.id);
    const myRank = myIdx + 1;
    document.getElementById('sticky-rank').textContent = `#${myRank}`;
    document.getElementById('sticky-avatar').textContent = me.avatar;
    document.getElementById('sticky-name').textContent = `(${me.name})`;
    document.getElementById('sticky-chips').textContent = (me.chips || 0).toLocaleString();

    if (myIdx === 0) {
      document.getElementById('sticky-next-hint').textContent = '👑 You are #1 on the Fest Leaderboard!';
    } else {
      const nextPlayer = allSorted[myIdx - 1];
      const diff = (nextPlayer.chips - me.chips) + 1;
      document.getElementById('sticky-next-hint').textContent = `${diff.toLocaleString()} more chips to overtake #${myRank - 1} (${nextPlayer.name})`;
    }
  }
};

// ==================== BOOTSTRAP ====================
function bootCasinoApp() {
  renderAvatarPicker();
  try {
    if (sessionStorage.getItem('fest_guest_browse') === 'true') {
      document.getElementById('registration-modal')?.classList.add('hidden');
    }
  } catch (e) {}
  initFirebase();
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootCasinoApp);
} else {
  bootCasinoApp();
}
