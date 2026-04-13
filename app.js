/* ============================================================
   StaTrack — app.js
   Player Performance Management System
   BS 202 Project — Probability, Statistics & Linear Programming
   ============================================================ */

/* ── AUTH ── */
const USERS_KEY = 'statrack_users';
const SESSION_KEY = 'statrack_session';
let currentUser = null;
let authMode = 'login';

function getUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); } catch (e) { return {}; } }
function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
function getSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; } }
function saveSession(u) { localStorage.setItem(SESSION_KEY, JSON.stringify(u)); }
function clearSession() { localStorage.removeItem(SESSION_KEY); }

function initAuth() {
  const s = getSession();
  if (s) { currentUser = s; renderNavLoggedIn(); }
}

function openAuth(mode) {
  authMode = mode;
  document.getElementById('auth-modal').classList.add('open');
  document.getElementById('auth-error').style.display = 'none';
  ['inp-email', 'inp-pass', 'inp-confirm', 'inp-name'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  updateAuthUI();
}

function closeAuth() { document.getElementById('auth-modal').classList.remove('open'); }

function handleOverlayClick(e) {
  if (e.target === document.getElementById('auth-modal')) closeAuth();
}

function toggleAuthMode() {
  authMode = authMode === 'login' ? 'signup' : 'login';
  document.getElementById('auth-error').style.display = 'none';
  updateAuthUI();
}

function updateAuthUI() {
  const isLogin = authMode === 'login';
  document.getElementById('auth-title').textContent = isLogin ? 'Welcome back' : 'Create account';
  document.getElementById('auth-sub').textContent = isLogin ? 'Sign in to your StaTrack account' : 'Join StaTrack — it\'s free';
  document.getElementById('auth-submit-btn').textContent = isLogin ? 'Sign in' : 'Create account';
  document.getElementById('confirm-field').style.display = isLogin ? 'none' : 'block';
  document.getElementById('signup-name-field').style.display = isLogin ? 'none' : 'block';
  document.getElementById('auth-switch').innerHTML = isLogin
    ? "Don't have an account? <a onclick='toggleAuthMode()'>Sign up free</a>"
    : "Already have an account? <a onclick='toggleAuthMode()'>Sign in</a>";
}

function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.display = 'block';
}

function submitAuth() {
  const email = document.getElementById('inp-email').value.trim();
  const pass = document.getElementById('inp-pass').value;
  if (!email || !pass) { showAuthError('Please fill in all fields.'); return; }
  if (!/\S+@\S+\.\S+/.test(email)) { showAuthError('Please enter a valid email address.'); return; }

  if (authMode === 'signup') {
    const name = document.getElementById('inp-name').value.trim();
    const confirm = document.getElementById('inp-confirm').value;
    if (!name) { showAuthError('Please enter your name.'); return; }
    if (pass.length < 6) { showAuthError('Password must be at least 6 characters.'); return; }
    if (pass !== confirm) { showAuthError('Passwords do not match.'); return; }
    const users = getUsers();
    if (users[email]) { showAuthError('An account with this email already exists.'); return; }
    users[email] = { name, email, pass, created: Date.now() };
    saveUsers(users);
    currentUser = { name, email };
    saveSession(currentUser);
    closeAuth();
    renderNavLoggedIn();
    showToast('Welcome, ' + name.split(' ')[0] + '!');
    goApp();
  } else {
    const users = getUsers();
    if (!users[email] || users[email].pass !== pass) { showAuthError('Incorrect email or password.'); return; }
    currentUser = { name: users[email].name, email };
    saveSession(currentUser);
    closeAuth();
    renderNavLoggedIn();
    showToast('Welcome back, ' + currentUser.name.split(' ')[0] + '!');
    goApp();
  }
}

function renderNavLoggedIn() {
  const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  document.getElementById('nav-right').innerHTML = `
    <div class="nav-user" onclick="toggleUserMenu()">
      <div class="avatar">${initials}</div>
      <span style="font-size:13px;font-weight:500">${currentUser.name.split(' ')[0]}</span>
      <span style="font-size:10px;color:var(--muted)">&#9662;</span>
    </div>
    <div id="user-menu" style="display:none;position:absolute;top:52px;right:2rem;background:var(--bg2);border:1px solid var(--border2);border-radius:10px;padding:8px;min-width:160px;z-index:300">
      <div style="padding:8px 12px;font-size:12px;color:var(--muted);font-family:var(--mono);border-bottom:1px solid var(--border);margin-bottom:4px">${currentUser.email}</div>
      <button onclick="goApp()" style="display:block;width:100%;text-align:left;padding:8px 12px;background:transparent;border:none;color:var(--text);font-size:13px;cursor:pointer;border-radius:6px;font-family:var(--body)">Open app</button>
      <button onclick="logout()" style="display:block;width:100%;text-align:left;padding:8px 12px;background:transparent;border:none;color:var(--accent3);font-size:13px;cursor:pointer;border-radius:6px;font-family:var(--body)">Log out</button>
    </div>`;
}

function toggleUserMenu() {
  const m = document.getElementById('user-menu');
  if (m) m.style.display = m.style.display === 'none' ? 'block' : 'none';
}

document.addEventListener('click', e => {
  const um = document.getElementById('user-menu');
  if (um && !um.contains(e.target) && !e.target.closest('.nav-user')) um.style.display = 'none';
});

function logout() {
  currentUser = null;
  clearSession();
  document.getElementById('nav-right').innerHTML = `
    <button class="nav-btn" onclick="openAuth('login')">Log in</button>
    <button class="nav-btn primary" onclick="openAuth('signup')">Sign up free</button>`;
  goHome();
  showToast('Logged out.');
}

/* ── NAVIGATION ── */
function goHome() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-home').classList.add('active');
}

