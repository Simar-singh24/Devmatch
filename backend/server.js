const express = require('express');
const cors = require('cors');
const axios = require('axios');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const morgan = require('morgan');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'hackfinder_super_secret_key_2024';

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

const dbPath = path.join(__dirname, 'hackfinder.db');
const db = new Database(dbPath);

// Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    github_username TEXT,
    avatar_url TEXT,
    bio TEXT,
    skills TEXT DEFAULT '[]',
    synergy_score INTEGER DEFAULT 50,
    team_id INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    hackathon_id INTEGER,
    leader_id INTEGER NOT NULL,
    synergy_score REAL DEFAULT 50,
    skills_needed TEXT DEFAULT '[]',
    max_members INTEGER DEFAULT 5,
    is_open INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS hackathons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    organizer TEXT,
    deadline TEXT,
    start_date TEXT,
    end_date TEXT,
    prize TEXT,
    themes TEXT DEFAULT '[]',
    skills_required TEXT DEFAULT '[]',
    location TEXT DEFAULT 'Online',
    participants INTEGER DEFAULT 0,
    image_url TEXT,
    url TEXT,
    is_featured INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    role TEXT DEFAULT 'member',
    joined_at TEXT DEFAULT (datetime('now')),
    UNIQUE(team_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS github_analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    github_username TEXT NOT NULL,
    repos_count INTEGER DEFAULT 0,
    top_languages TEXT DEFAULT '[]',
    skill_scores TEXT DEFAULT '{}',
    frameworks TEXT DEFAULT '[]',
    total_stars INTEGER DEFAULT 0,
    total_commits INTEGER DEFAULT 0,
    contribution_score INTEGER DEFAULT 0,
    analysis_data TEXT DEFAULT '{}',
    analyzed_at TEXT DEFAULT (datetime('now'))
  );
`);

// ── SEED HACKATHONS ──────────────────────────────────────
if (db.prepare('SELECT COUNT(*) as c FROM hackathons').get().c === 0) {
  const ih = db.prepare(`INSERT INTO hackathons (title,description,organizer,deadline,start_date,end_date,prize,themes,skills_required,location,participants,image_url,url,is_featured) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  [
    ['HackAI 2025','Build next-gen AI apps with LLMs and multimodal AI','Google DevRel','2025-08-31','2025-08-28','2025-08-30','$50,000','["AI","Machine Learning","NLP"]','["Python","TensorFlow","PyTorch","React"]','Online',1250,null,'https://devpost.com',1],
    ['Web3 Buildathon','Decentralize the future with blockchain and DeFi','Ethereum Foundation','2025-07-20','2025-07-18','2025-07-20','$30,000','["Web3","Blockchain","DeFi"]','["Solidity","React","Rust","Go"]','San Francisco, CA',890,null,'https://devpost.com',1],
    ['HealthTech Sprint','Innovate healthcare with AI, IoT and data science','WHO & Microsoft','2025-09-15','2025-09-13','2025-09-15','$25,000','["HealthTech","IoT","Data Science"]','["Python","TensorFlow","React Native","Swift"]','Hybrid',650,null,'https://devpost.com',0],
    ['GreenCode Challenge','Build sustainable tech for climate change','UN Environment','2025-10-30','2025-10-28','2025-10-30','$20,000','["CleanTech","Sustainability","IoT"]','["Python","JavaScript","Arduino","Go"]','Online',420,null,'https://devpost.com',0],
    ['FinTech Frontier','Revolutionize financial services with open banking','JPMorgan Chase','2025-08-10','2025-08-08','2025-08-10','$40,000','["FinTech","Blockchain","AI"]','["Java","Python","React","Solidity"]','New York, NY',780,null,'https://devpost.com',1],
    ['EdTech Innovate','Transform education with AR/VR and adaptive AI','MIT Media Lab','2025-11-20','2025-11-18','2025-11-20','$15,000','["EdTech","AR/VR","AI"]','["React","Python","Unity","Swift"]','Online',390,null,'https://devpost.com',0],
    ['CyberGuard Hackathon','Defend against next-gen cybersecurity threats','CISA & NSA','2025-09-05','2025-09-03','2025-09-05','$35,000','["Cybersecurity","AI","Networking"]','["Python","C++","Rust","Go"]','Washington, DC',560,null,'https://devpost.com',0],
    ['GameJam 2025','Create immersive gaming experiences with generative AI','Epic Games','2025-12-15','2025-12-13','2025-12-15','$60,000','["Gaming","AR/VR","AI"]','["Unity","Unreal Engine","C#","C++"]','Online',2100,null,'https://devpost.com',1],
  ].forEach(h => ih.run(...h));
  console.log('✅ Seeded 8 hackathons');
}

