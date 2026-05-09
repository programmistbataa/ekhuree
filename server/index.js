require('dotenv').config();

const cors = require('cors');
const crypto = require('crypto');
const express = require('express');
const { ObjectId } = require('mongodb');
const { getDb, closeDb } = require('./db');

const app = express();
const port = process.env.PORT || 4000;
const host = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json({ limit: '15mb' }));

function toObjectId(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return new ObjectId(id);
}

function serializeDoc(doc) {
  if (!doc) {
    return doc;
  }

  return { ...doc, _id: doc._id.toString() };
}

function publicUser(user) {
  const safeUser = serializeDoc(user);
  delete safeUser.passwordHash;
  delete safeUser.passwordSalt;
  return safeUser;
}

function normalizeIdentifier(value) {
  return String(value || '').trim().toLowerCase();
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return { salt, hash };
}

function verifyPassword(password, user) {
  const { hash } = hashPassword(password, user.passwordSalt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(user.passwordHash, 'hex'));
}

function getDataUriSize(value) {
  const base64 = String(value || '').split(',')[1] || '';
  return Math.ceil((base64.length * 3) / 4);
}

function sanitizeRequestImages(images) {
  if (!Array.isArray(images)) {
    return [];
  }

  const cleanImages = images
    .filter((image) => typeof image === 'string' && image.startsWith('data:image/'))
    .slice(0, 3);
  const totalBytes = cleanImages.reduce((sum, image) => sum + getDataUriSize(image), 0);

  if (totalBytes > 8 * 1024 * 1024) {
    const error = new Error('images are too large');
    error.status = 413;
    throw error;
  }

  return cleanImages;
}

async function ensureIndexes() {
  const db = await getDb();
  await db.collection('users').createIndex({ email: 1 }, { unique: true, sparse: true });
  await db.collection('users').createIndex({ phone: 1 }, { unique: true, sparse: true });
  await db.collection('requests').createIndex({ createdAt: -1 });
  await db.collection('requests').createIndex({ createdBy: 1, createdAt: -1 });
}