function goApp() {
  if (!currentUser) { openAuth('login'); return; }
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-app').classList.add('active');
  renderInputFields();
  renderPlayerTable();
}

function scrollToFeatures() {
  document.getElementById('features-section').scrollIntoView({ behavior: 'smooth' });
}

/* ── SPORT DEFINITIONS ── */
const SPORTS = {
  cricket: {
    fields: [
      { key: 'name', label: 'Player name', type: 'text', ph: 'Rohit Sharma' },
      { key: 'role', label: 'Role', type: 'select', opts: ['Batsman', 'Bowler', 'All-rounder', 'WK-Batsman'] },
      { key: 'innings', label: 'Innings', type: 'number', ph: '14' },
      { key: 'runs', label: 'Runs', type: 'number', ph: '520' },
      { key: 'average', label: 'Batting avg', type: 'number', ph: '42.5' },
      { key: 'strikeRate', label: 'Strike rate', type: 'number', ph: '138' },
      { key: 'wickets', label: 'Wickets', type: 'number', ph: '0' },
      { key: 'economy', label: 'Economy', type: 'number', ph: '7.5' },
      { key: 'value', label: 'Value (Cr)', type: 'number', ph: '10' },
    ],
    p1: 'average', p2: 'strikeRate', l1: 'Batting avg', l2: 'Strike rate',
    teamSize: 11,
    score: p => (p.average || 0) * 0.4 + (p.strikeRate || 0) * 0.25 + (p.wickets || 0) * 2.5 - (p.economy || 0) * 3 + (p.runs || 0) * 0.01,
    scoreDesc: 'Score = Avg×0.4 + SR×0.25 + Wkts×2.5 − Econ×3 + Runs×0.01',
    samples: [
      { name: 'Rohit S.', role: 'Batsman', innings: 14, runs: 672, average: 48.0, strikeRate: 142, wickets: 0, economy: 0, value: 16 },
      { name: 'KL Rahul', role: 'Batsman', innings: 13, runs: 591, average: 45.5, strikeRate: 135, wickets: 0, economy: 0, value: 14 },
      { name: 'Virat K.', role: 'Batsman', innings: 14, runs: 560, average: 40.0, strikeRate: 130, wickets: 0, economy: 0, value: 15 },
      { name: 'Shreyas I.', role: 'Batsman', innings: 12, runs: 468, average: 39.0, strikeRate: 128, wickets: 0, economy: 0, value: 12 },
      { name: 'MS Dhoni', role: 'WK-Batsman', innings: 13, runs: 442, average: 55.3, strikeRate: 155, wickets: 0, economy: 0, value: 12 },
      { name: 'Hardik P.', role: 'All-rounder', innings: 12, runs: 396, average: 36.0, strikeRate: 148, wickets: 12, economy: 8.4, value: 13 },
      { name: 'Ravindra J.', role: 'All-rounder', innings: 11, runs: 330, average: 33.0, strikeRate: 140, wickets: 10, economy: 7.8, value: 10 },
      { name: 'Deepak C.', role: 'All-rounder', innings: 8, runs: 192, average: 24.0, strikeRate: 125, wickets: 9, economy: 9.2, value: 8 },
      { name: 'Jasprit B.', role: 'Bowler', innings: 2, runs: 5, average: 0, strikeRate: 0, wickets: 20, economy: 7.2, value: 15 },
      { name: 'Yuzvendra C.', role: 'Bowler', innings: 1, runs: 2, average: 0, strikeRate: 0, wickets: 18, economy: 7.0, value: 11 },
      { name: 'R. Ashwin', role: 'Bowler', innings: 4, runs: 48, average: 12.0, strikeRate: 100, wickets: 15, economy: 6.8, value: 9 },
      { name: 'Mohammed S.', role: 'Bowler', innings: 1, runs: 0, average: 0, strikeRate: 0, wickets: 22, economy: 8.0, value: 10 },
    ]
  },
  football: {
    fields: [
      { key: 'name', label: 'Player name', type: 'text', ph: 'Lionel Messi' },
      { key: 'role', label: 'Position', type: 'select', opts: ['Forward', 'Midfielder', 'Defender', 'Goalkeeper'] },
      { key: 'matches', label: 'Matches', type: 'number', ph: '20' },
      { key: 'goals', label: 'Goals', type: 'number', ph: '12' },
      { key: 'assists', label: 'Assists', type: 'number', ph: '8' },
      { key: 'passAcc', label: 'Pass acc %', type: 'number', ph: '87' },
      { key: 'rating', label: 'Match rating', type: 'number', ph: '7.8' },
      { key: 'value', label: 'Value (M€)', type: 'number', ph: '50' },
    ],
    p1: 'goals', p2: 'assists', l1: 'Goals', l2: 'Assists',
    teamSize: 11,
    score: p => (p.goals || 0) * 3 + (p.assists || 0) * 2 + (p.passAcc || 0) * 0.1 + (p.rating || 0) * 2,
    scoreDesc: 'Score = Goals×3 + Assists×2 + PassAcc×0.1 + Rating×2',
    samples: [
      { name: 'Striker A', role: 'Forward', matches: 20, goals: 15, assists: 6, passAcc: 78, rating: 8.1, value: 60 },
      { name: 'Winger B', role: 'Forward', matches: 22, goals: 8, assists: 10, passAcc: 82, rating: 7.8, value: 50 },
      { name: 'Striker C', role: 'Forward', matches: 18, goals: 11, assists: 4, passAcc: 75, rating: 7.5, value: 45 },
      { name: 'Winger D', role: 'Forward', matches: 19, goals: 6, assists: 7, passAcc: 80, rating: 7.3, value: 35 },
      { name: 'CM E', role: 'Midfielder', matches: 22, goals: 4, assists: 9, passAcc: 91, rating: 7.9, value: 55 },
      { name: 'CM F', role: 'Midfielder', matches: 20, goals: 3, assists: 7, passAcc: 89, rating: 7.6, value: 40 },
      { name: 'DM G', role: 'Midfielder', matches: 21, goals: 1, assists: 3, passAcc: 87, rating: 7.4, value: 30 },
      { name: 'LB H', role: 'Defender', matches: 22, goals: 1, assists: 4, passAcc: 85, rating: 7.2, value: 25 },
      { name: 'CB I', role: 'Defender', matches: 20, goals: 2, assists: 1, passAcc: 83, rating: 7.0, value: 20 },
      { name: 'CB J', role: 'Defender', matches: 21, goals: 0, assists: 0, passAcc: 84, rating: 7.1, value: 22 },
      { name: 'RB K', role: 'Defender', matches: 19, goals: 0, assists: 3, passAcc: 82, rating: 6.9, value: 18 },
      { name: 'GK L', role: 'Goalkeeper', matches: 22, goals: 0, assists: 0, passAcc: 72, rating: 7.5, value: 28 },
    ]
  },
  basketball: {
    fields: [
      { key: 'name', label: 'Player name', type: 'text', ph: 'LeBron James' },
      { key: 'role', label: 'Position', type: 'select', opts: ['PG', 'SG', 'SF', 'PF', 'C'] },
      { key: 'games', label: 'Games', type: 'number', ph: '30' },
      { key: 'ppg', label: 'Points/game', type: 'number', ph: '22.5' },
      { key: 'rpg', label: 'Rebounds/g', type: 'number', ph: '7.2' },
      { key: 'apg', label: 'Assists/g', type: 'number', ph: '6.1' },
      { key: 'fg', label: 'FG %', type: 'number', ph: '48' },
      { key: 'value', label: 'Value ($M)', type: 'number', ph: '30' },
    ],
    p1: 'ppg', p2: 'apg', l1: 'Points/game', l2: 'Assists/game',
    teamSize: 5,
    score: p => (p.ppg || 0) * 1.5 + (p.rpg || 0) * 1.2 + (p.apg || 0) * 1.5 + (p.fg || 0) * 0.3,
    scoreDesc: 'Score = PPG×1.5 + RPG×1.2 + APG×1.5 + FG%×0.3',
    samples: [
      { name: 'PG Alpha', role: 'PG', games: 30, ppg: 24.5, rpg: 5.2, apg: 9.8, fg: 46, value: 35 },
      { name: 'SG Beta', role: 'SG', games: 28, ppg: 21.3, rpg: 4.1, apg: 4.5, fg: 44, value: 28 },
      { name: 'SF Gamma', role: 'SF', games: 30, ppg: 19.8, rpg: 7.6, apg: 3.2, fg: 48, value: 32 },
      { name: 'PF Delta', role: 'PF', games: 27, ppg: 16.4, rpg: 9.1, apg: 2.1, fg: 51, value: 22 },
      { name: 'C Epsilon', role: 'C', games: 29, ppg: 14.2, rpg: 11.3, apg: 1.8, fg: 58, value: 25 },
      { name: 'PG Zeta', role: 'PG', games: 25, ppg: 13.5, rpg: 3.8, apg: 7.2, fg: 42, value: 18 },
      { name: 'SG Eta', role: 'SG', games: 26, ppg: 15.7, rpg: 3.5, apg: 3.0, fg: 39, value: 15 },
    ]
  },
  athletics: {
    fields: [
      { key: 'name', label: 'Athlete name', type: 'text', ph: 'Usain Bolt' },
      { key: 'role', label: 'Event', type: 'select', opts: ['100m', '200m', '400m', 'Long Jump', 'Shot Put', 'High Jump'] },
      { key: 'age', label: 'Age', type: 'number', ph: '22' },
      { key: 'best', label: 'Personal best', type: 'number', ph: '10.4' },
      { key: 'season', label: 'Season best', type: 'number', ph: '10.6' },
      { key: 'rank', label: 'Nat. rank', type: 'number', ph: '3' },
      { key: 'value', label: 'Score index', type: 'number', ph: '85' },
    ],
    p1: 'best', p2: 'season', l1: 'Personal best', l2: 'Season best',
    teamSize: 8,
    score: p => 100 - (p.best || 0) + (p.value || 0) * 0.5 - (p.rank || 10) * 2,
    scoreDesc: 'Score = 100 − PB + Index×0.5 − Rank×2',
    samples: [
      { name: 'Sprinter A', role: '100m', age: 22, best: 10.3, season: 10.5, rank: 1, value: 88 },
      { name: 'Sprinter B', role: '100m', age: 24, best: 10.5, season: 10.7, rank: 2, value: 82 },
      { name: 'Sprinter C', role: '200m', age: 21, best: 20.6, season: 20.9, rank: 1, value: 85 },
      { name: 'Sprinter D', role: '400m', age: 25, best: 45.2, season: 45.8, rank: 2, value: 80 },
      { name: 'Jumper E', role: 'Long Jump', age: 23, best: 7.85, season: 7.72, rank: 1, value: 87 },
      { name: 'Jumper F', role: 'High Jump', age: 22, best: 2.12, season: 2.08, rank: 3, value: 76 },
      { name: 'Thrower G', role: 'Shot Put', age: 26, best: 18.4, season: 17.9, rank: 2, value: 79 },
      { name: 'Sprinter H', role: '200m', age: 20, best: 21.1, season: 21.3, rank: 3, value: 74 },
    ]
  },
  volleyball: {
    fields: [
      { key: 'name', label: 'Player name', type: 'text', ph: 'Karch Kiraly' },
      { key: 'role', label: 'Position', type: 'select', opts: ['Setter', 'Libero', 'Outside Hitter', 'Middle Blocker', 'Opposite'] },
      { key: 'matches', label: 'Matches', type: 'number', ph: '15' },
      { key: 'kills', label: 'Kills/set', type: 'number', ph: '4.2' },
      { key: 'blocks', label: 'Blocks/set', type: 'number', ph: '1.1' },
      { key: 'digs', label: 'Digs/set', type: 'number', ph: '3.5' },
      { key: 'eff', label: 'Attack eff %', type: 'number', ph: '32' },
      { key: 'value', label: 'Rating', type: 'number', ph: '8' },
    ],
    p1: 'kills', p2: 'eff', l1: 'Kills/set', l2: 'Attack eff%',
    teamSize: 6,
    score: p => (p.kills || 0) * 2 + (p.blocks || 0) * 1.5 + (p.digs || 0) * 0.8 + (p.eff || 0) * 0.5,
    scoreDesc: 'Score = Kills×2 + Blocks×1.5 + Digs×0.8 + Eff%×0.5',
    samples: [
      { name: 'Setter A', role: 'Setter', matches: 15, kills: 1.2, blocks: 0.5, digs: 2.8, eff: 22, value: 8 },
      { name: 'Libero B', role: 'Libero', matches: 15, kills: 0.1, blocks: 0.0, digs: 7.4, eff: 5, value: 7 },
      { name: 'OH C', role: 'Outside Hitter', matches: 14, kills: 4.8, blocks: 0.9, digs: 3.2, eff: 34, value: 9 },
      { name: 'OH D', role: 'Outside Hitter', matches: 15, kills: 4.2, blocks: 0.7, digs: 2.9, eff: 30, value: 8 },
      { name: 'MB E', role: 'Middle Blocker', matches: 13, kills: 3.1, blocks: 2.2, digs: 0.8, eff: 38, value: 8 },
      { name: 'MB F', role: 'Middle Blocker', matches: 14, kills: 2.8, blocks: 2.0, digs: 0.7, eff: 35, value: 7 },
      { name: 'Opp G', role: 'Opposite', matches: 15, kills: 5.1, blocks: 1.1, digs: 1.5, eff: 36, value: 9 },
    ]
  },
  kabaddi: {
    fields: [
      { key: 'name', label: 'Player name', type: 'text', ph: 'Pardeep Narwal' },
      { key: 'role', label: 'Role', type: 'select', opts: ['Raider', 'Defender', 'All-rounder'] },
      { key: 'matches', label: 'Matches', type: 'number', ph: '22' },
      { key: 'raidPts', label: 'Raid points', type: 'number', ph: '85' },
      { key: 'tacklePts', label: 'Tackle pts', type: 'number', ph: '20' },
      { key: 'raidSucc', label: 'Raid succ %', type: 'number', ph: '55' },
      { key: 'value', label: 'Value (L)', type: 'number', ph: '120' },
    ],
    p1: 'raidPts', p2: 'raidSucc', l1: 'Raid points', l2: 'Raid success%',
    teamSize: 7,
    score: p => (p.raidPts || 0) * 1.2 + (p.tacklePts || 0) * 1.5 + (p.raidSucc || 0) * 0.8,
    scoreDesc: 'Score = RaidPts×1.2 + TacklePts×1.5 + Success%×0.8',
    samples: [
      { name: 'Raider A', role: 'Raider', matches: 22, raidPts: 95, tacklePts: 5, raidSucc: 62, value: 150 },
      { name: 'Raider B', role: 'Raider', matches: 20, raidPts: 78, tacklePts: 3, raidSucc: 55, value: 120 },
      { name: 'Def C', role: 'Defender', matches: 22, raidPts: 8, tacklePts: 42, raidSucc: 20, value: 100 },
      { name: 'Def D', role: 'Defender', matches: 21, raidPts: 6, tacklePts: 38, raidSucc: 18, value: 90 },
      { name: 'Def E', role: 'Defender', matches: 22, raidPts: 5, tacklePts: 35, raidSucc: 15, value: 85 },
      { name: 'AR F', role: 'All-rounder', matches: 20, raidPts: 45, tacklePts: 22, raidSucc: 42, value: 110 },
      { name: 'AR G', role: 'All-rounder', matches: 19, raidPts: 38, tacklePts: 18, raidSucc: 38, value: 95 },
    ]
  }
};