// ── SEED DEMO USERS ──────────────────────────────────────
const pwhash = bcrypt.hashSync('demo1234', 8);
const iu = db.prepare('INSERT OR IGNORE INTO users (username,email,password_hash,github_username,avatar_url,bio,skills,synergy_score) VALUES (?,?,?,?,?,?,?,?)');
[
  ['alexdev','alex@demo.com',pwhash,'alexdev','https://i.pravatar.cc/150?img=1','Full-stack engineer passionate about React and Node.js.','["JavaScript","TypeScript","React","Node.js","CSS"]',78],
  ['mlwizard','ml@demo.com',pwhash,'mlwizard','https://i.pravatar.cc/150?img=2','ML engineer specializing in NLP and computer vision.','["Python","TensorFlow","PyTorch","Rust","Go"]',92],
  ['web3builder','web3@demo.com',pwhash,'web3builder','https://i.pravatar.cc/150?img=3','Web3 developer building DeFi protocols on Ethereum.','["Solidity","JavaScript","React","Go","Rust"]',85],
  ['uimagician','ui@demo.com',pwhash,'uimagician','https://i.pravatar.cc/150?img=4','UI/UX engineer who loves animation and design systems.','["CSS","JavaScript","React","TypeScript","Figma"]',70],
  ['rustlover','rust@demo.com',pwhash,'rustlover','https://i.pravatar.cc/150?img=5','Systems programmer specializing in Rust and C++.','["Rust","C++","Go","Python","Linux"]',88],
  ['mobileguru','mobile@demo.com',pwhash,'mobileguru','https://i.pravatar.cc/150?img=6','React Native & Flutter developer. 10+ production apps.','["React Native","Flutter","Swift","Kotlin","TypeScript"]',75],
  ['datadriven','data@demo.com',pwhash,'datadriven','https://i.pravatar.cc/150?img=7','Data scientist specializing in predictive modeling.','["Python","R","SQL","TensorFlow","Spark"]',82],
  ['devopsking','devops@demo.com',pwhash,'devopsking','https://i.pravatar.cc/150?img=8','DevOps expert — Kubernetes, Docker, Terraform.','["Python","Go","Docker","Kubernetes","Terraform"]',79],
].forEach(u => iu.run(...u));

