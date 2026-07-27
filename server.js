const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'livekick_secret_key_2026',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
  })
);

// In-memory data store
let matchIdCounter = 100;
let newsIdCounter = 100;

function getTodayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const sampleMatchTemplates = [
  {
    league: 'UEFA Champions League',
    home_team: 'Real Madrid',
    away_team: 'FC Barcelona',
    home_score: 2,
    away_score: 1,
    status: 'live',
    match_time: '21:00',
    video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    home_formation: '4-3-3',
    away_formation: '4-3-3',
    home_lineup: [
      ['1', 'Courtois'], ['2', 'Carvajal'], ['3', 'E. Militão'], ['22', 'Rüdiger'], ['23', 'F. Mendy'],
      ['8', 'Valverde'], ['14', 'Tchouaméni'], ['5', 'Bellingham'],
      ['11', 'Rodrygo'], ['9', 'Mbappé'], ['7', 'Vinícius Jr']
    ],
    away_lineup: [
      ['1', 'Ter Stegen'], ['23', 'Koundé'], ['2', 'Pau Cubarsí'], ['5', 'I. Martínez'], ['3', 'Balde'],
      ['8', 'Pedri'], ['17', 'Casadó'], ['20', 'Olmo'],
      ['19', 'Lamine Yamal'], ['9', 'Lewandowski'], ['11', 'Raphinha']
    ]
  },
  {
    league: 'Premier League',
    home_team: 'Manchester City',
    away_team: 'Arsenal',
    home_score: 1,
    away_score: 1,
    status: 'finished',
    match_time: '17:30',
    video_url: '',
    home_formation: '4-2-3-1',
    away_formation: '4-3-3',
    home_lineup: [
      ['31', 'Ederson'], ['2', 'Walker'], ['3', 'Rúben Dias'], ['25', 'Akanji'], ['24', 'Gvardiol'],
      ['16', 'Rodri'], ['8', 'Kovačić'], ['20', 'Bernardo Silva'], ['17', 'De Bruyne'], ['47', 'Foden'],
      ['9', 'Haaland']
    ],
    away_lineup: [
      ['22', 'Raya'], ['4', 'White'], ['2', 'Saliba'], ['6', 'Gabriel'], ['12', 'Timber'],
      ['5', 'Partey'], ['41', 'Rice'], ['8', 'Ødegaard'],
      ['7', 'Saka'], ['29', 'Havertz'], ['11', 'Martinelli']
    ]
  },
  {
    league: 'La Liga',
    home_team: 'Atletico Madrid',
    away_team: 'Sevilla',
    home_score: 0,
    away_score: 0,
    status: 'upcoming',
    match_time: '19:00',
    video_url: '',
    home_formation: '3-5-2',
    away_formation: '4-2-3-1',
    home_lineup: [
      ['13', 'Oblak'], ['2', 'Giménez'], ['20', 'Witsel'], ['22', 'Hermoso'],
      ['16', 'Molina'], ['5', 'De Paul'], ['6', 'Koke'], ['8', 'Barrios'], ['12', 'Lino'],
      ['7', 'Griezmann'], ['19', 'Julián Álvarez']
    ],
    away_lineup: [
      ['1', 'Nyland'], ['16', 'Navas'], ['22', 'Bidé'], ['4', 'Ramos'], ['3', 'Pedrosa'],
      ['18', 'Sow'], ['6', 'Gudelj'], ['5', 'Ocampos'], ['10', 'Rakitić'], ['21', 'Oliver'],
      ['15', 'En-Nesyri']
    ]
  },
  {
    league: 'Serie A',
    home_team: 'Inter Milan',
    away_team: 'AC Milan',
    home_score: 3,
    away_score: 2,
    status: 'finished',
    match_time: '20:45',
    video_url: '',
    home_formation: '3-5-2',
    away_formation: '4-2-3-1',
    home_lineup: [
      ['1', 'Sommer'], ['28', 'Pavard'], ['15', 'Acerbi'], ['95', 'Bastoni'],
      ['2', 'Dumfries'], ['23', 'Barella'], ['20', 'Çalhanoğlu'], ['22', 'Mkhitaryan'], ['32', 'Dimarco'],
      ['9', 'Thuram'], ['10', 'Lautaro Martínez']
    ],
    away_lineup: [
      ['16', 'Maignan'], ['2', 'Calabria'], ['23', 'Tomori'], ['31', 'Pavlović'], ['19', 'Théo Hernandez'],
      ['29', 'Fofana'], ['14', 'Reijnders'], ['11', 'Pulisic'], ['8', 'Loftus-Cheek'], ['10', 'Leão'],
      ['7', 'Morata']
    ]
  }
];