/* ── APP STATE ── */
let currentSport = 'cricket';
let players = [];
let charts = {};
let regB0 = 0, regB1 = 0;

function changeSport() {
  currentSport = document.getElementById('sport-select').value;
  players = [];
  Object.values(charts).forEach(c => { try { c.destroy(); } catch (e) {} });
  charts = {};
  renderInputFields();
  renderPlayerTable();
  updateSubLabel();
  resetTabContent();
}

function resetTabContent() {
  document.getElementById('stats-content').innerHTML = '<div class="empty"><div class="empty-icon">~</div><div class="empty-text">Add at least 3 players then come back here.</div></div>';
  document.getElementById('analysis-content').innerHTML = '<div class="empty"><div class="empty-icon">f(x)</div><div class="empty-text">Add at least 4 players to run regression analysis.</div></div>';
  document.getElementById('team-content').innerHTML = '<div class="empty"><div class="empty-icon">XI</div><div class="empty-text">Add at least 6 players to run LP optimization.</div></div>';
  document.getElementById('report-content').innerHTML = '<div class="empty"><div class="empty-icon">##</div><div class="empty-text">Add players first to generate your report.</div></div>';
}

function updateSubLabel() {
  const el = document.getElementById('app-sub-label');
  if (el) el.textContent = currentSport.charAt(0).toUpperCase() + currentSport.slice(1) + ' \u00B7 ' + players.length + ' players loaded';
}