// ── SEED DEMO TEAMS ──────────────────────────────────────
if (db.prepare('SELECT COUNT(*) as c FROM teams').get().c === 0) {
  const names = ['alexdev','mlwizard','web3builder','uimagician','rustlover','mobileguru','datadriven','devopsking'];
  const uids = names.map(n => { const r = db.prepare('SELECT id FROM users WHERE username=?').get(n); return r?.id; }).filter(Boolean);
  if (uids.length >= 4) {
    const it = db.prepare('INSERT INTO teams (name,description,hackathon_id,leader_id,synergy_score,skills_needed,max_members,is_open) VALUES (?,?,?,?,?,?,?,?)');
    const im = db.prepare('INSERT OR IGNORE INTO team_members (team_id,user_id,role) VALUES (?,?,?)');
    const st = db.prepare('UPDATE users SET team_id=? WHERE id=?');

    const t1 = it.run('AlphaBuilders','AI productivity tool for developers — HackAI 2025',1,uids[0],78,'["Go","Python","Docker"]',5,1);
    [[uids[0],'leader'],[uids[1],'member'],[uids[3],'member']].forEach(([id,role])=>{im.run(t1.lastInsertRowid,id,role);st.run(t1.lastInsertRowid,id);});

    const t2 = it.run('ChainForge','DeFi cross-chain asset bridge — Web3 Buildathon',2,uids[2],85,'["React","TypeScript","Testing"]',4,1);
    [[uids[2],'leader'],[uids[4],'member']].forEach(([id,role])=>{im.run(t2.lastInsertRowid,id,role);st.run(t2.lastInsertRowid,id);});

    const t3 = it.run('HealthPulse','Real-time patient monitoring with AI anomaly detection',3,uids[6],92,'["React Native","Swift"]',5,0);
    [[uids[6],'leader'],[uids[5],'member'],[uids[7],'member']].forEach(([id,role])=>{im.run(t3.lastInsertRowid,id,role);st.run(t3.lastInsertRowid,id);});

    const t4 = it.run('GreenGrid','Smart IoT energy optimization for sustainability',4,uids[7],65,'["Python","React","IoT","Arduino"]',5,1);
    [[uids[7],'leader']].forEach(([id,role])=>{im.run(t4.lastInsertRowid,id,role);st.run(t4.lastInsertRowid,id);});

    console.log('✅ Seeded 4 demo teams');
  }
}
console.log(`📊 DB ready: ${db.prepare('SELECT COUNT(*) as c FROM users').get().c} users | ${db.prepare('SELECT COUNT(*) as c FROM teams').get().c} teams | ${db.prepare('SELECT COUNT(*) as c FROM hackathons').get().c} hackathons`);

// ── AUTH MIDDLEWARE ───────────────────────────────────────
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
};

// ── AUTH ROUTES ───────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, github_username } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'All fields required' });
    const hash = await bcrypt.hash(password, 10);
    const result = db.prepare('INSERT INTO users (username,email,password_hash,github_username) VALUES (?,?,?,?)').run(username, email, hash, github_username || null);
    const token = jwt.sign({ id: result.lastInsertRowid, username }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: result.lastInsertRowid, username, email, github_username } });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: 'Username or email already exists' });
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    const { password_hash, ...safe } = user;
    res.json({ token, user: safe });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = db.prepare('SELECT id,username,email,github_username,avatar_url,bio,skills,synergy_score,team_id,created_at FROM users WHERE id=?').get(req.user.id);
  res.json(user);
});