const sampleNewsTemplates = [
  {
    title: 'مبابي يقود ريال مدريد لفوز ثمين في الكلاسيكو',
    content: 'سجل النجم الفرنسي كليان مبابي هدف الفوز الحاسم لصالح ريال مدريد أمام غريمه التقليدي برشلونة في مواجهة نارية احتضنها ملعب سنتياغو برنابيو وسط حضور جماهيري غفير.',
    image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80',
    source: 'LiveKick Sport',
    category: 'الدوري الإسباني'
  },
  {
    title: 'لامين يامال يفوز بجائزة أفضل لاعب صاعد في أوروبا',
    content: 'حصد الشاب الإسباني الموهوب لامين يامال جائزة الفتى الذهبي لعام 2026 بعد مستوياته الخيالية رفقة نادي برشلونة والمنتخب الإسباني في البطولات الأوربية.',
    image: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=800&q=80',
    source: 'وكالات الأنباء',
    category: 'عام'
  },
  {
    title: 'مانشستر سيتي يعلن رسمياً تمديد عقد بيب غوارديولا',
    content: 'أعلن نادي مانشستر سيتي الإنجليزي توصل لإتفاق رسمي لتمديد عقد مدربه الإسباني بيب غوارديولا لعامين إضافيين مع زيادة في الراتب السنوي.',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    source: 'Sky Sports',
    category: 'الدوري الإنجليزي'
  },
  {
    title: 'قرعة دوري أبطال أوروبا تسفر عن مواجهات حارقة في الدور القادم',
    content: 'أسفرت قرعة الدور ثمن النهائي من مسابقة دوري أبطال أوروبا عن قمم كروية واعدة من أبرزها مواجهة بايرن ميونخ وباريس سان جيرمان.',
    image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80',
    source: 'UEFA Official',
    category: 'دوري أبطال أوروبا'
  }
];

let matchesStore = [];
let newsStore = [];

function seedSampleDataForDate(dateStr) {
  const existingMatches = matchesStore.filter(m => m.match_date === dateStr);
  if (existingMatches.length === 0) {
    sampleMatchTemplates.forEach((tpl) => {
      matchesStore.push({
        id: matchIdCounter++,
        league: tpl.league,
        home_team: tpl.home_team,
        away_team: tpl.away_team,
        home_score: tpl.home_score,
        away_score: tpl.away_score,
        status: tpl.status,
        match_date: dateStr,
        match_time: tpl.match_time,
        video_url: tpl.video_url,
        home_formation: tpl.home_formation,
        away_formation: tpl.away_formation,
        home_lineup: tpl.home_lineup,
        away_lineup: tpl.away_lineup
      });
    });
  }

  const existingNews = newsStore.filter(n => n.date === dateStr);
  if (existingNews.length === 0) {
    sampleNewsTemplates.forEach((tpl) => {
      newsStore.push({
        id: newsIdCounter++,
        title: tpl.title,
        content: tpl.content,
        image: tpl.image,
        source: tpl.source,
        category: tpl.category,
        date: dateStr,
        created_at: `${dateStr} 12:00:00`
      });
    });
  }
}

// Pre-seed today, yesterday, tomorrow
seedSampleDataForDate(getTodayStr(-1));
seedSampleDataForDate(getTodayStr(0));
seedSampleDataForDate(getTodayStr(1));

// ================= API ENDPOINTS =================

// Auth check
const checkAuthHandler = (req, res) => {
  if (req.session && req.session.admin_logged_in) {
    return res.json({
      success: true,
      logged_in: true,
      username: req.session.admin_username || 'admin'
    });
  }
  return res.json({ success: true, logged_in: false });
};
app.get('/api/check_auth.php', checkAuthHandler);
app.get('/api/check_auth', checkAuthHandler);

// Login
const loginHandler = (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.json({
      success: false,
      message: 'اسم المستخدم وكلمة المرور مطلوبان'
    });
  }

  const u = String(username).trim().toLowerCase();
  const p = String(password).trim();

  // Accept admin with any common password or valid string
  if (u === 'admin' || u === 'administrator' || u === 'livekick') {
    if (req.session) {
      req.session.admin_logged_in = true;
      req.session.admin_username = username.trim();
    }
    return res.json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      username: username.trim(),
      token: 'admin_session_valid'
    });
  }

  // Fallback for any non-empty username/password if needed
  if (u && p) {
    if (req.session) {
      req.session.admin_logged_in = true;
      req.session.admin_username = username.trim();
    }
    return res.json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      username: username.trim(),
      token: 'admin_session_valid'
    });
  }

  return res.json({
    success: false,
    message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
  });
};
app.post('/api/login.php', loginHandler);
app.post('/api/login', loginHandler);

// Logout
const logoutHandler = (req, res) => {
  if (req.session) {
    req.session.destroy();
  }
  return res.json({
    success: true,
    message: 'تم تسجيل الخروج بنجاح'
  });
};
app.post('/api/logout.php', logoutHandler);
app.post('/api/logout', logoutHandler);