function switchTab(id, btn) {
  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + id).classList.add('active');
  if (id === 'stats') renderStats();
  if (id === 'analysis') renderAnalysis();
  if (id === 'team') renderTeam();
  if (id === 'report') renderReport();
}

function renderInputFields() {
  const sp = SPORTS[currentSport];
  document.getElementById('input-fields').innerHTML = sp.fields.map(f => {
    if (f.type === 'select')
      return `<div class="field"><label>${f.label}</label><select id="inp-${f.key}">${f.opts.map(o => `<option>${o}</option>`).join('')}</select></div>`;
    return `<div class="field"><label>${f.label}</label><input type="${f.type}" id="inp-${f.key}" placeholder="${f.ph || ''}"></div>`;
  }).join('');
}

function addPlayer() {
  const sp = SPORTS[currentSport];
  const p = {};
  let valid = true;
  sp.fields.forEach(f => {
    const el = document.getElementById('inp-' + f.key);
    if (!el) return;
    const v = f.type === 'number' ? parseFloat(el.value) || 0 : el.value.trim();
    if (f.key === 'name' && !v) { valid = false; return; }
    p[f.key] = v;
  });
  if (!valid) { showToast('Enter player name first!'); return; }
  players.push(p);
  sp.fields.forEach(f => { const el = document.getElementById('inp-' + f.key); if (el && f.type !== 'select') el.value = ''; });
  renderPlayerTable();
  updateSubLabel();
  showToast(p.name + ' added!');
}