// ── GITHUB ANALYSIS ───────────────────────────────────────
app.post('/api/github/analyze', auth, async (req, res) => {
  try {
    const { github_username } = req.body;
    if (!github_username) return res.status(400).json({ error: 'GitHub username required' });
    const headers = { 'User-Agent': 'HackFinder-App', 'Accept': 'application/vnd.github.v3+json' };
    const [userRes, reposRes] = await Promise.all([
      axios.get(`https://api.github.com/users/${github_username}`, { headers }),
      axios.get(`https://api.github.com/users/${github_username}/repos?per_page=100&sort=updated`, { headers }),
    ]);
    const ghUser = userRes.data;
    const repos = reposRes.data;
    const langCounts = {};
    const frameworks = new Set();
    let totalStars = 0;
    repos.forEach(repo => {
      if (repo.language) langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
      totalStars += repo.stargazers_count || 0;
      const text = `${repo.name} ${repo.description || ''}`.toLowerCase();
      if (text.includes('react')) frameworks.add('React');
      if (text.includes('vue')) frameworks.add('Vue');
      if (text.includes('angular')) frameworks.add('Angular');
      if (text.includes('next')) frameworks.add('Next.js');
      if (text.includes('django')) frameworks.add('Django');
      if (text.includes('flask')) frameworks.add('Flask');
      if (text.includes('express')) frameworks.add('Express');
      if (text.includes('tensorflow') || text.includes('keras')) frameworks.add('TensorFlow');
      if (text.includes('pytorch')) frameworks.add('PyTorch');
      if (text.includes('docker')) frameworks.add('Docker');
      if (text.includes('kubernetes') || text.includes('k8s')) frameworks.add('Kubernetes');
      if (text.includes('blockchain') || text.includes('solidity') || text.includes('web3')) frameworks.add('Blockchain/Web3');
    });
    const sorted = Object.entries(langCounts).sort((a,b)=>b[1]-a[1]).slice(0,10);
    const topLanguages = sorted.map(([language,count])=>({language,count}));
    const skillScores = {};
    const total = repos.length || 1;
    sorted.forEach(([lang,count]) => { skillScores[lang] = Math.min(100, Math.round((count/total)*100 + Math.log(totalStars+1)*2)); });
    const contributionScore = Math.min(100, Math.round((repos.length*2)+(totalStars*0.5)+(ghUser.followers*0.3)));
    const analysisData = { name:ghUser.name, bio:ghUser.bio, location:ghUser.location, public_repos:ghUser.public_repos, followers:ghUser.followers, following:ghUser.following, avatar_url:ghUser.avatar_url };
    const allSkills = [...topLanguages.map(l=>l.language), ...Array.from(frameworks)];
    const existing = db.prepare('SELECT id FROM github_analyses WHERE user_id=?').get(req.user.id);
    if (existing) {
      db.prepare(`UPDATE github_analyses SET github_username=?,repos_count=?,top_languages=?,skill_scores=?,frameworks=?,total_stars=?,contribution_score=?,analysis_data=?,analyzed_at=datetime('now') WHERE user_id=?`)
        .run(github_username,repos.length,JSON.stringify(topLanguages),JSON.stringify(skillScores),JSON.stringify([...frameworks]),totalStars,contributionScore,JSON.stringify(analysisData),req.user.id);
    } else {
      db.prepare('INSERT INTO github_analyses (user_id,github_username,repos_count,top_languages,skill_scores,frameworks,total_stars,contribution_score,analysis_data) VALUES (?,?,?,?,?,?,?,?,?)')
        .run(req.user.id,github_username,repos.length,JSON.stringify(topLanguages),JSON.stringify(skillScores),JSON.stringify([...frameworks]),totalStars,contributionScore,JSON.stringify(analysisData));
    }
    db.prepare('UPDATE users SET github_username=?,avatar_url=?,bio=?,skills=?,synergy_score=? WHERE id=?')
      .run(github_username,ghUser.avatar_url,ghUser.bio,JSON.stringify(allSkills),Math.min(100,contributionScore+20),req.user.id);
    res.json({ github_username, repos_count:repos.length, top_languages:topLanguages, skill_scores:skillScores, frameworks:[...frameworks], total_stars:totalStars, contribution_score:contributionScore, analysis_data:analysisData });
  } catch (e) {
    if (e.response?.status===404) return res.status(404).json({ error:'GitHub user not found' });
    if (e.response?.status===403) return res.status(429).json({ error:'GitHub API rate limit exceeded. Try again later.' });
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/github/analysis/:userId', async (req, res) => {
  const a = db.prepare('SELECT * FROM github_analyses WHERE user_id=?').get(req.params.userId);
  if (!a) return res.status(404).json({ error:'No analysis found' });
  res.json({ ...a, top_languages:JSON.parse(a.top_languages), skill_scores:JSON.parse(a.skill_scores), frameworks:JSON.parse(a.frameworks), analysis_data:JSON.parse(a.analysis_data) });
});

// ── USERS ────────────────────────────────────────────────
app.get('/api/users', (req, res) => {
  const { skills, search } = req.query;
  let q = 'SELECT id,username,avatar_url,bio,skills,synergy_score,github_username,team_id FROM users';
  const params = [];
  if (search) { q += ' WHERE (username LIKE ? OR bio LIKE ?)'; params.push(`%${search}%`,`%${search}%`); }
  let users = db.prepare(q).all(...params).map(u=>({...u, skills:JSON.parse(u.skills||'[]')}));
  if (skills) { const sl = skills.split(',').map(s=>s.toLowerCase()); users = users.filter(u=>u.skills.some(s=>sl.includes(s.toLowerCase()))); }
  res.json(users);
});

app.get('/api/users/:id', (req, res) => {
  const u = db.prepare('SELECT id,username,email,avatar_url,bio,skills,synergy_score,github_username,team_id,created_at FROM users WHERE id=?').get(req.params.id);
  if (!u) return res.status(404).json({ error:'User not found' });
  res.json({ ...u, skills:JSON.parse(u.skills||'[]') });
});

app.put('/api/users/profile', auth, (req, res) => {
  const { bio, skills } = req.body;
  db.prepare('UPDATE users SET bio=?,skills=? WHERE id=?').run(bio,JSON.stringify(skills),req.user.id);
  res.json({ success:true });
});

// ── HACKATHONS ────────────────────────────────────────────
app.get('/api/hackathons', (req, res) => {
  const { skills, search, featured } = req.query;
  let list = db.prepare('SELECT * FROM hackathons ORDER BY is_featured DESC, created_at DESC').all()
    .map(h=>({...h, themes:JSON.parse(h.themes||'[]'), skills_required:JSON.parse(h.skills_required||'[]')}));
  if (featured==='true') list = list.filter(h=>h.is_featured);
  if (search) list = list.filter(h=>h.title.toLowerCase().includes(search.toLowerCase())||h.description.toLowerCase().includes(search.toLowerCase()));
  if (skills) { const sl = skills.split(',').map(s=>s.toLowerCase()); list = list.filter(h=>h.skills_required.some(s=>sl.includes(s.toLowerCase()))); }
  res.json(list);
});

app.get('/api/hackathons/:id', (req, res) => {
  const h = db.prepare('SELECT * FROM hackathons WHERE id=?').get(req.params.id);
  if (!h) return res.status(404).json({ error:'Hackathon not found' });
  res.json({ ...h, themes:JSON.parse(h.themes), skills_required:JSON.parse(h.skills_required) });
});

app.get('/api/hackathons/recommend/:userId', (req, res) => {
  const user = db.prepare('SELECT skills FROM users WHERE id=?').get(req.params.userId);
  if (!user) return res.status(404).json({ error:'User not found' });
  const userSkills = JSON.parse(user.skills||'[]').map(s=>s.toLowerCase());
  const list = db.prepare('SELECT * FROM hackathons').all()
    .map(h=>({...h, themes:JSON.parse(h.themes||'[]'), skills_required:JSON.parse(h.skills_required||'[]')}))
    .map(h=>{ const m = h.skills_required.filter(s=>userSkills.includes(s.toLowerCase())).length; return {...h, match_score:Math.round(m/Math.max(h.skills_required.length,1)*100)}; })
    .sort((a,b)=>b.match_score-a.match_score);
  res.json(list);
});

// ── TEAMS ──────────────────────────────────────────────────
app.get('/api/teams', (req, res) => {
  const teams = db.prepare(`
    SELECT t.*, u.username as leader_name, u.avatar_url as leader_avatar, COUNT(tm.user_id) as member_count
    FROM teams t
    LEFT JOIN users u ON t.leader_id=u.id
    LEFT JOIN team_members tm ON t.id=tm.team_id
    GROUP BY t.id ORDER BY t.synergy_score DESC
  `).all();
  res.json(teams.map(t=>({...t, skills_needed:JSON.parse(t.skills_needed||'[]')})));
});

app.post('/api/teams', auth, (req, res) => {
  const { name, description, hackathon_id, skills_needed, max_members } = req.body;
  try {
    const r = db.prepare('INSERT INTO teams (name,description,hackathon_id,leader_id,skills_needed,max_members) VALUES (?,?,?,?,?,?)').run(name,description,hackathon_id,req.user.id,JSON.stringify(skills_needed||[]),max_members||5);
    db.prepare('INSERT INTO team_members (team_id,user_id,role) VALUES (?,?,?)').run(r.lastInsertRowid,req.user.id,'leader');
    db.prepare('UPDATE users SET team_id=? WHERE id=?').run(r.lastInsertRowid,req.user.id);
    res.json({ id:r.lastInsertRowid, name, message:'Team created!' });
  } catch (e) { res.status(500).json({ error:e.message }); }
});

app.post('/api/teams/:id/join', auth, (req, res) => {
  const teamId = parseInt(req.params.id);
  const team = db.prepare('SELECT * FROM teams WHERE id=?').get(teamId);
  if (!team) return res.status(404).json({ error:'Team not found' });
  const mc = db.prepare('SELECT COUNT(*) as c FROM team_members WHERE team_id=?').get(teamId);
  if (mc.c >= team.max_members) return res.status(400).json({ error:'Team is full' });
  if (!team.is_open) return res.status(400).json({ error:'Team is closed' });
  try {
    db.prepare('INSERT INTO team_members (team_id,user_id,role) VALUES (?,?,?)').run(teamId,req.user.id,'member');
    db.prepare('UPDATE users SET team_id=? WHERE id=?').run(teamId,req.user.id);
    const members = db.prepare('SELECT skills FROM users WHERE id IN (SELECT user_id FROM team_members WHERE team_id=?)').all(teamId);
    const allSkills = new Set();
    members.forEach(m=>JSON.parse(m.skills||'[]').forEach(s=>allSkills.add(s)));
    const synergy = Math.min(100, Math.round((Math.min(100,allSkills.size*8)*0.6)+(members.length*8)));
    db.prepare('UPDATE teams SET synergy_score=? WHERE id=?').run(synergy,teamId);
    res.json({ success:true, synergy_score:synergy });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error:'Already in this team' });
    res.status(500).json({ error:e.message });
  }
});