app.get('/health', async (_req, res) => {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    res.json({ ok: true, database: db.databaseName });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { userType, fullName, gender, phone, email, district, khoroo, password } = req.body;
    const cleanPhone = String(phone || '').trim();
    const cleanEmail = normalizeIdentifier(email);

    if (!fullName || !password || (!cleanPhone && !cleanEmail)) {
      return res.status(400).json({ error: 'name, password, and phone or email are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'password must be at least 6 characters' });
    }

    const db = await getDb();
    const existing = await db.collection('users').findOne({
      $or: [
        ...(cleanEmail ? [{ email: cleanEmail }] : []),
        ...(cleanPhone ? [{ phone: cleanPhone }] : []),
      ],
    });

    if (existing) {
      return res.status(409).json({ error: 'user already exists' });
    }

    const { salt, hash } = hashPassword(password);
    const now = new Date();
    const user = {
      userType: userType || 'resident',
      fullName,
      gender: gender || 'other',
      phone: cleanPhone,
      email: cleanEmail,
      district: district || '',
      khoroo: khoroo || '',
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection('users').insertOne(user);
    res.status(201).json({ user: publicUser({ ...user, _id: result.insertedId }) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, password, userType } = req.body;
    const cleanIdentifier = normalizeIdentifier(identifier);

    if (!cleanIdentifier || !password) {
      return res.status(400).json({ error: 'identifier and password are required' });
    }

    const db = await getDb();
    const user = await db.collection('users').findOne({
      $or: [
        { email: cleanIdentifier },
        { phone: String(identifier || '').trim() },
      ],
    });

    if (!user || !verifyPassword(password, user)) {
      return res.status(401).json({ error: 'invalid login information' });
    }

    if (userType && user.userType !== userType) {
      return res.status(403).json({ error: 'wrong user type selected' });
    }

    res.json({
      user: publicUser(user),
      token: crypto.randomBytes(24).toString('hex'),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/users/:id', async (req, res) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'invalid user id' });
    }

    const allowed = ['fullName', 'gender', 'phone', 'email', 'district', 'khoroo'];
    const updates = Object.fromEntries(
      allowed
        .filter((key) => Object.prototype.hasOwnProperty.call(req.body, key))
        .map((key) => [key, key === 'email' ? normalizeIdentifier(req.body[key]) : req.body[key]])
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'no valid fields to update' });
    }

    updates.updatedAt = new Date();

    const db = await getDb();
    const result = await db.collection('users').findOneAndUpdate(
      { _id: id },
      { $set: updates },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'user not found' });
    }

    res.json({ user: publicUser(result) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'phone or email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/users/:id/password', async (req, res) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'invalid user id' });
    }

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'new password must be at least 6 characters' });
    }

    const db = await getDb();
    const user = await db.collection('users').findOne({ _id: id });

    if (!user || !verifyPassword(currentPassword, user)) {
      return res.status(401).json({ error: 'current password is incorrect' });
    }

    const { salt, hash } = hashPassword(newPassword);
    await db.collection('users').updateOne(
      { _id: id },
      { $set: { passwordSalt: salt, passwordHash: hash, updatedAt: new Date() } }
    );

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/requests', async (req, res) => {
  try {
    const filter = {};
    if (req.query.createdBy) {
      filter.createdBy = String(req.query.createdBy);
    }
    if (req.query.district) {
      filter.district = String(req.query.district);
    }
    if (req.query.khoroo) {
      filter.khoroo = String(req.query.khoroo);
    }

    const db = await getDb();
    const requests = await db
      .collection('requests')
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    res.json(requests.map(serializeDoc));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/requests', async (req, res) => {
  try {
    const { title, desc, category, district, khoroo, address, urgent, anonymous, createdBy, requesterName, images } = req.body;

    if (!title || !category) {
      return res.status(400).json({ error: 'title and category are required' });
    }

    if (!createdBy) {
      return res.status(400).json({ error: 'createdBy is required' });
    }

    const requestImages = sanitizeRequestImages(images);
    const now = new Date();
    const request = {
      title,
      desc: desc || '',
      category,
      district: district || '',
      khoroo: khoroo || '',
      address: address || '',
      urgent: Boolean(urgent),
      anonymous: Boolean(anonymous),
      status: 'sent',
      createdBy: createdBy || null,
      requesterName: requesterName || '',
      workerReply: '',
      images: requestImages,
      createdAt: now,
      updatedAt: now,
    };

    const db = await getDb();
    const result = await db.collection('requests').insertOne(request);

    res.status(201).json(serializeDoc({ ...request, _id: result.insertedId }));
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
});

app.patch('/api/requests/:id', async (req, res) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'invalid request id' });
    }

    const allowed = [
      'title',
      'desc',
      'category',
      'district',
      'khoroo',
      'address',
      'urgent',
      'anonymous',
      'status',
      'workerReply',
      'images',
    ];
    const updates = Object.fromEntries(
      allowed
        .filter((key) => Object.prototype.hasOwnProperty.call(req.body, key))
        .map((key) => [key, req.body[key]])
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'no valid fields to update' });
    }

    updates.updatedAt = new Date();

    const db = await getDb();
    const result = await db.collection('requests').findOneAndUpdate(
      { _id: id },
      { $set: updates },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'request not found' });
    }

    res.json(serializeDoc(result));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/requests/:id', async (req, res) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'invalid request id' });
    }

    const db = await getDb();
    const result = await db.collection('requests').deleteOne({ _id: id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'request not found' });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use((error, _req, res, next) => {
  if (!error) {
    next();
    return;
  }

  if (error.type === 'entity.too.large') {
    res.status(413).json({ error: 'request payload is too large' });
    return;
  }

  res.status(error.status || 500).json({ error: error.message || 'server error' });
});

ensureIndexes().catch((error) => {
  console.error(`MongoDB index setup failed: ${error.message}`);
});

const server = app.listen(port, host, () => {
  console.log(`Backend server running on http://${host}:${port}`);
});

async function shutdown() {
  server.close(async () => {
    await closeDb().catch(() => {});
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