function loadSample() {
  players = [...SPORTS[currentSport].samples];
  renderPlayerTable();
  updateSubLabel();
  showToast('Sample squad loaded!');
}

function clearAll() {
  players = [];
  renderPlayerTable();
  updateSubLabel();
  resetTabContent();
}

function deletePlayer(i) {
  players.splice(i, 1);
  renderPlayerTable();
  updateSubLabel();
}

function renderPlayerTable() {
  const sp = SPORTS[currentSport];
  const wrap = document.getElementById('table-wrap');
  const empty = document.getElementById('empty-state');
  if (!wrap || !empty) return;
  if (players.length === 0) { wrap.style.display = 'none'; empty.style.display = 'block'; return; }
  wrap.style.display = 'block'; empty.style.display = 'none';
  const scored = [...players].map(p => ({ ...p, score: sp.score(p) })).sort((a, b) => b.score - a.score);
  const maxScore = Math.max(...scored.map(p => p.score)) || 1;
  document.getElementById('table-head').innerHTML = `<tr><th>Rank</th>${sp.fields.map(f => `<th>${f.label}</th>`).join('')}<th>Score</th><th>Bar</th><th></th></tr>`;
  document.getElementById('table-body').innerHTML = scored.map((p, i) => {
    const rc = i === 0 ? 'r1' : i === 1 ? 'r2' : i === 2 ? 'r3' : 'rn';
    const pct = Math.round((p.score / maxScore) * 100);
    const origI = players.findIndex(pl => pl.name === p.name && pl.role === p.role);
    return `<tr><td><span class="rank-badge ${rc}">${i + 1}</span></td>${sp.fields.map(f => `<td>${typeof p[f.key] === 'number' ? +p[f.key].toFixed(1) : p[f.key]}</td>`).join('')}<td style="font-family:var(--mono);color:var(--accent)">${p.score.toFixed(1)}</td><td><div class="score-bar"><div class="score-fill" style="width:${pct}%"></div></div></td><td><button class="del-btn" onclick="deletePlayer(${origI})">&#10005;</button></td></tr>`;
  }).join('');
}