app.post('/api/teams/:id/leave', auth, (req, res) => {
  const teamId = parseInt(req.params.id);
  db.prepare('DELETE FROM team_members WHERE team_id=? AND user_id=?').run(teamId,req.user.id);
  db.prepare('UPDATE users SET team_id=NULL WHERE id=?').run(req.user.id);
  const members = db.prepare('SELECT skills FROM users WHERE id IN (SELECT user_id FROM team_members WHERE team_id=?)').all(teamId);
  if (members.length>0) {
    const allSkills = new Set();
    members.forEach(m=>JSON.parse(m.skills||'[]').forEach(s=>allSkills.add(s)));
    db.prepare('UPDATE teams SET synergy_score=? WHERE id=?').run(Math.min(100,Math.round((allSkills.size*8*0.6)+(members.length*8))),teamId);
  }
  res.json({ success:true });
});

app.get('/api/teams/:id/members', (req, res) => {
  const members = db.prepare(`
    SELECT u.id,u.username,u.avatar_url,u.skills,u.synergy_score,u.github_username,tm.role,tm.joined_at
    FROM team_members tm JOIN users u ON tm.user_id=u.id WHERE tm.team_id=?
  `).all(req.params.id);
  res.json(members.map(m=>({...m, skills:JSON.parse(m.skills||'[]')})));
});