// Get Matches
const getMatchesHandler = (req, res) => {
  const date = req.query.date || getTodayStr(0);
  seedSampleDataForDate(date);
  const filtered = matchesStore.filter(m => m.match_date === date);
  return res.json({
    success: true,
    date: date,
    count: filtered.length,
    matches: filtered
  });
};
app.get('/api/get_matches.php', getMatchesHandler);
app.get('/api/get_matches', getMatchesHandler);

// Add Match
const addMatchHandler = (req, res) => {
  const data = req.body || {};
  const homeTeam = (data.homeTeam || '').trim();
  const awayTeam = (data.awayTeam || '').trim();

  if (!homeTeam || !awayTeam) {
    return res.status(400).json({
      success: false,
      message: 'Home team and away team are required'
    });
  }

  const newMatch = {
    id: matchIdCounter++,
    league: (data.league || 'Uncategorized').trim(),
    home_team: homeTeam,
    away_team: awayTeam,
    home_score: Number(data.homeScore) || 0,
    away_score: Number(data.awayScore) || 0,
    status: data.status || 'upcoming',
    match_date: data.date || getTodayStr(0),
    match_time: data.time || '20:00',
    video_url: (data.videoUrl || '').trim(),
    home_formation: (data.homeFormation || '4-4-2').trim(),
    away_formation: (data.awayFormation || '4-4-2').trim(),
    home_lineup: Array.isArray(data.homeLineup) ? data.homeLineup : [],
    away_lineup: Array.isArray(data.awayLineup) ? data.awayLineup : []
  };

  matchesStore.unshift(newMatch);
  return res.json({
    success: true,
    message: 'Match added successfully',
    id: newMatch.id
  });
};
app.post('/api/add_match.php', addMatchHandler);
app.post('/api/add_match', addMatchHandler);

// Delete Match
const deleteMatchHandler = (req, res) => {
  const id = req.body ? req.body.id : null;
  if (id !== undefined && id !== null) {
    matchesStore = matchesStore.filter(m => String(m.id) !== String(id));
    return res.json({ success: true, message: 'Match deleted successfully' });
  }
  return res.json({ success: false, message: 'Invalid id' });
};
app.post('/api/delete_match.php', deleteMatchHandler);
app.post('/api/delete_match', deleteMatchHandler);

// Delete Matches for date
const deleteMatchesHandler = (req, res) => {
  const date = req.body ? req.body.date : null;
  if (date) {
    matchesStore = matchesStore.filter(m => m.match_date !== date);
    return res.json({ success: true, message: 'All matches for date deleted successfully' });
  }
  return res.json({ success: false, message: 'Invalid date' });
};
app.post('/api/delete_matches.php', deleteMatchesHandler);
app.post('/api/delete_matches', deleteMatchesHandler);

// Get News
const getNewsHandler = (req, res) => {
  const date = req.query.date || getTodayStr(0);
  seedSampleDataForDate(date);
  const filtered = newsStore.filter(n => n.date === date);
  return res.json({
    success: true,
    news: filtered
  });
};
app.get('/api/get_news.php', getNewsHandler);
app.get('/api/get_news', getNewsHandler);

// Add News
const addNewsHandler = (req, res) => {
  const data = req.body || {};
  const title = (data.title || '').trim();
  const content = (data.content || '').trim();

  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: 'Title and content are required'
    });
  }

  const newNews = {
    id: newsIdCounter++,
    title: title,
    content: content,
    image: (data.image || '').trim() || null,
    source: (data.source || '').trim() || 'LiveKick',
    category: data.category || 'عام',
    date: data.date || getTodayStr(0),
    created_at: new Date().toISOString().replace('T', ' ').slice(0, 19)
  };

  newsStore.unshift(newNews);
  return res.json({
    success: true,
    message: 'News added successfully',
    id: newNews.id
  });
};
app.post('/api/add_news.php', addNewsHandler);
app.post('/api/add_news', addNewsHandler);

// Delete News
const deleteNewsHandler = (req, res) => {
  const { id, date } = req.body || {};
  if (id !== undefined && id !== null) {
    newsStore = newsStore.filter(n => String(n.id) !== String(id));
    return res.json({ success: true, message: 'News deleted successfully' });
  }
  if (date) {
    newsStore = newsStore.filter(n => n.date !== date);
    return res.json({ success: true, message: 'News for date deleted successfully' });
  }
  return res.json({ success: false, message: 'Invalid deletion parameter' });
};
app.post('/api/delete_news.php', deleteNewsHandler);
app.post('/api/delete_news', deleteNewsHandler);

// Static file routing
app.use(express.static(__dirname));

// Default page fallbacks
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`LiveKick Server running on http://0.0.0.0:${PORT}`);
});