/* ── STATISTICS ── */
function renderStats() {
  const sp = SPORTS[currentSport];
  const el = document.getElementById('stats-content');
  if (players.length < 3) { el.innerHTML = '<div class="empty"><div class="empty-icon">~</div><div class="empty-text">Add at least 3 players to see statistics.</div></div>'; return; }
  const vals = players.map(p => p[sp.p1] || 0).filter(v => v > 0);
  if (vals.length < 2) { el.innerHTML = '<div class="empty"><div class="empty-icon">~</div><div class="empty-text">Not enough numeric data in the primary metric.</div></div>'; return; }
  const n = vals.length;
  const mean = vals.reduce((a, b) => a + b, 0) / n;
  const sorted = [...vals].sort((a, b) => a - b);
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
  const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  const sd = Math.sqrt(variance);
  const mx = Math.max(...vals), mn = Math.min(...vals);

  el.innerHTML = `
  <div class="metrics-grid">
    <div class="metric"><div class="lbl">Mean (x&#772;)</div><div class="val">${mean.toFixed(2)}</div><div class="sub">${sp.l1}</div></div>
    <div class="metric"><div class="lbl">Median</div><div class="val">${median.toFixed(1)}</div><div class="sub">middle value</div></div>
    <div class="metric"><div class="lbl">Std deviation (&sigma;)</div><div class="val">${sd.toFixed(2)}</div><div class="sub">data spread</div></div>
    <div class="metric"><div class="lbl">Range</div><div class="val">${(mx - mn).toFixed(1)}</div><div class="sub">${mn.toFixed(1)} &ndash; ${mx.toFixed(1)}</div></div>
  </div>
  <div class="formula" style="margin-bottom:16px">n = ${n}  |  &Sigma;x&#7522; = ${vals.reduce((a, b) => a + b, 0).toFixed(1)}
Mean    x&#772; = ${vals.reduce((a, b) => a + b, 0).toFixed(1)} / ${n} = ${mean.toFixed(2)}
Variance &sigma;&#178; = &Sigma;(x&#7522; &minus; x&#772;)&#178; / n = ${variance.toFixed(2)}
Std Dev  &sigma;  = &radic;${variance.toFixed(2)} = ${sd.toFixed(2)}</div>
  <div class="chart-grid">
    <div class="chart-card"><div class="chart-title">Performance scores</div><div class="chart-sub">All players ranked</div><div style="position:relative;height:240px"><canvas id="barC" role="img" aria-label="Bar chart of player scores">Player scores.</canvas></div></div>
    <div class="chart-card"><div class="chart-title">${sp.l1} distribution</div><div class="chart-sub">Frequency histogram</div><div style="position:relative;height:240px"><canvas id="histC" role="img" aria-label="Histogram">Distribution.</canvas></div></div>
  </div>`;

  if (charts.bar) charts.bar.destroy();
  if (charts.hist) charts.hist.destroy();
  const scored = [...players].map(p => ({ name: p.name, score: sp.score(p) })).sort((a, b) => b.score - a.score);
  charts.bar = new Chart(document.getElementById('barC'), { type: 'bar', data: { labels: scored.map(p => p.name), datasets: [{ data: scored.map(p => +p.score.toFixed(1)), backgroundColor: 'rgba(0,229,160,.7)', borderColor: '#00e5a0', borderWidth: 1 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#888', font: { size: 10 }, maxRotation: 40 } }, y: { ticks: { color: '#888', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,.04)' } } } } });
  const binCount = 5, binW = (mx - mn) / binCount || 1;
  const bins = Array.from({ length: binCount }, (_, i) => mn + i * binW);
  const counts = bins.map((b, i) => vals.filter(v => v >= b && v < (bins[i + 1] || Infinity)).length);
  charts.hist = new Chart(document.getElementById('histC'), { type: 'bar', data: { labels: bins.map((b, i) => `${b.toFixed(0)}-${(b + binW).toFixed(0)}`), datasets: [{ data: counts, backgroundColor: 'rgba(0,102,255,.6)', borderColor: '#0066ff', borderWidth: 1 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#888', font: { size: 10 } } }, y: { ticks: { color: '#888', font: { size: 10 }, stepSize: 1 }, grid: { color: 'rgba(255,255,255,.04)' } } } } });
}

/* ── ANALYSIS ── */
function renderAnalysis() {
  const sp = SPORTS[currentSport];
  const el = document.getElementById('analysis-content');
  const pts = players.filter(p => (p[sp.p1] || 0) > 0 && (p[sp.p2] || 0) > 0);
  if (pts.length < 4) { el.innerHTML = '<div class="empty"><div class="empty-icon">f(x)</div><div class="empty-text">Add at least 4 players with both ' + sp.l1 + ' and ' + sp.l2 + ' values.</div></div>'; return; }
  const xs = pts.map(p => p[sp.p1]), ys = pts.map(p => p[sp.p2]), n = pts.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const denX = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const denY = ys.reduce((s, y) => s + (y - my) ** 2, 0);
  const r = num / Math.sqrt(denX * denY);
  const b1 = num / denX, b0 = my - b1 * mx;
  const r2 = r * r;
  regB0 = b0; regB1 = b1;
  const rStr = Math.abs(r) > 0.7 ? 'Strong' : Math.abs(r) > 0.4 ? 'Moderate' : 'Weak';
  const rDir = r > 0 ? 'positive' : 'negative';
  const allVals = players.map(p => p[sp.p1] || 0).filter(v => v > 0);
  const meanAll = allVals.reduce((a, b) => a + b, 0) / allVals.length;
  const sdAll = Math.sqrt(allVals.reduce((a, b) => a + (b - meanAll) ** 2, 0) / allVals.length);

  el.innerHTML = `
  <div class="analysis-card">
    <h3>Pearson correlation</h3><div class="asub">${sp.l1} vs ${sp.l2}</div>
    <div class="formula">r = &Sigma;[(x&#7522;&minus;x&#772;)(y&#7522;&minus;&#563;)] / &radic;[&Sigma;(x&#7522;&minus;x&#772;)&sup2; &middot; &Sigma;(y&#7522;&minus;&#563;)&sup2;]
  = ${num.toFixed(2)} / &radic;(${denX.toFixed(2)} &times; ${denY.toFixed(2)})
  = ${r.toFixed(4)}</div>
    <div class="result-green">r = ${r.toFixed(3)} &rarr; ${rStr} ${rDir} correlation between ${sp.l1} and ${sp.l2}.</div>
  </div>
  <div class="analysis-card">
    <h3>Linear regression</h3><div class="asub">Predict ${sp.l2} from ${sp.l1}</div>
    <div class="formula">&beta;&#8321; = ${num.toFixed(3)} / ${denX.toFixed(3)} = ${b1.toFixed(3)}
&beta;&#8320; = ${my.toFixed(2)} &minus; ${b1.toFixed(3)} &times; ${mx.toFixed(2)} = ${b0.toFixed(2)}
&#375;  = ${b0.toFixed(2)} + ${b1.toFixed(3)} &times; x
R&sup2; = ${r2.toFixed(3)} &rarr; ${Math.round(r2 * 100)}% of variance explained</div>
    <div class="result-green">Equation: ${sp.l2} = ${b0.toFixed(2)} + ${b1.toFixed(3)} &times; ${sp.l1}</div>
    <div style="margin-top:14px;font-size:13px;color:var(--muted)">Live prediction &mdash; enter ${sp.l1}:</div>
    <div class="pred-row">
      <input type="number" id="pred-x" value="${Math.round(mx)}" oninput="livePred()">
      <span style="font-size:13px;color:var(--muted)">${sp.l1} &rarr;</span>
      <span class="pred-out" id="pred-y">${(b0 + b1 * Math.round(mx)).toFixed(1)}</span>
      <span style="font-size:13px;color:var(--muted)">${sp.l2}</span>
    </div>
  </div>
  <div class="analysis-card">
    <h3>Normal distribution &mdash; ${sp.l1}</h3><div class="asub">X ~ N(&mu; = ${meanAll.toFixed(2)}, &sigma; = ${sdAll.toFixed(2)})</div>
    <div class="formula">P(X &gt; &mu;+&sigma;) &asymp; 0.1587 &rarr; ~16% top performers (elite tier)
P(&mu;&minus;&sigma; &lt; X &lt; &mu;+&sigma;) &asymp; 0.6827 &rarr; ~68% in normal range
P(X &lt; &mu;&minus;&sigma;) &asymp; 0.1587 &rarr; ~16% need improvement</div>
    <div class="result-green">${players.filter(p => (p[sp.p1] || 0) > meanAll + sdAll).length} player(s) in elite tier (above &mu;+&sigma; = ${(meanAll + sdAll).toFixed(1)}). ${players.filter(p => (p[sp.p1] || 0) > 0 && (p[sp.p1] || 0) < meanAll - sdAll).length} player(s) below &mu;&minus;&sigma; = ${(meanAll - sdAll).toFixed(1)}.</div>
  </div>
  <div class="chart-card">
    <div class="chart-title">Scatter plot &mdash; ${sp.l1} vs ${sp.l2}</div>
    <div class="chart-sub">Regression line: &#375; = ${b0.toFixed(1)} + ${b1.toFixed(2)}x &middot; R&sup2; = ${r2.toFixed(2)}</div>
    <div style="position:relative;height:280px"><canvas id="scatC" role="img" aria-label="Scatter plot with regression line">Scatter chart.</canvas></div>
  </div>`;

  if (charts.scatter) charts.scatter.destroy();
  const minX = Math.min(...xs) * 0.9, maxX = Math.max(...xs) * 1.05;
  charts.scatter = new Chart(document.getElementById('scatC'), { type: 'scatter', data: { datasets: [{ label: 'Players', data: pts.map(p => ({ x: p[sp.p1], y: p[sp.p2], name: p.name })), backgroundColor: 'rgba(0,229,160,.75)', pointRadius: 7 }, { label: 'Regression', data: [{ x: minX, y: b0 + b1 * minX }, { x: maxX, y: b0 + b1 * maxX }], type: 'line', borderColor: '#ff6b35', pointRadius: 0, borderWidth: 1.5, borderDash: [5, 3] }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.raw.name ? `${c.raw.name}: (${c.parsed.x}, ${c.parsed.y})` : `${c.parsed.y.toFixed(1)}` } } }, scales: { x: { title: { display: true, text: sp.l1, color: '#888', font: { size: 11 } }, ticks: { color: '#888' }, grid: { color: 'rgba(255,255,255,.04)' } }, y: { title: { display: true, text: sp.l2, color: '#888', font: { size: 11 } }, ticks: { color: '#888' }, grid: { color: 'rgba(255,255,255,.04)' } } } } });
}

function livePred() {
  const x = parseFloat(document.getElementById('pred-x').value) || 0;
  document.getElementById('pred-y').textContent = (regB0 + regB1 * x).toFixed(1);
}

/* ── TEAM ── */
function renderTeam() {
  const sp = SPORTS[currentSport];
  const el = document.getElementById('team-content');
  if (players.length < 6) { el.innerHTML = '<div class="empty"><div class="empty-icon">XI</div><div class="empty-text">Add at least 6 players to run LP team optimization.</div></div>'; return; }
  const scored = [...players].map(p => ({ ...p, score: +sp.score(p).toFixed(1) })).sort((a, b) => b.score - a.score);
  const selected = scored.slice(0, sp.teamSize);
  const notSel = scored.slice(sp.teamSize);
  const totalScore = selected.reduce((s, p) => s + p.score, 0);
  el.innerHTML = `
  <div class="analysis-card">
    <h3>LP formulation</h3><div class="asub">Integer Linear Programming &mdash; team selection</div>
    <div class="formula">Decision variables: x&#7522; &isin; {0,1}  for i = 1&hellip;${players.length}

Maximize:  Z = &Sigma; (score&#7522; &times; x&#7522;)
           ${sp.scoreDesc}

Subject to:
  &Sigma; x&#7522; = ${sp.teamSize}          (select exactly ${sp.teamSize} players)
  x&#7522; &isin; {0,1}            (binary &mdash; selected or not)

Optimal Z = ${totalScore.toFixed(1)}</div>
    <div class="result-green">Optimal: ${selected.map(p => p.name).join(', ')}. Z = ${totalScore.toFixed(1)}.</div>
  </div>
  <div class="analysis-card">
    <h3>Optimal ${sp.teamSize}-player squad</h3><div class="asub">Ranked by composite performance score</div>
    <div class="team-grid" style="margin-top:4px">
      ${selected.map((p, i) => `<div class="team-slot sel"><span class="slot-num">${i + 1}</span><span class="slot-name">${p.name}</span><span class="slot-role">${p.role}</span><span class="slot-score">${p.score}</span></div>`).join('')}
    </div>
    ${notSel.length > 0 ? `<div style="margin-top:12px;font-size:12px;color:var(--muted2);font-family:var(--mono)">Not selected: ${notSel.map(p => p.name).join(', ')}</div>` : ''}
  </div>`;
}

/* ── REPORT ── */
function renderReport() {
  const sp = SPORTS[currentSport];
  const el = document.getElementById('report-content');
  if (players.length < 3) { el.innerHTML = '<div class="empty"><div class="empty-icon">##</div><div class="empty-text">Add at least 3 players to generate the report.</div></div>'; return; }
  const vals = players.map(p => p[sp.p1] || 0).filter(v => v > 0);
  const n = vals.length;
  const mean = vals.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  const sorted = [...vals].sort((a, b) => a - b);
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
  const scored = [...players].map(p => ({ ...p, score: sp.score(p) })).sort((a, b) => b.score - a.score);
  const selected = scored.slice(0, sp.teamSize);
  const pts = players.filter(p => (p[sp.p1] || 0) > 0 && (p[sp.p2] || 0) > 0);
  let rVal = 'N/A', eq = 'N/A', r2Val = 0;
  if (pts.length >= 3) {
    const xs = pts.map(p => p[sp.p1]), ys = pts.map(p => p[sp.p2]), nn = pts.length;
    const mxv = xs.reduce((a, b) => a + b, 0) / nn, myv = ys.reduce((a, b) => a + b, 0) / nn;
    const num = xs.reduce((s, x, i) => s + (x - mxv) * (ys[i] - myv), 0);
    const denX = xs.reduce((s, x) => s + (x - mxv) ** 2, 0);
    const denY = ys.reduce((s, y) => s + (y - myv) ** 2, 0);
    const r = num / Math.sqrt(denX * denY);
    const b1 = num / denX, b0 = myv - b1 * mxv;
    rVal = r.toFixed(3); r2Val = r * r;
    eq = `${sp.l2} = ${b0.toFixed(2)} + ${b1.toFixed(3)} x ${sp.l1}`;
  }
  const sname = currentSport.charAt(0).toUpperCase() + currentSport.slice(1);
  el.innerHTML = `
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px">
    <div>
      <div style="font-family:var(--display);font-size:18px;font-weight:700">StaTrack Performance Report</div>
      <div style="font-size:12px;color:var(--muted);font-family:var(--mono);margin-top:3px">${sname} &middot; ${players.length} players &middot; ${new Date().toLocaleDateString()}</div>
    </div>
    <button class="export-btn" onclick="exportReport()">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
      Export report
    </button>
  </div>
  <div class="report-card"><h3>1. Introduction</h3><p>This report presents a statistical performance analysis of ${players.length} ${sname} players using StaTrack. The objective is to identify performance trends, quantify player contributions using objective metrics, establish predictive relationships through regression analysis, and determine the optimal ${sp.teamSize}-player squad using Integer Linear Programming. Three core methods are applied: descriptive statistics, linear regression, and LP optimization.</p></div>
  <div class="report-card"><h3>2. Descriptive statistics &mdash; ${sp.l1}</h3><p>Analysis of ${n} players with valid ${sp.l1} data yielded a mean of ${mean.toFixed(2)} and standard deviation of ${sd.toFixed(2)}, indicating ${sd / mean > 0.3 ? 'high' : 'moderate'} variability. The median of ${median.toFixed(1)} suggests the distribution is ${Math.abs(mean - median) < sd * 0.3 ? 'approximately symmetric' : 'slightly skewed'}. The range extends from ${Math.min(...vals).toFixed(1)} to ${Math.max(...vals).toFixed(1)}. Under the Normal model X ~ N(${mean.toFixed(1)}, ${sd.toFixed(1)}&sup2;), approximately 16% of players are in the elite tier above &mu;+&sigma; = ${(mean + sd).toFixed(1)}.</p></div>
  <div class="report-card"><h3>3. Correlation &amp; regression</h3><p>Pearson correlation between ${sp.l1} and ${sp.l2} yielded r = ${rVal}, indicating a ${Math.abs(parseFloat(rVal) || 0) > 0.7 ? 'strong' : Math.abs(parseFloat(rVal) || 0) > 0.4 ? 'moderate' : 'weak'} ${parseFloat(rVal) > 0 ? 'positive' : 'negative'} relationship. R&sup2; = ${r2Val.toFixed(3)} means ${Math.round(r2Val * 100)}% of variance in ${sp.l2} is explained by ${sp.l1}. Regression equation: ${eq}.</p></div>
  <div class="report-card"><h3>4. Linear programming &mdash; optimal team</h3><p>An Integer LP was formulated: Maximize Z = &Sigma;(score&#7522; &times; x&#7522;) subject to &Sigma;x&#7522; = ${sp.teamSize}, x&#7522; &isin; {0,1}. Score formula: ${sp.scoreDesc}. Optimal solution: ${selected.map(p => p.name).join(', ')}. Total Z = ${selected.reduce((s, p) => s + p.score, 0).toFixed(1)}.</p></div>
  <div class="report-card"><h3>5. Conclusions</h3><p>${scored[0].name} leads with a composite score of ${scored[0].score.toFixed(1)}. The ${Math.abs(parseFloat(rVal) || 0) > 0.5 ? 'significant' : 'weak'} correlation (r = ${rVal}) between ${sp.l1} and ${sp.l2} suggests coaches should ${Math.abs(parseFloat(rVal) || 0) > 0.5 ? 'prioritize ' + sp.l1 + ' development as it drives ' + sp.l2 : 'treat these metrics as independent training areas'}. Re-running this analysis weekly provides an evidence-based performance trajectory for the season.</p></div>`;
}

function exportReport() {
  const sp = SPORTS[currentSport];
  const sname = currentSport.charAt(0).toUpperCase() + currentSport.slice(1);
  const scored = [...players].map(p => ({ ...p, score: sp.score(p) })).sort((a, b) => b.score - a.score);
  const lines = [
    'STATRACK PERFORMANCE REPORT', '='.repeat(50),
    `Sport: ${sname}`, `Players: ${players.length}`, `Date: ${new Date().toLocaleString()}`,
    '', 'PLAYER RANKINGS:',
    ...scored.map((p, i) => `${i + 1}. ${p.name} (${p.role}) — Score: ${p.score.toFixed(1)}`),
    '', 'Generated by StaTrack — Math-powered player intelligence',
    'https://github.com/YOUR_USERNAME/statrack'
  ];
  const a = document.createElement('a');
  a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\n'));
  a.download = `StaTrack_${sname}_Report.txt`;
  a.click();
  showToast('Report exported!');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

/* ── INIT ── */
initAuth();
renderInputFields();