// ── SKILL MATCHING ────────────────────────────────────────
app.post('/api/match/team', auth, (req, res) => {
  const user = db.prepare('SELECT skills FROM users WHERE id=?').get(req.user.id);
  const us = JSON.parse(user?.skills||'[]').map(s=>s.toLowerCase());
  const teams = db.prepare('SELECT t.*,COUNT(tm.user_id) as member_count FROM teams t LEFT JOIN team_members tm ON t.id=tm.team_id WHERE t.is_open=1 GROUP BY t.id').all();
  const scored = teams.map(t=>{
    const needed = JSON.parse(t.skills_needed||'[]').map(s=>s.toLowerCase());
    const matches = us.filter(s=>needed.includes(s)).length;
    return {...t, skills_needed:JSON.parse(t.skills_needed||'[]'), match_score:Math.round(needed.length>0?(matches/needed.length)*100:50)};
  }).sort((a,b)=>b.match_score-a.match_score);
  res.json(scored);
});

// ── STATS ─────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  const users = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  const teams = db.prepare('SELECT COUNT(*) as c FROM teams').get().c;
  const hackathons = db.prepare('SELECT COUNT(*) as c FROM hackathons').get().c;
  res.json({ users, teams, hackathons, matches: Math.round(users * 0.7) });
});

app.use(express.static(path.join(__dirname, '../dist')));
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => console.log(`🚀 HackFinder API → http://localhost:${PORT}`));
