/**
 * =============================================================================
 * Kolar Sringeri SriShankara Mutt — Backend API Engine
 * Powered by PostgreSQL with AWS Private PEM Key & EC2 / RDS Support
 * Region: ap-south-1 (Mumbai)
 * =============================================================================
 */

const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const XLSX = require('xlsx');
const sharp = require('sharp');
require('dotenv').config();

const db = require('./config/db');
const dbService = require('./services/db-service');
const notificationService = require('./services/notification-service');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend Dev and Production
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-token']
}));

// Body Parsers & File Upload
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(fileUpload({
  createParentPath: true,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB incoming cap before server-side image compression
  useTempFiles: false
}));

// Static Assets Directory for uploads and media
let assetsDir = process.env.ASSETS_DIR || path.join(__dirname, 'public/assets');
if (!process.env.ASSETS_DIR && fs.existsSync(path.join(__dirname, '../frontend/public/assets'))) {
  assetsDir = path.join(__dirname, '../frontend/public/assets');
}
try {
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }
} catch (err) {
  console.warn('Assets directory notice:', err.message);
}
app.use('/assets', express.static(assetsDir));

const COMPRESSIBLE_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

// Helper: Save uploaded file and automatically compress raster images with sharp
async function saveAndCompressUploadedFile(file, prefix = '') {
  const ext = path.extname(file.name || '').toLowerCase();
  const baseName = `${prefix}${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  if (COMPRESSIBLE_IMAGE_EXTS.has(ext) && Buffer.isBuffer(file.data) && file.data.length > 0) {
    const filename = `${baseName}${ext}`;
    const targetPath = path.join(assetsDir, filename);
    try {
      let pipeline = sharp(file.data, { failOn: 'none' })
        .rotate()
        .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true });

      if (ext === '.png') {
        pipeline = pipeline.png({ compressionLevel: 9, palette: true, quality: 85 });
      } else if (ext === '.webp') {
        pipeline = pipeline.webp({ quality: 82 });
      } else {
        pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
      }

      const compressedBuffer = await pipeline.toBuffer();
      const outputBuffer = compressedBuffer.length < file.data.length ? compressedBuffer : file.data;
      await fs.promises.writeFile(targetPath, outputBuffer);
      return `/assets/${filename}`;
    } catch (err) {
      console.warn(`Image compression fallback for ${file.name}:`, err.message);
    }
  }

  const filename = `${baseName}${ext}`;
  const targetPath = path.join(assetsDir, filename);
  await file.mv(targetPath);
  return `/assets/${filename}`;
}

// Helper: Handle file uploads to assets directory
async function handleUploadedFiles(req) {
  const uploadedFilenames = [];
  if (req.files) {
    const files = Array.isArray(req.files.images)
      ? req.files.images
      : Object.values(req.files);

    for (const file of files) {
      if (file && file.name) {
        const savedPath = await saveAndCompressUploadedFile(file);
        uploadedFilenames.push(savedPath);
      }
    }
  }
  return uploadedFilenames;
}

// =============================================================================
// HEALTH CHECK ENDPOINT
// =============================================================================
app.get('/api/health', async (req, res) => {
  const dbHealth = await db.testConnection();
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'ksm-temple-backend',
    region: process.env.AWS_REGION || 'ap-south-1',
    awsAccountId: process.env.AWS_ACCOUNT_ID || undefined,
    database: {
      connected: dbHealth.success,
      type: 'PostgreSQL',
      details: dbHealth.info || dbHealth.error
    }
  });
});

// =============================================================================
// AUTHENTICATION, RBAC & AUDIT LOGGING HELPERS
// =============================================================================
const AUTH_SECRET = process.env.AUTH_SECRET || process.env.DB_PASSWORD || 'ksm-sringeri-temple-secret-2026';

function createAuthToken(admin) {
  const payload = {
    id: admin.id,
    username: admin.username,
    role: admin.role,
    exp: Date.now() + 24 * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  if (sig !== expectedSig) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

function extractToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  if (req.headers['x-admin-token']) return String(req.headers['x-admin-token']).trim();
  return null;
}

function isSuperAdmin(admin) {
  if (!admin) return false;
  return admin.username === 'admin' || admin.role === 'super_admin' || admin.role === 'Super Admin';
}

function hasPermission(admin, mod, action) {
  if (!admin || admin.status === 'inactive') return false;
  if (isSuperAdmin(admin)) return true;
  const modPerms = admin.permissions && admin.permissions[mod];
  if (!modPerms || typeof modPerms !== 'object') return false;
  return Boolean(modPerms[action] || modPerms.manage);
}

async function requireAuth(req, res, next) {
  const token = extractToken(req);
  const payload = verifyAuthToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required. Please log in again.' });
  }
  const admin = await dbService.getAdminByUsername(payload.username);
  if (!admin || admin.status === 'inactive') {
    return res.status(403).json({ error: 'Account is inactive or not found.' });
  }
  req.admin = admin;
  next();
}

function requireSuperAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    if (!isSuperAdmin(req.admin)) {
      return res.status(403).json({ error: 'Super Admin privileges required for this action.' });
    }
    next();
  });
}

function requirePermission(mod, action) {
  return (req, res, next) => {
    return requireAuth(req, res, () => {
      if (!hasPermission(req.admin, mod, action)) {
        return res.status(403).json({ error: `Permission denied: requires ${mod}.${action}` });
      }
      next();
    });
  };
}

async function recordAudit(req, action, mod, targetId = '', details = '') {
  try {
    await dbService.createAuditLog({
      actorUsername: req.admin ? req.admin.username : 'system',
      actorRole: req.admin ? req.admin.role : 'system',
      action,
      module: mod,
      targetId,
      details
    });
  } catch (e) {
    console.warn('Audit log write warning:', e.message);
  }
}

const handleLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password required' });
    }

    const admin = await dbService.getAdminByUsername(username);
    if (admin && admin.password === password) {
      if (admin.status === 'inactive') {
        return res.status(403).json({ success: false, error: 'This account has been deactivated by Super Admin.' });
      }
      const token = createAuthToken(admin);
      await dbService.createAuditLog({
        actorUsername: admin.username,
        actorRole: admin.role,
        action: 'LOGIN',
        module: 'auth',
        targetId: String(admin.id),
        details: `Signed in as ${admin.role}`
      });
      res.json({
        success: true,
        message: 'Login successful',
        token,
        admin: {
          id: admin.id,
          username: admin.username,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          permissions: admin.permissions || {},
          status: admin.status || 'active'
        }
      });
    } else {
      res.status(401).json({ success: false, error: 'Invalid credentials. Please verify your username and password.' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Internal server error during authentication' });
  }
};

app.post('/api/admin/login', handleLogin);
app.post('/api/auth/login', handleLogin);

app.get('/api/auth/me', requireAuth, (req, res) => {
  const { id, username, name, email, role, permissions, status } = req.admin;
  res.json({ id, username, name, email, role, permissions: permissions || {}, status });
});

const handleProfile = async (req, res) => {
  try {
    const admins = await dbService.getAdmins();
    const admin = admins[0];
    if (admin) {
      res.json({
        id: admin.id,
        username: admin.username,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions || {}
      });
    } else {
      res.status(404).json({ error: 'Admin profile not found' });
    }
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch admin profile' });
  }
};

app.get('/api/admin/profile', handleProfile);
app.get('/api/auth/profile', handleProfile);

const handleUpdateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const targetId = req.admin ? req.admin.id : null;
    const admins = await dbService.getAdmins();
    const idToUpdate = targetId || (admins[0] && admins[0].id);
    if (idToUpdate) {
      const updated = await dbService.updateAdmin(idToUpdate, { name, email });
      await recordAudit(req, 'UPDATE_PROFILE', 'users', idToUpdate, `Updated profile for ${updated?.username || idToUpdate}`);
      res.json({ success: true, message: 'Profile updated successfully', admin: updated });
    } else {
      res.status(404).json({ error: 'Admin not found' });
    }
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

app.post('/api/admin/update-profile', requireAuth, handleUpdateProfile);
app.post('/api/auth/update-profile', requireAuth, handleUpdateProfile);

const handleChangePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = req.admin || (await dbService.getAdmins())[0];
    if (admin && admin.password === currentPassword) {
      await dbService.updateAdmin(admin.id, { newPassword });
      await recordAudit(req, 'CHANGE_PASSWORD', 'users', admin.id, `Password changed by ${admin.username}`);
      res.json({ success: true, message: 'Password changed successfully' });
    } else {
      res.status(401).json({ error: 'Current password is incorrect' });
    }
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
};

app.post('/api/admin/change-password', requireAuth, handleChangePassword);
app.post('/api/auth/change-password', requireAuth, handleChangePassword);

// Multi-admin Management (Super Admin only)
app.get('/api/admins', requireSuperAdmin, async (req, res) => {
  try {
    const admins = await dbService.getAdmins();
    res.json(admins.map(({ password, ...safe }) => safe));
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch admins' });
  }
});

app.post('/api/admins', requireSuperAdmin, async (req, res) => {
  try {
    const newAdmin = await dbService.createAdmin(req.body);
    await recordAudit(req, 'CREATE_ADMIN', 'users', newAdmin.id, `Created ${newAdmin.role} account "${newAdmin.username}"`);
    const { password, ...safe } = newAdmin;
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create admin' });
  }
});

app.put('/api/admins/:id', requireSuperAdmin, async (req, res) => {
  try {
    const updated = await dbService.updateAdmin(req.params.id, req.body);
    if (updated) {
      await recordAudit(req, 'UPDATE_ADMIN', 'users', updated.id, `Updated role/permissions/status for "${updated.username}" (${updated.role})`);
      const { password, ...safe } = updated;
      res.json(safe);
    } else {
      res.status(404).json({ error: 'Admin not found' });
    }
  } catch (e) {
    res.status(500).json({ error: 'Failed to update admin' });
  }
});

app.delete('/api/admins/:id', requireSuperAdmin, async (req, res) => {
  try {
    const admins = await dbService.getAdmins();
    const target = admins.find(a => String(a.id) === String(req.params.id) || a.username === req.params.id);
    if (target && target.username === 'admin') {
      return res.status(400).json({ error: 'Primary Super Admin account cannot be deleted.' });
    }
    await dbService.deleteAdmin(req.params.id);
    await recordAudit(req, 'DELETE_ADMIN', 'users', req.params.id, `Deleted admin "${target ? target.username : req.params.id}"`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete admin' });
  }
});

// Audit Logs Route (Super Admin only)
app.get('/api/audit-logs', requireSuperAdmin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit || '200', 10);
    const logs = await dbService.getAuditLogs(limit);
    res.json(logs);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// =============================================================================
// SEVAS ROUTES (Dynamic Seva Catalog)
// =============================================================================
app.get('/api/sevas', async (req, res) => {
  try {
    const publicOnly = req.query.all !== 'true';
    const sevas = await dbService.getSevas({ publicOnly });
    res.json(sevas);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch sevas' });
  }
});

app.post('/api/sevas', requirePermission('sevas', 'add'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const sevaData = {
      ...req.body,
      amount: parseFloat(req.body.amount) || 0,
      isAvailable: parseOptionalBoolean(req.body.isAvailable, true),
      isPublished: parseOptionalBoolean(req.body.isPublished, true),
      image: uploadedImages.length > 0 ? uploadedImages[0] : (req.body.image || '')
    };
    const created = await dbService.createSeva(sevaData);
    await recordAudit(req, 'CREATE', 'sevas', created.id, `Added Seva "${created.name}" (₹${created.amount})`);
    res.json(created);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create seva' });
  }
});

app.put('/api/sevas/:id', requirePermission('sevas', 'edit'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const updateData = { ...req.body };
    if (req.body.amount !== undefined) updateData.amount = parseFloat(req.body.amount) || 0;
    if (req.body.isAvailable !== undefined) updateData.isAvailable = parseOptionalBoolean(req.body.isAvailable, true);
    if (req.body.isPublished !== undefined) {
      if (!hasPermission(req.admin, 'sevas', 'publish')) {
        return res.status(403).json({ error: 'Permission denied: requires sevas.publish' });
      }
      updateData.isPublished = parseOptionalBoolean(req.body.isPublished, true);
    }
    if (uploadedImages.length > 0) updateData.image = uploadedImages[0];
    const updated = await dbService.updateSeva(req.params.id, updateData);
    if (updated) {
      await recordAudit(req, 'UPDATE', 'sevas', updated.id, `Updated Seva "${updated.name}" (₹${updated.amount})`);
      res.json(updated);
    } else {
      res.status(404).json({ error: 'Seva not found' });
    }
  } catch (e) {
    res.status(500).json({ error: 'Failed to update seva' });
  }
});

app.delete('/api/sevas/:id', requirePermission('sevas', 'delete'), async (req, res) => {
  try {
    await dbService.deleteSeva(req.params.id);
    await recordAudit(req, 'DELETE', 'sevas', req.params.id, `Deleted Seva ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete seva' });
  }
});

