const jsonServer = require('json-server');
const os = require('os');
const server = jsonServer.create();
const router = jsonServer.router(__dirname + '/db.json');
const middlewares = jsonServer.defaults({ logger: false });

server.use(middlewares);
server.use(jsonServer.bodyParser);

// CORS headers
server.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', '*');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Auth: Login
server.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const db = router.db;
  const user = db.get('users').find({ email: email.toLowerCase().trim() }).value();

  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');
  const { password: _pwd, ...safeUser } = user;

  res.json({ user: safeUser, token, message: 'Login successful' });
});

// Auth: Register
server.post('/auth/register', (req, res) => {
  const { email, password, name, phone, role } = req.body;

  if (!email || !password || !name || !phone) {
    return res.status(400).json({ message: 'Name, email, phone and password are required' });
  }

  const db = router.db;
  const existing = db.get('users').find({ email: email.toLowerCase().trim() }).value();

  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const id = `u${Date.now()}`;
  const newUser = {
    id,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone.trim(),
    password,
    role: role || 'user',
    avatar: `https://api.dicebear.com/7.x/avataaars/png?seed=${encodeURIComponent(name)}&backgroundColor=5341C4`,
    location: req.body.location || null,
    credits: 0,
    totalWeight: 0,
    company: req.body.company || null,
    category: req.body.category || [],
    preference: req.body.preference || [],
    threshold: req.body.threshold || null,
    distance: req.body.distance || null,
    rating: role === 'recycler' ? 0 : undefined,
    totalCollected: role === 'recycler' ? 0 : undefined,
    pickupsCompleted: role === 'recycler' ? 0 : undefined,
    createdAt: new Date().toISOString(),
  };

  db.get('users').push(newUser).write();

  const token = Buffer.from(`${id}:${Date.now()}`).toString('base64');
  const { password: _pwd, ...safeUser } = newUser;

  res.status(201).json({ user: safeUser, token, message: 'Registration successful' });
});

// Auth: Update profile
server.patch('/auth/profile/:id', (req, res) => {
  const db = router.db;
  const user = db.get('users').find({ id: req.params.id }).value();

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const { password: _pwd, ...updates } = req.body;
  db.get('users').find({ id: req.params.id }).assign(updates).write();

  const updated = db.get('users').find({ id: req.params.id }).value();
  const { password: _p2, ...safeUser } = updated;

  res.json({ user: safeUser, message: 'Profile updated successfully' });
});

// Make offer on a listing
server.post('/listings/:id/offer', (req, res) => {
  const db = router.db;
  const listing = db.get('listings').find({ id: req.params.id }).value();

  if (!listing) {
    return res.status(404).json({ message: 'Listing not found' });
  }

  const { offer, message, recyclerId } = req.body;
  const entry = {
    id: `n${Date.now()}`,
    offer: Number(offer),
    message: message || '',
    from: 'recycler',
    recyclerId,
    timestamp: new Date().toISOString(),
  };

  db.get('listings')
    .find({ id: req.params.id })
    .assign({
      status: 'counter',
      counterOffer: Number(offer),
      recyclers: [...new Set([...(listing.recyclers || []), recyclerId])],
      negotiationHistory: [...(listing.negotiationHistory || []), entry],
    })
    .write();

  const updated = db.get('listings').find({ id: req.params.id }).value();
  res.json({ listing: updated, message: 'Offer submitted successfully' });
});

// Accept an offer
server.post('/listings/:id/accept', (req, res) => {
  const db = router.db;
  const listing = db.get('listings').find({ id: req.params.id }).value();

  if (!listing) {
    return res.status(404).json({ message: 'Listing not found' });
  }

  const entry = {
    id: `n${Date.now()}`,
    offer: listing.counterOffer,
    message: 'Offer accepted',
    from: 'user',
    timestamp: new Date().toISOString(),
  };

  db.get('listings')
    .find({ id: req.params.id })
    .assign({
      status: 'accepted',
      negotiationHistory: [...(listing.negotiationHistory || []), entry],
    })
    .write();

  const updated = db.get('listings').find({ id: req.params.id }).value();
  res.json({ listing: updated, message: 'Offer accepted successfully' });
});

server.use(router);

const PORT = process.env.PORT || 3001;
const listener = server.listen(PORT, () => {
  console.log(`\n🌱 WMG API Server running at http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const iface of Object.values(nets)) {
    for (const addr of iface || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        console.log(`📱 Mobile API URL: http://${addr.address}:${PORT}`);
        break;
      }
    }
  }
  console.log(`📦 Database: ${__dirname}/db.json\n`);
});

async function isWmgApiRunning(port) {
  try {
    const response = await fetch(`http://localhost:${port}/listings?_limit=1`);
    return response.ok;
  } catch {
    return false;
  }
}

listener.on('error', async (error) => {
  if (error.code !== 'EADDRINUSE') {
    throw error;
  }

  console.warn(`\n⚠️  Port ${PORT} is already in use.`);
  const existingApiDetected = await isWmgApiRunning(PORT);

  if (existingApiDetected) {
    console.log('✅ Existing WMG API server detected. Reusing it for this session.');
    process.exit(0);
  }

  console.error('❌ Another process is using this port and does not look like the WMG API.');
  console.error('   Stop that process or run with a different port (e.g. PORT=3002 npm run server).');
  process.exit(1);
});