// =============================================================================
// ACTIVITIES ROUTES
// =============================================================================
app.get('/api/activities', async (req, res) => {
  try {
    const activities = await dbService.getActivities();
    res.json(activities);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

app.post('/api/activities', requirePermission('activities', 'add'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const activityData = {
      ...req.body,
      images: uploadedImages.length > 0 ? uploadedImages : (req.body.images || [])
    };
    const created = await dbService.createActivity(activityData);
    await recordAudit(req, 'CREATE', 'activities', created.id, `Created activity "${created.title}"`);
    res.json(created);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create activity' });
  }
});

app.put('/api/activities/:id', requirePermission('activities', 'edit'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const updateData = { ...req.body };
    if (uploadedImages.length > 0) {
      updateData.images = uploadedImages;
    }
    const updated = await dbService.updateActivity(req.params.id, updateData);
    if (updated) {
      await recordAudit(req, 'UPDATE', 'activities', updated.id, `Updated activity "${updated.title}"`);
      res.json(updated);
    }
    else res.status(404).json({ error: 'Activity not found' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update activity' });
  }
});

app.delete('/api/activities/:id', requirePermission('activities', 'delete'), async (req, res) => {
  try {
    await dbService.deleteActivity(req.params.id);
    await recordAudit(req, 'DELETE', 'activities', req.params.id, `Deleted activity ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete activity' });
  }
});

// =============================================================================
// ANNOUNCEMENTS ROUTES
// =============================================================================
function parseOptionalBoolean(val, fallback) {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return Boolean(val);
}

app.get('/api/announcements', async (req, res) => {
  try {
    const announcements = await dbService.getAnnouncements();
    if (req.query.published === 'true') {
      return res.json(announcements.filter(a => a.isPublished !== false));
    }
    res.json(announcements);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

app.post('/api/announcements', requirePermission('announcements', 'add'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const announcementData = {
      ...req.body,
      priority: req.body.priority || 'General',
      isPinned: parseOptionalBoolean(req.body.isPinned, false),
      isPublished: parseOptionalBoolean(req.body.isPublished, true),
      images: uploadedImages.length > 0 ? uploadedImages : (req.body.images || [])
    };
    const created = await dbService.createAnnouncement(announcementData);
    await recordAudit(req, 'CREATE', 'announcements', created.id, `Created announcement "${created.title}"`);
    res.json(created);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create announcement' });
  }
});

app.put('/api/announcements/:id', requirePermission('announcements', 'edit'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const updateData = { ...req.body };
    if (req.body.isPinned !== undefined) {
      updateData.isPinned = parseOptionalBoolean(req.body.isPinned, false);
    }
    if (req.body.isPublished !== undefined) {
      if (!hasPermission(req.admin, 'announcements', 'publish')) {
        return res.status(403).json({ error: 'Permission denied: requires announcements.publish' });
      }
      updateData.isPublished = parseOptionalBoolean(req.body.isPublished, true);
    }
    if (uploadedImages.length > 0) {
      updateData.images = uploadedImages;
    }
    const updated = await dbService.updateAnnouncement(req.params.id, updateData);
    if (updated) {
      await recordAudit(req, 'UPDATE', 'announcements', updated.id, `Updated announcement "${updated.title}"`);
      res.json(updated);
    }
    else res.status(404).json({ error: 'Announcement not found' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update announcement' });
  }
});

app.delete('/api/announcements/:id', requirePermission('announcements', 'delete'), async (req, res) => {
  try {
    await dbService.deleteAnnouncement(req.params.id);
    await recordAudit(req, 'DELETE', 'announcements', req.params.id, `Deleted announcement ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

// =============================================================================
// BANNER IMAGES ROUTES
// =============================================================================
app.get('/api/banner-images', async (req, res) => {
  try {
    const banners = await dbService.getBannerImages();
    res.json(banners);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch banner images' });
  }
});

app.post('/api/banner-images', requirePermission('banners', 'add'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const bannerData = {
      ...req.body,
      images: uploadedImages.length > 0 ? uploadedImages : (req.body.images || [])
    };
    const created = await dbService.createBannerImage(bannerData);
    await recordAudit(req, 'CREATE', 'banners', created.id, `Created banner "${created.title || created.id}"`);
    res.json(created);
  } catch (e) {
    res.status(500).json({ error: 'Failed to create banner' });
  }
});

app.put('/api/banner-images/:id', requirePermission('banners', 'edit'), async (req, res) => {
  try {
    const uploadedImages = await handleUploadedFiles(req);
    const updateData = { ...req.body };
    if (uploadedImages.length > 0) {
      updateData.images = uploadedImages;
    }
    const updated = await dbService.updateBannerImage(req.params.id, updateData);
    if (updated) {
      await recordAudit(req, 'UPDATE', 'banners', updated.id, `Updated banner "${updated.title || updated.id}"`);
      res.json(updated);
    }
    else res.status(404).json({ error: 'Banner not found' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update banner' });
  }
});

app.delete('/api/banner-images/:id', requirePermission('banners', 'delete'), async (req, res) => {
  try {
    await dbService.deleteBannerImage(req.params.id);
    await recordAudit(req, 'DELETE', 'banners', req.params.id, `Deleted banner ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete banner' });
  }
});

// =============================================================================
// CONTACT ROUTES
// =============================================================================
app.get('/api/contact', async (req, res) => {
  try {
    const messages = await dbService.getContactMessages();
    res.json(messages);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch contact messages' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const created = await dbService.createContactMessage(req.body);
    res.json({ success: true, message: 'Message submitted successfully', data: created });
  } catch (e) {
    res.status(500).json({ error: 'Failed to submit contact message' });
  }
});

app.delete('/api/contact/:id', async (req, res) => {
  try {
    await dbService.deleteContactMessage(req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// =============================================================================
// DONATIONS ROUTES
// =============================================================================
// NOTIFICATIONS ROUTES (For Admin Dashboard & Mobile App)
// =============================================================================
app.get('/api/notifications', (req, res) => {
  try {
    const notifications = notificationService.getStoredNotifications();
    res.json(notifications);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

app.post('/api/notifications/:id/read', (req, res) => {
  try {
    const list = notificationService.getStoredNotifications();
    const idx = list.findIndex(n => n.id === req.params.id);
    if (idx !== -1) {
      list[idx].read = true;
      notificationService.saveStoredNotifications(list);
    }
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// =============================================================================
// DONATIONS ROUTES
// =============================================================================
app.get('/api/donations', async (req, res) => {
  try {
    const donations = await dbService.getDonations();
    res.json(donations);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
});

// Get Pending Donations (for Admin Mobile App & Approvals view)
app.get('/api/donations/pending', async (req, res) => {
  try {
    const donations = await dbService.getDonations();
    const pending = donations.filter(d => (d.status || '').toLowerCase() === 'pending');
    res.json(pending);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch pending donations' });
  }
});

// Validate Cash Receipt Number uniqueness
app.get('/api/donations/check-cash-receipt', async (req, res) => {
  try {
    const { receiptNumber, excludeId } = req.query;
    if (!receiptNumber || !receiptNumber.trim()) {
      return res.json({ isUnique: true });
    }
    const isUnique = await dbService.isCashReceiptUnique(receiptNumber, excludeId);
    res.json({ isUnique });
  } catch (e) {
    res.status(500).json({ error: 'Error checking receipt uniqueness' });
  }
});

// Validate UPI Transaction ID uniqueness
app.get('/api/donations/check-transaction-id', async (req, res) => {
  try {
    const { transactionId, excludeId } = req.query;
    if (!transactionId || !transactionId.trim()) {
      return res.json({ isUnique: true });
    }
    const isUnique = await dbService.isTransactionIdUnique(transactionId, excludeId);
    res.json({ isUnique });
  } catch (e) {
    res.status(500).json({ error: 'Error checking transaction uniqueness' });
  }
});

app.post('/api/donations', async (req, res) => {
  try {
    const {
      donorName,
      amount,
      paymentMethod,
      cashReceiptNumber,
      paymentDate,
      amountReceived,
      receivedBy,
      transactionId
    } = req.body;

    // Validate common required fields
    if (!donorName || !donorName.trim()) {
      return res.status(400).json({ error: 'Devotee / Donor name is required' });
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'A valid donation amount is required' });
    }

    const selectedMethod = paymentMethod || 'UPI Payment';

    // Separate Workflow Validation for Cash Payment
    if (selectedMethod === 'Cash Payment') {
      if (!cashReceiptNumber || !cashReceiptNumber.toString().trim()) {
        return res.status(400).json({ error: 'Cash Receipt Number is mandatory for Cash Payments' });
      }
      const isUnique = await dbService.isCashReceiptUnique(cashReceiptNumber);
      if (!isUnique) {
        return res.status(400).json({ error: `Cash Receipt Number "${cashReceiptNumber}" has already been used. Cash receipt number must be unique.` });
      }
      if (!paymentDate || !paymentDate.toString().trim()) {
        return res.status(400).json({ error: 'Payment Date is mandatory for Cash Payments' });
      }
      const parsedReceived = parseFloat(amountReceived);
      if (isNaN(parsedReceived) || parsedReceived <= 0) {
        return res.status(400).json({ error: 'Valid Amount Received is mandatory for Cash Payments' });
      }
      if (!receivedBy || !receivedBy.toString().trim()) {
        return res.status(400).json({ error: 'Received By (Staff / Authority Name) is mandatory for Cash Payments' });
      }
    }

    // Separate Workflow Validation for UPI Payment
    if (selectedMethod === 'UPI Payment' && transactionId && transactionId.toString().trim()) {
      const isTxnUnique = await dbService.isTransactionIdUnique(transactionId);
      if (!isTxnUnique) {
        return res.status(400).json({ error: `UPI Transaction ID / UTR "${transactionId}" has already been submitted for another donation.` });
      }
    }

    // Default to 'pending' verification for all incoming devotee offerings
    const donationData = {
      ...req.body,
      amount: parsedAmount,
      amountReceived: amountReceived !== undefined ? parseFloat(amountReceived) : parsedAmount,
      paymentMethod: selectedMethod,
      status: req.body.status || 'pending',
    };
    const created = await dbService.createDonation(donationData);

    // Notify Admin via Email and Mobile App Queue (host dynamically determined from incoming request)
    try {
      await notificationService.notifyAdminNewDonation(created, req.get('host'));
    } catch (notifErr) {
      console.warn('Admin notification dispatch error:', notifErr.message);
    }

    res.json(created);
  } catch (e) {
    console.error('Error creating donation:', e);
    res.status(500).json({ error: 'Failed to record donation' });
  }
});

// Approve Donation (For Admin Login & Admin Mobile App)
app.post('/api/donations/:id/approve', async (req, res) => {
  try {
    const donationId = req.params.id;
    const year = new Date().getFullYear();
    const officialReceiptNumber = `KSM/SEVA/${year}/${String(donationId).slice(-5)}`;
    
    const updated = await dbService.updateDonation(donationId, {
      status: 'received', // 'received' is marked as Approved in the system
      receiptNumber: officialReceiptNumber,
      approvedAt: new Date().toISOString(),
      approvedBy: req.body.approvedBy || 'Admin'
    });

    if (!updated) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    // Update status in notifications list
    const notifs = notificationService.getStoredNotifications();
    const targetNotif = notifs.find(n => String(n.donationId) === String(donationId));
    if (targetNotif) {
      targetNotif.approvalStatus = 'approved';
      targetNotif.read = true;
      notificationService.saveStoredNotifications(notifs);
    }

    res.json({
      success: true,
      message: 'Donation verified and approved. Official receipt generated.',
      donation: updated,
      receiptNumber: officialReceiptNumber
    });
  } catch (e) {
    console.error('Error approving donation:', e);
    res.status(500).json({ error: 'Failed to approve donation' });
  }
});

// Direct One-Click Email Approval from Admin Mail
app.get('/api/donations/email-approve', async (req, res) => {
  try {
    const { id, token } = req.query;
    if (!id || !token) {
      return res.status(400).send(`
        <div style="font-family:sans-serif; text-align:center; padding:50px;">
          <h2 style="color:#B91C1C;">Invalid Approval Request</h2>
          <p>Missing donation ID or approval token.</p>
        </div>
      `);
    }

    const isValid = notificationService.verifyApprovalToken(id, token);
    if (!isValid) {
      return res.status(403).send(`
        <div style="font-family:sans-serif; text-align:center; padding:50px;">
          <h2 style="color:#B91C1C;">Unauthorized Approval Request</h2>
          <p>Invalid or expired approval token.</p>
        </div>
      `);
    }

    const year = new Date().getFullYear();
    const officialReceiptNumber = `KSM/SEVA/${year}/${String(id).slice(-5)}`;

    const updated = await dbService.updateDonation(id, {
      status: 'received',
      receiptNumber: officialReceiptNumber,
      approvedAt: new Date().toISOString(),
      approvedBy: 'Admin (Email One-Click Verification)'
    });

    if (!updated) {
      return res.status(404).send(`
        <div style="font-family:sans-serif; text-align:center; padding:50px;">
          <h2 style="color:#B91C1C;">Donation Not Found</h2>
          <p>The record may have been deleted or previously updated.</p>
        </div>
      `);
    }

    // Update notification status
    const notifs = notificationService.getStoredNotifications();
    const targetNotif = notifs.find(n => String(n.donationId) === String(id));
    if (targetNotif) {
      targetNotif.approvalStatus = 'approved';
      targetNotif.read = true;
      notificationService.saveStoredNotifications(notifs);
    }

    // Return official confirmation and printable letterhead receipt view
    const dateFormatted = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    const amountFormatted = parseFloat(updated.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });

    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8" />
      <title>Official Approval &amp; Receipt - ${officialReceiptNumber}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #F8F4EE; color: #2A180D; padding: 30px; display: flex; justify-content: center; }
        .card { max-width: 650px; width: 100%; background: #ffffff; border: 2px solid #D4AF37; border-radius: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: #8B1E0F; color: #fff; padding: 24px; text-align: center; border-bottom: 3px solid #D4AF37; }
        .header h1 { margin: 0 0 6px 0; font-size: 1.3rem; color: #FEE7A6; }
        .success-banner { background: #DCFCE7; color: #166534; padding: 14px 20px; border-bottom: 1px solid #BBF7D0; font-weight: bold; text-align: center; font-size: 1rem; }
        .content { padding: 28px; line-height: 1.8; }
        .receipt-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .receipt-table td { padding: 10px 14px; border: 1px solid #EBDDC1; font-size: 0.95rem; }
        .receipt-table td.label { background: #FDF9F2; font-weight: 600; color: #555; width: 35%; }
        .actions { display: flex; gap: 12px; justify-content: center; margin-top: 24px; }
        .btn { padding: 10px 22px; border-radius: 6px; font-weight: bold; font-size: 0.95rem; cursor: pointer; text-decoration: none; border: none; }
        .btn-print { background: #D4AF37; color: #2A180D; }
        .btn-admin { background: #8B1E0F; color: #fff; }
        @media print {
          body { background: #fff; padding: 0; }
          .card { border: none; box-shadow: none; max-width: 100%; }
          .actions { display: none; }
          .success-banner { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>॥ ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀಶಂಕರ ಮಠ ॥</h1>
          <div>Kolar Sringeri SriShankara Mutt &bull; Official Verification Portal</div>
        </div>
        <div class="success-banner">
          ✅ Seva Offering Successfully Verified &amp; Approved! Official Receipt Generated.
        </div>
        <div class="content">
          <p style="margin-top: 0;">This offering has been officially authenticated. The receipt is now permanently recorded and ready for the devotee.</p>
          <table class="receipt-table">
            <tr>
              <td class="label">Official Receipt No:</td>
              <td><strong style="color: #8B1E0F; font-size: 1.1rem;">${officialReceiptNumber}</strong></td>
            </tr>
            <tr>
              <td class="label">Devotee Name:</td>
              <td><strong>${updated.donorName || 'Devotee'}</strong></td>
            </tr>
            <tr>
              <td class="label">Contribution Amount:</td>
              <td><strong style="color: #166534; font-size: 1.15rem;">₹${amountFormatted}</strong></td>
            </tr>
            <tr>
              <td class="label">Seva Purpose:</td>
              <td>${updated.purpose || 'General Seva'}</td>
            </tr>
            <tr>
              <td class="label">Payment Mode:</td>
              <td>${updated.paymentMethod || 'UPI Payment'}</td>
            </tr>
            <tr>
              <td class="label">Transaction Reference:</td>
              <td><code>${updated.transactionId || 'N/A'}</code></td>
            </tr>
            <tr>
              <td class="label">Approval Date &amp; Time:</td>
              <td>${dateFormatted} &bull; ${new Date().toLocaleTimeString('en-IN')}</td>
            </tr>
            <tr>
              <td class="label">Authentication:</td>
              <td><span style="color: #166534; font-weight: bold;">✓ Verified by Admin</span></td>
            </tr>
          </table>

          <div class="actions">
            <button class="btn btn-print" onclick="window.print()">🖨️ Print / Save Official Receipt</button>
            <a href="/admin" class="btn btn-admin">Open Admin Dashboard</a>
          </div>
        </div>
      </div>
    </body>
    </html>
    `);
  } catch (e) {
    console.error('Error in email-approve:', e);
    res.status(500).send('Server error processing approval.');
  }
});

app.put('/api/donations/:id', requirePermission('donations', 'edit'), async (req, res) => {
  try {
    const updated = await dbService.updateDonation(req.params.id, req.body);
    if (updated) {
      await recordAudit(req, 'UPDATE', 'donations', updated.id, `Updated donation ${updated.id}`);
      res.json(updated);
    }
    else res.status(404).json({ error: 'Donation not found' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update donation' });
  }
});

app.delete('/api/donations/:id', requirePermission('donations', 'delete'), async (req, res) => {
  try {
    await dbService.deleteDonation(req.params.id);
    await recordAudit(req, 'DELETE', 'donations', req.params.id, `Deleted donation ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete donation' });
  }
});

// =============================================================================
// EXPENSES ROUTES
// =============================================================================
app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await dbService.getExpenses();
    res.json(expenses);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

app.post('/api/expenses', requirePermission('expenses', 'add'), async (req, res) => {
  try {
    const created = await dbService.createExpense(req.body);
    await recordAudit(req, 'CREATE', 'expenses', created.id, `Recorded expense "${created.title}" (₹${created.amount})`);
    res.json(created);
  } catch (e) {
    res.status(500).json({ error: 'Failed to record expense' });
  }
});

app.put('/api/expenses/:id', requirePermission('expenses', 'edit'), async (req, res) => {
  try {
    const updated = await dbService.updateExpense(req.params.id, req.body);
    if (updated) {
      await recordAudit(req, 'UPDATE', 'expenses', updated.id, `Updated expense "${updated.title}"`);
      res.json(updated);
    }
    else res.status(404).json({ error: 'Expense not found' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update expense' });
  }
});

app.delete('/api/expenses/:id', requirePermission('expenses', 'delete'), async (req, res) => {
  try {
    await dbService.deleteExpense(req.params.id);
    await recordAudit(req, 'DELETE', 'expenses', req.params.id, `Deleted expense ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

// =============================================================================
// INCOME ROUTES
// =============================================================================
app.get('/api/income', async (req, res) => {
  try {
    const income = await dbService.getIncome();
    res.json(income);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch income' });
  }
});

app.post('/api/income', requirePermission('donations', 'add'), async (req, res) => {
  try {
    const created = await dbService.createIncome(req.body);
    await recordAudit(req, 'CREATE', 'income', created.id, `Recorded income "${created.title}" (₹${created.amount})`);
    res.json(created);
  } catch (e) {
    res.status(500).json({ error: 'Failed to record income' });
  }
});

app.put('/api/income/:id', requirePermission('donations', 'edit'), async (req, res) => {
  try {
    const updated = await dbService.updateIncome(req.params.id, req.body);
    if (updated) {
      await recordAudit(req, 'UPDATE', 'income', updated.id, `Updated income "${updated.title}"`);
      res.json(updated);
    }
    else res.status(404).json({ error: 'Income not found' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update income' });
  }
});

app.delete('/api/income/:id', requirePermission('donations', 'delete'), async (req, res) => {
  try {
    await dbService.deleteIncome(req.params.id);
    await recordAudit(req, 'DELETE', 'income', req.params.id, `Deleted income ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete income' });
  }
});

// =============================================================================
// SETTINGS ROUTES
// =============================================================================
app.get('/api/settings', async (req, res) => {
  try {
    const settings = await dbService.getSettings();
    res.json(settings);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

app.put('/api/settings', requirePermission('settings', 'manage'), async (req, res) => {
  try {
    const updated = await dbService.updateSettings(req.body);
    await recordAudit(req, 'UPDATE_SETTINGS', 'settings', '1', 'Updated site settings');
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

app.put('/api/settings/background', requirePermission('settings', 'manage'), async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.files) {
      if (req.files.heroBackground) {
        updateData.heroBackground = await saveAndCompressUploadedFile(req.files.heroBackground, 'hero_');
      }
      if (req.files.omLogo) {
        updateData.omLogo = await saveAndCompressUploadedFile(req.files.omLogo, 'logo_');
      }
    }

    const updated = await dbService.updateSettings(updateData);
    res.json(updated);
  } catch (e) {
    console.error('Settings background update error:', e);
    res.status(500).json({ error: 'Failed to update settings background' });
  }
});

// =============================================================================
// EXCEL IMPORT / EXPORT & TEMPLATES
// =============================================================================
app.post('/api/upload-excel', async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({ error: 'No Excel file uploaded' });
    }

    const file = req.files.file;
    const type = req.body.type || 'donation';

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      return res.status(400).json({ error: 'Please upload a valid Excel spreadsheet (.xlsx or .xls)' });
    }

    const workbook = XLSX.read(file.data, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

    if (!rows || rows.length === 0) {
      return res.status(400).json({ error: 'Uploaded Excel file is empty' });
    }

    const processedRecords = [];

    for (const row of rows) {
      let parsedDate = new Date().toISOString().split('T')[0];
      const rawDate = row.date || row.Date;
      if (rawDate) {
        const str = rawDate.toString().trim();
        if (str.includes('/')) {
          const parts = str.split('/');
          if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            const d = new Date(year, month, day);
            if (!isNaN(d.getTime())) parsedDate = d.toISOString().split('T')[0];
          }
        } else {
          const d = new Date(str);
          if (!isNaN(d.getTime())) parsedDate = d.toISOString().split('T')[0];
        }
      }

      if (type === 'income') {
        processedRecords.push({
          title: row.title || row.Title || 'Temple Income',
          amount: parseFloat(row.amount || row.Amount) || 0,
          category: row.category || row.Category || 'Donation',
          date: parsedDate,
          description: row.description || row.Description || ''
        });
      } else if (type === 'expense' || type === 'expenses') {
        processedRecords.push({
          title: row.title || row.Title || 'Temple Expense',
          amount: parseFloat(row.amount || row.Amount) || 0,
          category: row.category || row.Category || 'General Expense',
          date: parsedDate,
          description: row.description || row.Description || ''
        });
      } else {
        // Donations
        processedRecords.push({
          donorName: row.donorName || row['Donor Name'] || row.Name || 'Devotee',
          amount: parseFloat(row.amount || row.Amount) || 0,
          purpose: row.purpose || row.Purpose || 'General Donation',
          paymentMethod: row.paymentMethod || row['Payment Method'] || 'CASH',
          phone: (row.phone || row.Phone || '').toString(),
          email: row.email || row.Email || '',
          address: row.address || row.Address || '',
          date: parsedDate,
          status: 'received'
        });
      }
    }

    const inserted = await dbService.bulkInsertRecords(type, processedRecords);

    res.json({
      success: true,
      count: inserted.length,
      message: `Successfully imported ${inserted.length} ${type} records into PostgreSQL!`
    });
  } catch (error) {
    console.error('Excel upload error:', error);
    res.status(500).json({ error: 'Failed to process Excel spreadsheet' });
  }
});

app.get('/api/download-template/:type', (req, res) => {
  try {
    const type = req.params.type;
    const today = new Date().toISOString().split('T')[0];
    let data = [];

    if (type === 'income') {
      data = [
        ['title', 'amount', 'category', 'date', 'description'],
        ['Hundi Collection', 25000, 'Donation', today, 'Special festival collection'],
        ['Kalyana Mantapa Booking', 35000, 'Rent', today, 'Hall booking advance']
      ];
    } else if (type === 'expense' || type === 'expenses') {
      data = [
        ['title', 'amount', 'category', 'date', 'description'],
        ['Electricity Bill', 6500, 'Utilities', today, 'Monthly BESCOM payment'],
        ['Pooja Dravya & Flowers', 4200, 'Pooja', today, 'Daily archana supplies']
      ];
    } else {
      data = [
        ['donorName', 'amount', 'purpose', 'paymentMethod', 'phone', 'email', 'address', 'date'],
        ['Sri Ramachandra Rao', 5000, 'Annadanam', 'UPI', '9880012345', 'devotee@example.com', 'Kolar', today],
        ['Smt. Sharadamma', 2500, 'Navarathri Pooja', 'CASH', '9900054321', '', 'Bangarapet', today]
      ];
    }

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, type.toUpperCase());
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${type}-template.xlsx`);
    res.send(buffer);
  } catch (e) {
    res.status(500).json({ error: 'Failed to generate template' });
  }
});

// =============================================================================
// REPORT GENERATOR
// =============================================================================
app.post('/api/generate-report', async (req, res) => {
  try {
    const { reportType, startDate, endDate } = req.body;
    const [donations, income, expenses] = await Promise.all([
      dbService.getDonations(),
      dbService.getIncome(),
      dbService.getExpenses()
    ]);

    // Date filter
    const filterByDate = (items) => {
      if (!startDate && !endDate) return items;
      return items.filter(item => {
        const d = item.date || '';
        if (startDate && d < startDate) return false;
        if (endDate && d > endDate) return false;
        return true;
      });
    };

    const filteredDonations = filterByDate(donations);
    const filteredIncome = filterByDate(income);
    const filteredExpenses = filterByDate(expenses);

    const totalDonations = filteredDonations.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0);
    const totalIncome = filteredIncome.reduce((sum, i) => sum + (parseFloat(i.amount) || 0), 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    const grossIncome = totalDonations + totalIncome;
    const netBalance = grossIncome - totalExpenses;

    const reportTitle = reportType === 'income' ? 'Income Ledger' :
                        reportType === 'expenses' ? 'Expenditure Statement' :
                        reportType === 'donations' ? 'Devotee Seva & Donation Register' :
                        'Comprehensive Financial Governance Statement';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${reportTitle} - Kolar Sringeri SriShankara Mutt</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1f2937; margin: 40px; }
    .header { text-align: center; border-bottom: 3px double #d97706; padding-bottom: 20px; margin-bottom: 30px; }
    .temple-name { font-size: 24px; font-weight: bold; color: #78350f; margin-bottom: 4px; }
    .subtitle { font-size: 14px; color: #92400e; }
    .report-meta { display: flex; justify-content: space-between; margin: 20px 0; font-size: 13px; color: #4b5563; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
    .summary-card { background: #fef3c7; border: 1px solid #fde68a; padding: 15px; border-radius: 8px; text-align: center; }
    .summary-label { font-size: 12px; color: #92400e; text-transform: uppercase; font-weight: 600; }
    .summary-value { font-size: 20px; font-weight: bold; color: #78350f; margin-top: 5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
    th { background: #78350f; color: white; padding: 10px; text-align: left; }
    td { padding: 9px 10px; border-bottom: 1px solid #e5e7eb; }
    tr:nth-child(even) { background-color: #fdfbf7; }
    .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 15px; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="temple-name">🏛️ KOLAR SRINGERI SRISHANKARA MUTT</div>
    <div class="subtitle">Branch of Dakshinamnaya Sri Sharada Peetham, Sringeri</div>
    <h2 style="margin: 15px 0 5px 0; color: #1f2937;">${reportTitle}</h2>
  </div>

  <div class="report-meta">
    <div><strong>Generated On:</strong> ${new Date().toLocaleString()}</div>
    <div><strong>Period:</strong> ${startDate || 'All Time'} to ${endDate || 'Present'}</div>
    <div><strong>Database Engine:</strong> PostgreSQL (AWS ap-south-1)</div>
  </div>

  <div class="summary-grid">
    <div class="summary-card">
      <div class="summary-label">Devotee Donations</div>
      <div class="summary-value">₹${totalDonations.toLocaleString('en-IN')}</div>
    </div>
    <div class="summary-card">
      <div class="summary-label">Temple Income</div>
      <div class="summary-value">₹${totalIncome.toLocaleString('en-IN')}</div>
    </div>
    <div class="summary-card">
      <div class="summary-label">Expenditure</div>
      <div class="summary-value">₹${totalExpenses.toLocaleString('en-IN')}</div>
    </div>
    <div class="summary-card" style="background: ${netBalance >= 0 ? '#dcfce7' : '#fee2e2'}; border-color: ${netBalance >= 0 ? '#bbf7d0' : '#fecaca'};">
      <div class="summary-label" style="color: ${netBalance >= 0 ? '#166534' : '#991b1b'};">Net Reserve</div>
      <div class="summary-value" style="color: ${netBalance >= 0 ? '#166534' : '#991b1b'};">₹${netBalance.toLocaleString('en-IN')}</div>
    </div>
  </div>

  ${(reportType === 'financial' || reportType === 'donations') ? `
    <h3 style="color: #78350f; border-bottom: 2px solid #fde68a; padding-bottom: 5px;">Devotee Donations Register</h3>
    <table>
      <thead>
        <tr>
          <th>Receipt #</th>
          <th>Date</th>
          <th>Donor Name</th>
          <th>Purpose</th>
          <th>Payment Mode</th>
          <th>Amount (₹)</th>
        </tr>
      </thead>
      <tbody>
        ${filteredDonations.slice(0, 500).map(d => `
          <tr>
            <td>${d.receiptNumber || '-'}</td>
            <td>${d.date || '-'}</td>
            <td>${d.donorName || '-'}</td>
            <td>${d.purpose || '-'}</td>
            <td>${d.paymentMethod || '-'}</td>
            <td><strong>₹${(parseFloat(d.amount) || 0).toLocaleString('en-IN')}</strong></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : ''}

  ${(reportType === 'financial' || reportType === 'expenses') ? `
    <h3 style="color: #78350f; border-bottom: 2px solid #fde68a; padding-bottom: 5px; margin-top: 30px;">Temple Expenses Ledger</h3>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Title / Payee</th>
          <th>Category</th>
          <th>Description</th>
          <th>Amount (₹)</th>
        </tr>
      </thead>
      <tbody>
        ${filteredExpenses.map(e => `
          <tr>
            <td>${e.date || '-'}</td>
            <td>${e.title || '-'}</td>
            <td>${e.category || '-'}</td>
            <td>${e.description || '-'}</td>
            <td><strong>₹${(parseFloat(e.amount) || 0).toLocaleString('en-IN')}</strong></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : ''}

  <div class="footer">
    <p>Certified Official Financial Record of Kolar Sringeri SriShankara Mutt. Managed via Secure AWS Cloud Infrastructure.</p>
  </div>
</body>
</html>
    `;

    res.json({ success: true, reportContent: html });
  } catch (e) {
    console.error('Report generation error:', e);
    res.status(500).json({ error: 'Failed to generate financial report' });
  }
});

function extractYouTubeVideoId(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0] || '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
    }
    if (host.endsWith('youtube.com')) {
      const vParam = u.searchParams.get('v');
      if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) return vParam;
      const parts = u.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => ['embed', 'shorts', 'live', 'v'].includes(p));
      if (markerIdx !== -1 && parts[markerIdx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    // Fallback regex match
  }
  const m = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

async function fetchYouTubeVideoMeta(rawUrl) {
  const videoId = extractYouTubeVideoId(rawUrl);
  if (!videoId) return null;
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  let title = 'Kolar Sringeri Sri Shankara Math Video';
  let thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  try {
    const oembedRes = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`);
    if (oembedRes.ok) {
      const data = await oembedRes.json();
      if (data.title) title = data.title;
      if (data.thumbnail_url) thumbnail = data.thumbnail_url;
    }
  } catch {
    // Keep fallback title & thumbnail
  }
  return {
    videoId,
    title,
    thumbnail,
    url: watchUrl,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
  };
}

function parseMediaArrayField(rawVal) {
  if (Array.isArray(rawVal)) return rawVal;
  if (typeof rawVal === 'string' && rawVal.trim()) {
    try {
      const parsed = JSON.parse(rawVal);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

// =============================================================================
// MEDIA GALLERY ALBUMS ROUTES
// =============================================================================
app.get('/api/media/youtube-meta', requireAuth, async (req, res) => {
  try {
    const rawUrl = String(req.query.url || '').trim();
    const meta = await fetchYouTubeVideoMeta(rawUrl);
    if (!meta) {
      return res.status(400).json({ error: 'Invalid YouTube URL or Video ID' });
    }
    res.json(meta);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch YouTube video metadata' });
  }
});

app.get('/api/media', async (req, res) => {
  try {
    const includeUnpublished = req.query.all === 'true';
    const albums = await dbService.getMediaAlbums({ publishedOnly: !includeUnpublished });
    res.json(albums);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch media albums' });
  }
});

app.get('/api/media/:id', async (req, res) => {
  try {
    const album = await dbService.getMediaAlbumById(req.params.id);
    if (!album) return res.status(404).json({ error: 'Media album not found' });
    res.json(album);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch media album' });
  }
});

app.post('/api/media', requirePermission('media', 'add'), async (req, res) => {
  try {
    const uploadedPhotos = await handleUploadedFiles(req);
    const existingPhotos = parseMediaArrayField(req.body.photos);
    const mergedPhotos = [
      ...existingPhotos,
      ...uploadedPhotos.map((url) => ({ url, caption: '' })),
    ];

    const rawVideos = parseMediaArrayField(req.body.youtubeVideos);
    const youtubeVideos = await Promise.all(
      rawVideos.map(async (v) => {
        if (typeof v === 'string') return await fetchYouTubeVideoMeta(v);
        if (v && v.videoId && v.title && v.thumbnail) return v;
        if (v && v.url) {
          const meta = await fetchYouTubeVideoMeta(v.url);
          return meta ? { ...meta, caption: v.caption || '' } : null;
        }
        return null;
      })
    );

    const created = await dbService.createMediaAlbum({
      title: req.body.title,
      category: req.body.category,
      eventDate: req.body.eventDate,
      description: req.body.description,
      coverImage: req.body.coverImage,
      photos: mergedPhotos,
      youtubeVideos: youtubeVideos.filter(Boolean),
      displayOrder: req.body.displayOrder,
      isPublished: parseOptionalBoolean(req.body.isPublished, true),
    });
    await recordAudit(req, 'CREATE', 'media', created.id, `Created media album "${created.title}"`);
    res.json(created);
  } catch (e) {
    console.error('Create media album error:', e);
    res.status(500).json({ error: 'Failed to create media album' });
  }
});

app.put('/api/media/:id', requirePermission('media', 'edit'), async (req, res) => {
  try {
    const uploadedPhotos = await handleUploadedFiles(req);
    const updateData = {};
    if (req.body.title !== undefined) updateData.title = req.body.title;
    if (req.body.category !== undefined) updateData.category = req.body.category;
    if (req.body.eventDate !== undefined) updateData.eventDate = req.body.eventDate;
    if (req.body.description !== undefined) updateData.description = req.body.description;
    if (req.body.coverImage !== undefined) updateData.coverImage = req.body.coverImage;
    if (req.body.displayOrder !== undefined) updateData.displayOrder = req.body.displayOrder;
    if (req.body.isPublished !== undefined) {
      updateData.isPublished = parseOptionalBoolean(req.body.isPublished, true);
    }

    if (req.body.photos !== undefined || uploadedPhotos.length > 0) {
      const basePhotos =
        req.body.photos !== undefined
          ? parseMediaArrayField(req.body.photos)
          : ((await dbService.getMediaAlbumById(req.params.id))?.photos || []);
      updateData.photos = [
        ...basePhotos,
        ...uploadedPhotos.map((url) => ({ url, caption: '' })),
      ];
    }

    if (req.body.youtubeVideos !== undefined) {
      const rawVideos = parseMediaArrayField(req.body.youtubeVideos);
      const resolved = await Promise.all(
        rawVideos.map(async (v) => {
          if (typeof v === 'string') return await fetchYouTubeVideoMeta(v);
          if (v && v.videoId && v.title && v.thumbnail) return v;
          if (v && v.url) {
            const meta = await fetchYouTubeVideoMeta(v.url);
            return meta ? { ...meta, caption: v.caption || '' } : null;
          }
          return null;
        })
      );
      updateData.youtubeVideos = resolved.filter(Boolean);
    }

    const updated = await dbService.updateMediaAlbum(req.params.id, updateData);
    if (!updated) return res.status(404).json({ error: 'Media album not found' });
    await recordAudit(req, 'UPDATE', 'media', updated.id, `Updated media album "${updated.title}"`);
    res.json(updated);
  } catch (e) {
    console.error('Update media album error:', e);
    res.status(500).json({ error: 'Failed to update media album' });
  }
});

app.delete('/api/media/:id', requirePermission('media', 'delete'), async (req, res) => {
  try {
    await dbService.deleteMediaAlbum(req.params.id);
    await recordAudit(req, 'DELETE', 'media', req.params.id, `Deleted media album ${req.params.id}`);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete media album' });
  }
});

// =============================================================================
// YOUTUBE CHANNEL & LATEST VIDEO INTEGRATION (@Kolarshankaramata)
// =============================================================================
const YOUTUBE_CHANNEL_HANDLE = '@Kolarshankaramata';
const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@Kolarshankaramata';
const YOUTUBE_CHANNEL_ID = 'UCnbhauOxW8wed7nsZhCtNPA';
let youtubeCache = { data: null, fetchedAt: 0 };
const YOUTUBE_CACHE_TTL_MS = 15 * 60 * 1000;

app.get('/api/youtube/latest', async (req, res) => {
  try {
    if (youtubeCache.data && (Date.now() - youtubeCache.fetchedAt) < YOUTUBE_CACHE_TTL_MS) {
      return res.json(youtubeCache.data);
    }

    const pageRes = await fetch(`${YOUTUBE_CHANNEL_URL}/videos`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    if (!pageRes.ok) {
      throw new Error(`YouTube HTTP ${pageRes.status}`);
    }
    const html = await pageRes.text();
    const ids = [...new Set([...html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)].map(m => m[1]))].slice(0, 4);

    const videos = await Promise.all(ids.map(async (id) => {
      let title = 'Latest Discourse & Program — Kolar Sringeri Sri Shankara Math';
      let thumbnail = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      try {
        const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
        if (oembedRes.ok) {
          const o = await oembedRes.json();
          if (o.title) title = o.title;
          if (o.thumbnail_url) thumbnail = o.thumbnail_url;
        }
      } catch (e) {
        // Use fallback thumbnail & generic title
      }
      return {
        videoId: id,
        title,
        thumbnail,
        url: `https://www.youtube.com/watch?v=${id}`,
        embedUrl: `https://www.youtube.com/embed/${id}`
      };
    }));

    const payload = {
      channelHandle: YOUTUBE_CHANNEL_HANDLE,
      channelUrl: YOUTUBE_CHANNEL_URL,
      channelId: YOUTUBE_CHANNEL_ID,
      latest: videos[0] || null,
      videos
    };

    if (videos.length > 0) {
      youtubeCache = { data: payload, fetchedAt: Date.now() };
    }
    res.json(payload);
  } catch (e) {
    console.warn('YouTube latest fetch warning:', e.message);
    if (youtubeCache.data) {
      return res.json(youtubeCache.data);
    }
    res.json({
      channelHandle: YOUTUBE_CHANNEL_HANDLE,
      channelUrl: YOUTUBE_CHANNEL_URL,
      channelId: YOUTUBE_CHANNEL_ID,
      latest: null,
      videos: []
    });
  }
});

// =============================================================================
// START SERVER
// =============================================================================
async function startServer() {
  console.log('🏛️ Initializing Kolar Sringeri SriShankara Mutt Backend...');
  
  // Test PostgreSQL connection
  const pgTest = await db.testConnection();
  if (pgTest.success) {
    console.log(`🗄️ PostgreSQL Status: ACTIVE & CONNECTED (${pgTest.info.db_name})`);
  } else {
    console.log(`⚠️ PostgreSQL Status: OFFLINE (${pgTest.error}). Using local JSON fallback until PostgreSQL starts.`);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Backend API Server running on http://0.0.0.0:${PORT}`);
    console.log(`🌐 API Endpoint Base: http://localhost:${PORT}/api`);
    console.log(`🏥 Health Status: http://localhost:${PORT}/api/health`);
  });
}

startServer();

module.exports = app;
