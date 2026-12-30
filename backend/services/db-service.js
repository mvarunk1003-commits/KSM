/**
 * Database Service Layer
 * Connects Express controllers to PostgreSQL with automatic camelCase/snake_case mapping
 * and graceful fallback to JSON storage if PostgreSQL is offline during local work.
 */

const db = require('../config/db');
const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');

// Helper to check if Postgres is available
async function canUsePostgres() {
  try {
    const test = await db.testConnection();
    return test.success;
  } catch (e) {
    return false;
  }
}

// Fallback JSON helpers
async function readJsonFile(filename, defaultValue = []) {
  try {
    const filePath = path.join(DATA_DIR, filename);
    const content = await fs.readFile(filePath, 'utf8');
    return JSON.parse(content);
  } catch (e) {
    return defaultValue;
  }
}

async function writeJsonFile(filename, data) {
  try {
    const filePath = path.join(DATA_DIR, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error(`Error saving fallback JSON ${filename}:`, e.message);
  }
}

// =============================================================================
// 1. ADMINS
// =============================================================================

function normalizeRole(role, username) {
  if (username === 'admin') return 'super_admin';
  const r = String(role || 'admin').toLowerCase().trim();
  if (r === 'super_admin' || r === 'super admin' || r === 'superadmin') return 'super_admin';
  return 'admin';
}

function mapAdminRow(row) {
  if (!row) return null;
  let perms = row.permissions || {};
  if (typeof perms === 'string') {
    try { perms = JSON.parse(perms); } catch (e) { perms = {}; }
  }
  return {
    id: row.id,
    username: row.username,
    password: row.password,
    name: row.name,
    email: row.email,
    role: normalizeRole(row.role, row.username),
    permissions: perms,
    status: row.status || 'active',
    createdAt: row.created_at,
    lastPasswordChange: row.last_password_change,
    lastUpdated: row.last_updated
  };
}

async function getAdmins() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM admins ORDER BY id ASC');
      return res.rows.map(mapAdminRow);
    } catch (e) {
      console.warn('Postgres getAdmins error, using JSON fallback:', e.message);
    }
  }
  const admins = await readJsonFile('admins.json', []);
  return admins.map(a => ({ ...a, role: normalizeRole(a.role, a.username), permissions: a.permissions || {} }));
}

async function getAdminByUsername(username) {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM admins WHERE username = $1 LIMIT 1', [username]);
      if (res.rows.length > 0) return mapAdminRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres getAdminByUsername error:', e.message);
    }
  }
  const admins = await readJsonFile('admins.json', []);
  const found = admins.find(a => a.username === username) || null;
  return found ? { ...found, role: normalizeRole(found.role, found.username), permissions: found.permissions || {} } : null;
}

async function createAdmin(adminData) {
  const normalizedRole = normalizeRole(adminData.role, adminData.username);
  const permissions = adminData.permissions && typeof adminData.permissions === 'object' ? adminData.permissions : {};
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO admins (username, password, name, email, role, permissions, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, CURRENT_TIMESTAMP)
         RETURNING *`,
        [
          adminData.username,
          adminData.password,
          adminData.name,
          adminData.email || '',
          normalizedRole,
          JSON.stringify(permissions),
          adminData.status || 'active'
        ]
      );
      return mapAdminRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createAdmin error:', e.message);
    }
  }
  const admins = await readJsonFile('admins.json', []);
  const newAdmin = {
    id: Date.now(),
    username: adminData.username,
    password: adminData.password,
    name: adminData.name,
    email: adminData.email || '',
    role: normalizedRole,
    permissions,
    status: adminData.status || 'active',
    createdAt: new Date().toISOString()
  };
  admins.push(newAdmin);
  await writeJsonFile('admins.json', admins);
  return newAdmin;
}

async function updateAdmin(id, updateData) {
  if (db.isPgConnected()) {
    try {
      const fields = [];
      const values = [];
      let idx = 1;

      if (updateData.name !== undefined) {
        fields.push(`name = $${idx++}`);
        values.push(updateData.name);
      }
      if (updateData.email !== undefined) {
        fields.push(`email = $${idx++}`);
        values.push(updateData.email);
      }
      if (updateData.role !== undefined) {
        fields.push(`role = $${idx++}`);
        values.push(normalizeRole(updateData.role, updateData.username));
      }
      if (updateData.permissions !== undefined) {
        fields.push(`permissions = $${idx++}::jsonb`);
        values.push(JSON.stringify(updateData.permissions || {}));
      }
      if (updateData.status !== undefined) {
        fields.push(`status = $${idx++}`);
        values.push(updateData.status);
      }
      if (updateData.newPassword || updateData.password) {
        fields.push(`password = $${idx++}`);
        values.push(updateData.newPassword || updateData.password);
        fields.push(`last_password_change = CURRENT_TIMESTAMP`);
      }
      fields.push(`last_updated = CURRENT_TIMESTAMP`);

      values.push(id);
      const queryStr = `UPDATE admins SET ${fields.join(', ')} WHERE id::text = $${idx} OR username = $${idx} RETURNING *`;
      const res = await db.query(queryStr, values);
      if (res.rows.length > 0) return mapAdminRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateAdmin error:', e.message);
    }
  }
  const admins = await readJsonFile('admins.json', []);
  const idx = admins.findIndex(a => a.id == id || a.username === id);
  if (idx !== -1) {
    if (updateData.name !== undefined) admins[idx].name = updateData.name;
    if (updateData.email !== undefined) admins[idx].email = updateData.email;
    if (updateData.role !== undefined) admins[idx].role = normalizeRole(updateData.role, admins[idx].username);
    if (updateData.permissions !== undefined) admins[idx].permissions = updateData.permissions || {};
    if (updateData.status !== undefined) admins[idx].status = updateData.status;
    if (updateData.newPassword || updateData.password) {
      admins[idx].password = updateData.newPassword || updateData.password;
      admins[idx].lastPasswordChange = new Date().toISOString();
    }
    admins[idx].lastUpdated = new Date().toISOString();
    await writeJsonFile('admins.json', admins);
    return admins[idx];
  }
  return null;
}

async function deleteAdmin(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM admins WHERE id::text = $1 OR username = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteAdmin error:', e.message);
    }
  }
  const admins = await readJsonFile('admins.json', []);
  const filtered = admins.filter(a => a.id != id && a.username !== id);
  await writeJsonFile('admins.json', filtered);
  return true;
}

// =============================================================================
// 2. ACTIVITIES
// =============================================================================

function mapActivityRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    fromDate: row.from_date,
    toDate: row.to_date,
    timings: row.timings || '',
    venue: row.venue || '',
    description: row.description,
    images: Array.isArray(row.images) ? row.images : []
  };
}

async function getActivities() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM activities ORDER BY created_at DESC');
      return res.rows.map(mapActivityRow);
    } catch (e) {
      console.warn('Postgres getActivities error:', e.message);
    }
  }
  return await readJsonFile('activities.json', []);
}

async function createActivity(activity) {
  const id = activity.id ? activity.id.toString() : Date.now().toString();
  const images = Array.isArray(activity.images) ? JSON.stringify(activity.images) : '[]';

  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO activities (id, title, date, from_date, to_date, timings, venue, description, images)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
         RETURNING *`,
        [
          id,
          activity.title,
          activity.date || '',
          activity.fromDate || activity.date || '',
          activity.toDate || '',
          activity.timings || '',
          activity.venue || '',
          activity.description || '',
          images
        ]
      );
      return mapActivityRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createActivity error:', e.message);
    }
  }
  const items = await readJsonFile('activities.json', []);
  const newItem = { id, ...activity, images: activity.images || [] };
  items.push(newItem);
  await writeJsonFile('activities.json', items);
  return newItem;
}

async function updateActivity(id, activity) {
  const images = Array.isArray(activity.images) ? JSON.stringify(activity.images) : undefined;
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `UPDATE activities 
         SET title = COALESCE($1, title),
             date = COALESCE($2, date),
             from_date = COALESCE($3, from_date),
             to_date = COALESCE($4, to_date),
             timings = COALESCE($5, timings),
             venue = COALESCE($6, venue),
             description = COALESCE($7, description),
             images = COALESCE($8::jsonb, images)
         WHERE id = $9
         RETURNING *`,
        [
          activity.title,
          activity.date,
          activity.fromDate,
          activity.toDate,
          activity.timings,
          activity.venue,
          activity.description,
          images,
          id.toString()
        ]
      );
      if (res.rows.length > 0) return mapActivityRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateActivity error:', e.message);
    }
  }
  const items = await readJsonFile('activities.json', []);
  const idx = items.findIndex(i => i.id == id);
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...activity };
    await writeJsonFile('activities.json', items);
    return items[idx];
  }
  return null;
}

async function deleteActivity(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM activities WHERE id = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteActivity error:', e.message);
    }
  }
  const items = await readJsonFile('activities.json', []);
  const filtered = items.filter(i => i.id != id);
  await writeJsonFile('activities.json', filtered);
  return true;
}

// =============================================================================
// 3. ANNOUNCEMENTS
// =============================================================================

function mapAnnouncementRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    fromDate: row.from_date,
    toDate: row.to_date,
    timings: row.timings || '',
    venue: row.venue || '',
    priority: row.priority || 'General',
    isPinned: Boolean(row.is_pinned),
    isPublished: row.is_published !== false,
    description: row.description,
    images: Array.isArray(row.images) ? row.images : []
  };
}

async function getAnnouncements() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM announcements ORDER BY is_pinned DESC, created_at DESC');
      return res.rows.map(mapAnnouncementRow);
    } catch (e) {
      console.warn('Postgres getAnnouncements error:', e.message);
    }
  }
  return await readJsonFile('announcements.json', []);
}

async function createAnnouncement(announcement) {
  const id = announcement.id ? announcement.id.toString() : Date.now().toString();
  const images = Array.isArray(announcement.images) ? JSON.stringify(announcement.images) : '[]';
  const priority = announcement.priority || 'General';
  const isPinned = Boolean(announcement.isPinned);
  const isPublished = announcement.isPublished !== false;

  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO announcements (id, title, date, from_date, to_date, timings, venue, priority, is_pinned, is_published, description, images)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb)
         RETURNING *`,
        [
          id,
          announcement.title,
          announcement.date || '',
          announcement.fromDate || announcement.date || '',
          announcement.toDate || '',
          announcement.timings || '',
          announcement.venue || '',
          priority,
          isPinned,
          isPublished,
          announcement.description || '',
          images
        ]
      );
      return mapAnnouncementRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createAnnouncement error:', e.message);
    }
  }
  const items = await readJsonFile('announcements.json', []);
  const newItem = {
    id,
    ...announcement,
    priority,
    isPinned,
    isPublished,
    images: announcement.images || []
  };
  items.push(newItem);
  await writeJsonFile('announcements.json', items);
  return newItem;
}

async function updateAnnouncement(id, announcement) {
  const images = Array.isArray(announcement.images) ? JSON.stringify(announcement.images) : undefined;
  const isPinned = announcement.isPinned !== undefined ? Boolean(announcement.isPinned) : undefined;
  const isPublished = announcement.isPublished !== undefined ? Boolean(announcement.isPublished) : undefined;

  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `UPDATE announcements 
         SET title = COALESCE($1, title),
             date = COALESCE($2, date),
             from_date = COALESCE($3, from_date),
             to_date = COALESCE($4, to_date),
             timings = COALESCE($5, timings),
             venue = COALESCE($6, venue),
             priority = COALESCE($7, priority),
             is_pinned = COALESCE($8, is_pinned),
             is_published = COALESCE($9, is_published),
             description = COALESCE($10, description),
             images = COALESCE($11::jsonb, images)
         WHERE id = $12
         RETURNING *`,
        [
          announcement.title,
          announcement.date,
          announcement.fromDate,
          announcement.toDate,
          announcement.timings,
          announcement.venue,
          announcement.priority,
          isPinned,
          isPublished,
          announcement.description,
          images,
          id.toString()
        ]
      );
      if (res.rows.length > 0) return mapAnnouncementRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateAnnouncement error:', e.message);
    }
  }
  const items = await readJsonFile('announcements.json', []);
  const idx = items.findIndex(i => i.id == id);
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...announcement };
    await writeJsonFile('announcements.json', items);
    return items[idx];
  }
  return null;
}

async function deleteAnnouncement(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM announcements WHERE id = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteAnnouncement error:', e.message);
    }
  }
  const items = await readJsonFile('announcements.json', []);
  const filtered = items.filter(i => i.id != id);
  await writeJsonFile('announcements.json', filtered);
  return true;
}

// =============================================================================
// 4. BANNER IMAGES
// =============================================================================

function mapBannerRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    images: Array.isArray(row.images) ? row.images : [],
    date: row.date
  };
}

async function getBannerImages() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM banner_images ORDER BY created_at DESC');
      return res.rows.map(mapBannerRow);
    } catch (e) {
      console.warn('Postgres getBannerImages error:', e.message);
    }
  }
  return await readJsonFile('banner-images.json', []);
}

async function createBannerImage(banner) {
  const id = banner.id ? banner.id.toString() : Date.now().toString();
  const images = Array.isArray(banner.images) ? JSON.stringify(banner.images) : '[]';

  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO banner_images (id, title, description, images, date)
         VALUES ($1, $2, $3, $4::jsonb, $5)
         RETURNING *`,
        [id, banner.title || '', banner.description || '', images, banner.date || '']
      );
      return mapBannerRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createBannerImage error:', e.message);
    }
  }
  const items = await readJsonFile('banner-images.json', []);
  const newItem = { id, ...banner, images: banner.images || [] };
  items.push(newItem);
  await writeJsonFile('banner-images.json', items);
  return newItem;
}

async function updateBannerImage(id, banner) {
  const images = Array.isArray(banner.images) ? JSON.stringify(banner.images) : undefined;
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `UPDATE banner_images 
         SET title = COALESCE($1, title),
             description = COALESCE($2, description),
             images = COALESCE($3::jsonb, images),
             date = COALESCE($4, date)
         WHERE id = $5
         RETURNING *`,
        [banner.title, banner.description, images, banner.date, id.toString()]
      );
      if (res.rows.length > 0) return mapBannerRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateBannerImage error:', e.message);
    }
  }
  const items = await readJsonFile('banner-images.json', []);
  const idx = items.findIndex(i => i.id == id);
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...banner };
    await writeJsonFile('banner-images.json', items);
    return items[idx];
  }
  return null;
}

async function deleteBannerImage(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM banner_images WHERE id = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteBannerImage error:', e.message);
    }
  }
  const items = await readJsonFile('banner-images.json', []);
  const filtered = items.filter(i => i.id != id);
  await writeJsonFile('banner-images.json', filtered);
  return true;
}

// =============================================================================
// 5. CONTACT MESSAGES
// =============================================================================

function mapContactRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    createdAt: row.created_at
  };
}

async function getContactMessages() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
      return res.rows.map(mapContactRow);
    } catch (e) {
      console.warn('Postgres getContactMessages error:', e.message);
    }
  }
  return await readJsonFile('contact.json', []);
}

async function createContactMessage(contact) {
  const id = contact.id ? contact.id.toString() : Date.now().toString();
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO contact_messages (id, name, email, message, created_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
         RETURNING *`,
        [id, contact.name, contact.email, contact.message]
      );
      return mapContactRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createContactMessage error:', e.message);
    }
  }
  const items = await readJsonFile('contact.json', []);
  const newItem = { id, ...contact, createdAt: new Date().toISOString() };
  items.push(newItem);
  await writeJsonFile('contact.json', items);
  return newItem;
}

async function deleteContactMessage(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM contact_messages WHERE id = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteContactMessage error:', e.message);
    }
  }
  const items = await readJsonFile('contact.json', []);
  const filtered = items.filter(i => i.id != id);
  await writeJsonFile('contact.json', filtered);
  return true;
}

// =============================================================================
// 6. DONATIONS
// =============================================================================

function mapDonationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    donorName: row.donor_name,
    amount: parseFloat(row.amount) || 0,
    purpose: row.purpose,
    paymentMethod: row.payment_method,
    phone: row.phone,
    email: row.email,
    address: row.address,
    date: row.date,
    status: row.status,
    receiptNumber: row.receipt_number,
    transactionId: row.transaction_id,
    cashReceiptNumber: row.cash_receipt_number,
    paymentDate: row.payment_date,
    amountReceived: row.amount_received !== null && row.amount_received !== undefined ? parseFloat(row.amount_received) : undefined,
    receivedBy: row.received_by,
    remarks: row.remarks,
    approvedBy: row.approved_by,
    approvedAt: row.approved_at,
    createdAt: row.created_at
  };
}

async function getDonations() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM donations ORDER BY date DESC, created_at DESC');
      return res.rows.map(mapDonationRow);
    } catch (e) {
      console.warn('Postgres getDonations error:', e.message);
    }
  }
  return await readJsonFile('donations.json', []);
}

async function isCashReceiptUnique(cashReceiptNumber, excludeId = null) {
  if (!cashReceiptNumber || !cashReceiptNumber.trim()) return true;
  const cleanReceipt = cashReceiptNumber.trim().toLowerCase();

  if (db.isPgConnected()) {
    try {
      let queryText = 'SELECT id FROM donations WHERE LOWER(TRIM(cash_receipt_number)) = $1';
      const params = [cleanReceipt];
      if (excludeId) {
        queryText += ' AND id != $2';
        params.push(excludeId.toString());
      }
      const res = await db.query(queryText, params);
      return res.rows.length === 0;
    } catch (e) {
      console.warn('Postgres isCashReceiptUnique check error:', e.message);
    }
  }

  const items = await readJsonFile('donations.json', []);
  const match = items.find(d => 
    d.cashReceiptNumber && 
    d.cashReceiptNumber.toString().trim().toLowerCase() === cleanReceipt &&
    (!excludeId || d.id.toString() !== excludeId.toString())
  );
  return !match;
}

async function isTransactionIdUnique(transactionId, excludeId = null) {
  if (!transactionId || !transactionId.trim()) return true;
  const cleanTxn = transactionId.trim().toLowerCase();

  if (db.isPgConnected()) {
    try {
      let queryText = 'SELECT id FROM donations WHERE LOWER(TRIM(transaction_id)) = $1';
      const params = [cleanTxn];
      if (excludeId) {
        queryText += ' AND id != $2';
        params.push(excludeId.toString());
      }
      const res = await db.query(queryText, params);
      return res.rows.length === 0;
    } catch (e) {
      console.warn('Postgres isTransactionIdUnique check error:', e.message);
    }
  }

  const items = await readJsonFile('donations.json', []);
  const match = items.find(d => 
    d.transactionId && 
    d.transactionId.toString().trim().toLowerCase() === cleanTxn &&
    (!excludeId || d.id.toString() !== excludeId.toString())
  );
  return !match;
}

async function createDonation(donation) {
  const id = donation.id ? donation.id.toString() : `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const receiptNumber = donation.receiptNumber || null;
  const date = donation.date || new Date().toISOString().split('T')[0];
  const paymentMethod = donation.paymentMethod || donation.payment_method || 'UPI Payment';
  const amount = parseFloat(donation.amount) || 0;
  const amountReceived = donation.amountReceived !== undefined ? parseFloat(donation.amountReceived) : amount;
  const paymentDate = donation.paymentDate || date;
  const cashReceiptNumber = donation.cashReceiptNumber ? donation.cashReceiptNumber.toString().trim() : null;
  const transactionId = donation.transactionId ? donation.transactionId.toString().trim() : null;
  const receivedBy = donation.receivedBy ? donation.receivedBy.toString().trim() : null;
  const remarks = donation.remarks ? donation.remarks.toString().trim() : null;
  const status = donation.status || 'pending';

  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO donations (
          id, donor_name, amount, purpose, payment_method, 
          phone, email, address, date, status, receipt_number,
          transaction_id, cash_receipt_number, payment_date, amount_received,
          received_by, remarks, approved_by, approved_at, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, CURRENT_TIMESTAMP)
        RETURNING *`,
        [
          id,
          donation.donorName || donation.donor_name || 'Anonymous Devotee',
          amount,
          donation.purpose || 'General Donation',
          paymentMethod,
          donation.phone || '',
          donation.email || '',
          donation.address || '',
          date,
          status,
          receiptNumber,
          transactionId,
          cashReceiptNumber,
          paymentDate,
          amountReceived,
          receivedBy,
          remarks,
          donation.approvedBy || null,
          donation.approvedAt || null
        ]
      );
      return mapDonationRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createDonation error, falling back to JSON:', e.message);
    }
  }

  const items = await readJsonFile('donations.json', []);
  const newItem = {
    id,
    donorName: donation.donorName || 'Anonymous Devotee',
    amount,
    purpose: donation.purpose || 'General Donation',
    paymentMethod,
    phone: donation.phone || '',
    email: donation.email || '',
    address: donation.address || '',
    date,
    status,
    receiptNumber,
    transactionId,
    cashReceiptNumber,
    paymentDate,
    amountReceived,
    receivedBy,
    remarks,
    approvedBy: donation.approvedBy || null,
    approvedAt: donation.approvedAt || null,
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  await writeJsonFile('donations.json', items);
  return newItem;
}

async function updateDonation(id, donation) {
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `UPDATE donations
         SET donor_name = COALESCE($1, donor_name),
             amount = COALESCE($2, amount),
             purpose = COALESCE($3, purpose),
             payment_method = COALESCE($4, payment_method),
             phone = COALESCE($5, phone),
             email = COALESCE($6, email),
             address = COALESCE($7, address),
             date = COALESCE($8, date),
             status = COALESCE($9, status),
             receipt_number = COALESCE($10, receipt_number),
             transaction_id = COALESCE($11, transaction_id),
             cash_receipt_number = COALESCE($12, cash_receipt_number),
             payment_date = COALESCE($13, payment_date),
             amount_received = COALESCE($14, amount_received),
             received_by = COALESCE($15, received_by),
             remarks = COALESCE($16, remarks),
             approved_by = COALESCE($17, approved_by),
             approved_at = COALESCE($18, approved_at)
         WHERE id = $19
         RETURNING *`,
        [
          donation.donorName,
          donation.amount !== undefined ? parseFloat(donation.amount) : undefined,
          donation.purpose,
          donation.paymentMethod,
          donation.phone,
          donation.email,
          donation.address,
          donation.date,
          donation.status,
          donation.receiptNumber,
          donation.transactionId,
          donation.cashReceiptNumber,
          donation.paymentDate,
          donation.amountReceived !== undefined ? parseFloat(donation.amountReceived) : undefined,
          donation.receivedBy,
          donation.remarks,
          donation.approvedBy,
          donation.approvedAt,
          id.toString()
        ]
      );
      if (res.rows.length > 0) return mapDonationRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateDonation error:', e.message);
    }
  }
  const items = await readJsonFile('donations.json', []);
  const idx = items.findIndex(i => i.id == id);
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...donation };
    await writeJsonFile('donations.json', items);
    return items[idx];
  }
  return null;
}

async function deleteDonation(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM donations WHERE id = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteDonation error:', e.message);
    }
  }
  const items = await readJsonFile('donations.json', []);
  const filtered = items.filter(i => i.id != id);
  await writeJsonFile('donations.json', filtered);
  return true;
}

// =============================================================================
// 7. EXPENSES
// =============================================================================

function mapExpenseRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    amount: parseFloat(row.amount) || 0,
    category: row.category,
    date: row.date,
    description: row.description,
    createdAt: row.created_at
  };
}

async function getExpenses() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM expenses ORDER BY date DESC, created_at DESC');
      return res.rows.map(mapExpenseRow);
    } catch (e) {
      console.warn('Postgres getExpenses error:', e.message);
    }
  }
  return await readJsonFile('expenses.json', []);
}

async function createExpense(expense) {
  const id = expense.id ? expense.id.toString() : `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const date = expense.date || new Date().toISOString().split('T')[0];

  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO expenses (id, title, amount, category, date, description, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
         RETURNING *`,
        [
          id,
          expense.title,
          parseFloat(expense.amount) || 0,
          expense.category || 'General Expense',
          date,
          expense.description || ''
        ]
      );
      return mapExpenseRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createExpense error:', e.message);
    }
  }
  const items = await readJsonFile('expenses.json', []);
  const newItem = {
    id,
    title: expense.title,
    amount: parseFloat(expense.amount) || 0,
    category: expense.category || 'General Expense',
    date,
    description: expense.description || '',
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  await writeJsonFile('expenses.json', items);
  return newItem;
}

async function updateExpense(id, expense) {
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `UPDATE expenses
         SET title = COALESCE($1, title),
             amount = COALESCE($2, amount),
             category = COALESCE($3, category),
             date = COALESCE($4, date),
             description = COALESCE($5, description)
         WHERE id = $6
         RETURNING *`,
        [
          expense.title,
          expense.amount !== undefined ? parseFloat(expense.amount) : undefined,
          expense.category,
          expense.date,
          expense.description,
          id.toString()
        ]
      );
      if (res.rows.length > 0) return mapExpenseRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateExpense error:', e.message);
    }
  }
  const items = await readJsonFile('expenses.json', []);
  const idx = items.findIndex(i => i.id == id);
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...expense };
    await writeJsonFile('expenses.json', items);
    return items[idx];
  }
  return null;
}

async function deleteExpense(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM expenses WHERE id = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteExpense error:', e.message);
    }
  }
  const items = await readJsonFile('expenses.json', []);
  const filtered = items.filter(i => i.id != id);
  await writeJsonFile('expenses.json', filtered);
  return true;
}

// =============================================================================
// 8. INCOME
// =============================================================================

function mapIncomeRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    amount: parseFloat(row.amount) || 0,
    category: row.category,
    date: row.date,
    description: row.description,
    createdAt: row.created_at
  };
}

async function getIncome() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM income ORDER BY date DESC, created_at DESC');
      return res.rows.map(mapIncomeRow);
    } catch (e) {
      console.warn('Postgres getIncome error:', e.message);
    }
  }
  return await readJsonFile('income.json', []);
}

async function createIncome(item) {
  const id = item.id ? item.id.toString() : `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const date = item.date || new Date().toISOString().split('T')[0];

  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO income (id, title, amount, category, date, description, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
         RETURNING *`,
        [
          id,
          item.title,
          parseFloat(item.amount) || 0,
          item.category || 'Donation',
          date,
          item.description || ''
        ]
      );
      return mapIncomeRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createIncome error:', e.message);
    }
  }
  const items = await readJsonFile('income.json', []);
  const newItem = {
    id,
    title: item.title,
    amount: parseFloat(item.amount) || 0,
    category: item.category || 'Donation',
    date,
    description: item.description || '',
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  await writeJsonFile('income.json', items);
  return newItem;
}

async function updateIncome(id, item) {
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `UPDATE income
         SET title = COALESCE($1, title),
             amount = COALESCE($2, amount),
             category = COALESCE($3, category),
             date = COALESCE($4, date),
             description = COALESCE($5, description)
         WHERE id = $6
         RETURNING *`,
        [
          item.title,
          item.amount !== undefined ? parseFloat(item.amount) : undefined,
          item.category,
          item.date,
          item.description,
          id.toString()
        ]
      );
      if (res.rows.length > 0) return mapIncomeRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateIncome error:', e.message);
    }
  }
  const items = await readJsonFile('income.json', []);
  const idx = items.findIndex(i => i.id == id);
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...item };
    await writeJsonFile('income.json', items);
    return items[idx];
  }
  return null;
}

async function deleteIncome(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM income WHERE id = $1', [id.toString()]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteIncome error:', e.message);
    }
  }
  const items = await readJsonFile('income.json', []);
  const filtered = items.filter(i => i.id != id);
  await writeJsonFile('income.json', filtered);
  return true;
}

// =============================================================================
// 9. SETTINGS
// =============================================================================

function mapSettingsRow(row) {
  if (!row) return {};
  return {
    heroBackground: row.hero_background || '/assets/hero_1755600941771.jpg',
    customCSS: row.custom_css || '',
    siteTitle: row.site_title || 'Kolar Sringeri SriShankara Mutt',
    siteSubtitle: row.site_subtitle || 'Spiritual Heritage & Cultural Activities',
    theme: row.theme || 'traditional',
    omLogo: row.om_logo || ''
  };
}

async function getSettings() {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM settings WHERE id = 1 LIMIT 1');
      if (res.rows.length > 0) return mapSettingsRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres getSettings error:', e.message);
    }
  }
  return await readJsonFile('settings.json', {
    heroBackground: '/assets/hero_1755600941771.jpg',
    customCSS: '',
    siteTitle: 'Kolar Sringeri SriShankara Mutt',
    siteSubtitle: 'Spiritual Heritage & Cultural Activities',
    theme: 'traditional'
  });
}

async function updateSettings(settings) {
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO settings (id, hero_background, custom_css, site_title, site_subtitle, theme, om_logo, updated_at)
         VALUES (1, $1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
         ON CONFLICT (id) DO UPDATE
         SET hero_background = COALESCE($1, settings.hero_background),
             custom_css = COALESCE($2, settings.custom_css),
             site_title = COALESCE($3, settings.site_title),
             site_subtitle = COALESCE($4, settings.site_subtitle),
             theme = COALESCE($5, settings.theme),
             om_logo = COALESCE($6, settings.om_logo),
             updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [
          settings.heroBackground,
          settings.customCSS,
          settings.siteTitle,
          settings.siteSubtitle,
          settings.theme,
          settings.omLogo
        ]
      );
      if (res.rows.length > 0) return mapSettingsRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateSettings error:', e.message);
    }
  }
  const current = await getSettings();
  const updated = { ...current, ...settings };
  await writeJsonFile('settings.json', updated);
  return updated;
}

// =============================================================================
// 10. SEVAS (Dynamic Seva Catalog Management)
// =============================================================================
const DEFAULT_SEVAS = [
  {
    id: 'archana-ashtottara',
    name: 'Archana & Ashtottara Seva',
    nameKannada: 'ಅರ್ಚನೆ ಮತ್ತು ಅಷ್ಟೋತ್ತರ ಸೇವೆ',
    category: 'Daily & Nitya Sevas',
    description: 'Daily Vedic chanting and personal Sankalpam performed in the devotee’s name and Gothram.',
    details: 'Performed daily during morning and evening worship.',
    amount: 101,
    purpose: 'Spiritual Programs',
    schedule: 'Daily · Morning & Evening',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 1
  },
  {
    id: 'panchamrita-abhisheka',
    name: 'Panchamrita Abhisheka',
    nameKannada: 'ಪಂಚಾಮೃತ ಅಭಿಷೇಕ',
    category: 'Daily & Nitya Sevas',
    description: 'Sacred five-nectar abhisheka offered to Sri Sharadamba and Sri Chandramoulishwara Swamy.',
    details: 'Includes Sankalpam, Panchamrita Abhisheka, and Prasada.',
    amount: 501,
    purpose: 'Spiritual Programs',
    schedule: 'Daily · 08:30 AM',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 2
  },
  {
    id: 'friday-alankara',
    name: 'Friday Special Alankara & Kumkumarchana',
    nameKannada: 'ಶುಕ್ರವಾರ ವಿಶೇಷ ಅಲಂಕಾರ ಮತ್ತು ಕುಂಕುಮಾರ್ಚನೆ',
    category: 'Daily & Nitya Sevas',
    description: 'Traditional floral alankara, Lalita Sahasranama kumkumarchana, and evening Maha Mangalarathi.',
    details: 'Special Friday Devi worship at the Sannidhi.',
    amount: 1001,
    purpose: 'Spiritual Programs',
    schedule: 'Every Friday · 06:30 PM',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 3
  },
  {
    id: 'annadanam-seva',
    name: 'Annadanam Prasada Seva',
    nameKannada: 'ನಿತ್ಯ ಅನ್ನದಾನ ಪ್ರಸಾದ ಸೇವೆ',
    category: 'Annadanam & Vidya',
    description: 'Sponsor sanctified afternoon Anna Prasadam for visiting pilgrims, devotees, and Vedic students.',
    details: 'Supports daily Anna Prasadam distribution at the Mutt.',
    amount: 2501,
    purpose: 'Annadanam Seva',
    schedule: 'Daily · 12:30 PM',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 4
  },
  {
    id: 'veda-pathashala',
    name: 'Veda Pathashala & Vidya Dana',
    nameKannada: 'ವೇದ ಪಾಠಶಾಲೆ ಹಾಗೂ ವಿದ್ಯಾದಾನ',
    category: 'Annadanam & Vidya',
    description: 'Support residential Vedic scholars, Sanskrit classes, and preservation of classical Advaita traditions.',
    details: 'Directly funds Vedic scholars and Sanskrit education.',
    amount: 5001,
    purpose: 'Educational Activities',
    schedule: 'Ongoing Patronage',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 5
  },
  {
    id: 'general-kanike',
    name: 'Sarva Seva / General Kanike',
    nameKannada: 'ಸರ್ವ ಸೇವೆ / ಸಾಮಾನ್ಯ ಕಾಣಿಕೆ',
    category: 'Annadanam & Vidya',
    description: 'Sincere voluntary offering towards daily temple worship, community welfare, and religious initiatives.',
    details: 'General offering towards Mutt activities and welfare.',
    amount: 501,
    purpose: 'General Donation',
    schedule: 'All Days',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 6
  },
  {
    id: 'festival-utsava',
    name: 'Shankara Jayanti & Navaratri Utsava Seva',
    nameKannada: 'ಶಂಕರ ಜಯಂತಿ ಮತ್ತು ನವರಾತ್ರಿ ಉತ್ಸವ ಸೇವೆ',
    category: 'Festivals & Temple Upkeep',
    description: 'Participate in special Rudrabhisheka, Chandi Homa, and cultural programmes during major festivals.',
    details: 'Includes festival Sankalpam during annual Utsavas.',
    amount: 5001,
    purpose: 'Special Ceremonies',
    schedule: 'Festival Days',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 7
  },
  {
    id: 'temple-upkeep',
    name: 'Jeernoddhara & Temple Upkeep Fund',
    nameKannada: 'ಜೀರ್ಣೋದ್ಧಾರ ಮತ್ತು ಮಠದ ನಿರ್ವಹಣಾ ನಿಧಿ',
    category: 'Festivals & Temple Upkeep',
    description: 'Contribute towards sacred shrine preservation, oil lamps, and peaceful pilgrim amenities at the Mutt.',
    details: 'Supports long-term temple restoration and upkeep.',
    amount: 10001,
    purpose: 'Temple Maintenance',
    schedule: 'Permanent Upkeep Fund',
    image: '',
    isAvailable: true,
    isPublished: true,
    sortOrder: 8
  }
];

function mapSevaRow(row) {
  return {
    id: row.id,
    name: row.name,
    nameKannada: row.name_kannada || '',
    category: row.category || 'Daily & Nitya Sevas',
    description: row.description || '',
    details: row.details || '',
    amount: parseFloat(row.amount) || 0,
    purpose: row.purpose || 'General Donation',
    schedule: row.schedule || '',
    image: row.image || '',
    isAvailable: row.is_available !== false,
    isPublished: row.is_published !== false,
    sortOrder: row.sort_order || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function ensureDefaultSevasSeeded() {
  if (db.isPgConnected()) {
    try {
      const countRes = await db.query('SELECT COUNT(*)::int AS cnt FROM sevas');
      if (countRes.rows[0].cnt === 0) {
        for (const s of DEFAULT_SEVAS) {
          await db.query(
            `INSERT INTO sevas (id, name, name_kannada, category, description, details, amount, purpose, schedule, image, is_available, is_published, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
             ON CONFLICT (id) DO NOTHING`,
            [s.id, s.name, s.nameKannada, s.category, s.description, s.details, s.amount, s.purpose, s.schedule, s.image, s.isAvailable, s.isPublished, s.sortOrder]
          );
        }
      }
      return;
    } catch (e) {
      console.warn('Postgres seed sevas notice:', e.message);
    }
  }
  const existing = await readJsonFile('sevas.json', null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    await writeJsonFile('sevas.json', DEFAULT_SEVAS);
  }
}

async function getSevas(options = {}) {
  await ensureDefaultSevasSeeded();
  const { publicOnly = false } = options;
  if (db.isPgConnected()) {
    try {
      const sql = publicOnly
        ? 'SELECT * FROM sevas WHERE COALESCE(is_published, TRUE) = TRUE ORDER BY sort_order ASC, created_at ASC'
        : 'SELECT * FROM sevas ORDER BY sort_order ASC, created_at ASC';
      const res = await db.query(sql);
      return res.rows.map(mapSevaRow);
    } catch (e) {
      console.warn('Postgres getSevas error, using JSON fallback:', e.message);
    }
  }
  const items = await readJsonFile('sevas.json', DEFAULT_SEVAS);
  const filtered = publicOnly ? items.filter((s) => s.isPublished !== false) : items;
  return filtered.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

async function createSeva(data) {
  const id = data.id || `seva-${Date.now()}`;
  const isAvailable = data.isAvailable !== undefined ? Boolean(data.isAvailable) : true;
  const isPublished = data.isPublished !== undefined ? Boolean(data.isPublished) : true;
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `INSERT INTO sevas (id, name, name_kannada, category, description, details, amount, purpose, schedule, image, is_available, is_published, sort_order, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         RETURNING *`,
        [
          id,
          data.name,
          data.nameKannada || '',
          data.category || 'Daily & Nitya Sevas',
          data.description || '',
          data.details || '',
          parseFloat(data.amount) || 0,
          data.purpose || 'General Donation',
          data.schedule || '',
          data.image || '',
          isAvailable,
          isPublished,
          parseInt(data.sortOrder || 0, 10)
        ]
      );
      return mapSevaRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createSeva error:', e.message);
    }
  }
  const items = await readJsonFile('sevas.json', DEFAULT_SEVAS);
  const newItem = {
    id,
    name: data.name,
    nameKannada: data.nameKannada || '',
    category: data.category || 'Daily & Nitya Sevas',
    description: data.description || '',
    details: data.details || '',
    amount: parseFloat(data.amount) || 0,
    purpose: data.purpose || 'General Donation',
    schedule: data.schedule || '',
    image: data.image || '',
    isAvailable,
    isPublished,
    sortOrder: parseInt(data.sortOrder || 0, 10),
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  await writeJsonFile('sevas.json', items);
  return newItem;
}

async function updateSeva(id, data) {
  if (db.isPgConnected()) {
    try {
      const res = await db.query(
        `UPDATE sevas
         SET name = COALESCE($1, name),
             name_kannada = COALESCE($2, name_kannada),
             category = COALESCE($3, category),
             description = COALESCE($4, description),
             details = COALESCE($5, details),
             amount = COALESCE($6, amount),
             purpose = COALESCE($7, purpose),
             schedule = COALESCE($8, schedule),
             image = COALESCE($9, image),
             is_available = COALESCE($10, is_available),
             is_published = COALESCE($11, is_published),
             sort_order = COALESCE($12, sort_order),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $13
         RETURNING *`,
        [
          data.name ?? null,
          data.nameKannada ?? null,
          data.category ?? null,
          data.description ?? null,
          data.details ?? null,
          data.amount !== undefined ? parseFloat(data.amount) : null,
          data.purpose ?? null,
          data.schedule ?? null,
          data.image ?? null,
          data.isAvailable !== undefined ? Boolean(data.isAvailable) : null,
          data.isPublished !== undefined ? Boolean(data.isPublished) : null,
          data.sortOrder !== undefined ? parseInt(data.sortOrder, 10) : null,
          id
        ]
      );
      if (res.rows.length > 0) return mapSevaRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateSeva error:', e.message);
    }
  }
  const items = await readJsonFile('sevas.json', DEFAULT_SEVAS);
  const idx = items.findIndex((s) => s.id === id);
  if (idx !== -1) {
    items[idx] = {
      ...items[idx],
      ...data,
      amount: data.amount !== undefined ? parseFloat(data.amount) : items[idx].amount,
      updatedAt: new Date().toISOString()
    };
    await writeJsonFile('sevas.json', items);
    return items[idx];
  }
  return null;
}

async function deleteSeva(id) {
  if (db.isPgConnected()) {
    try {
      await db.query('DELETE FROM sevas WHERE id = $1', [id]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteSeva error:', e.message);
    }
  }
  const items = await readJsonFile('sevas.json', DEFAULT_SEVAS);
  await writeJsonFile('sevas.json', items.filter((s) => s.id !== id));
  return true;
}

// =============================================================================
// 11. AUDIT LOGS
// =============================================================================
async function getAuditLogs(limit = 200) {
  if (db.isPgConnected()) {
    try {
      const res = await db.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT $1', [limit]);
      return res.rows.map((r) => ({
        id: r.id,
        actorUsername: r.actor_username,
        actorRole: r.actor_role,
        action: r.action,
        module: r.module,
        targetId: r.target_id,
        details: r.details,
        createdAt: r.created_at
      }));
    } catch (e) {
      console.warn('Postgres getAuditLogs error, using JSON fallback:', e.message);
    }
  }
  const logs = await readJsonFile('audit_logs.json', []);
  return logs.slice(0, limit);
}

async function createAuditLog(entry) {
  const id = `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const record = {
    id,
    actorUsername: entry.actorUsername || 'system',
    actorRole: entry.actorRole || 'admin',
    action: entry.action || 'ACTION',
    module: entry.module || 'system',
    targetId: entry.targetId ? String(entry.targetId) : '',
    details: entry.details || '',
    createdAt: new Date().toISOString()
  };
  if (db.isPgConnected()) {
    try {
      await db.query(
        `INSERT INTO audit_logs (id, actor_username, actor_role, action, module, target_id, details, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)`,
        [record.id, record.actorUsername, record.actorRole, record.action, record.module, record.targetId, record.details]
      );
      return record;
    } catch (e) {
      console.warn('Postgres createAuditLog error:', e.message);
    }
  }
  const logs = await readJsonFile('audit_logs.json', []);
  logs.unshift(record);
  await writeJsonFile('audit_logs.json', logs.slice(0, 500));
  return record;
}

// Bulk insert for Excel Import
async function bulkInsertRecords(type, records) {
  const inserted = [];
  for (const record of records) {
    if (type === 'income') {
      inserted.push(await createIncome(record));
    } else if (type === 'expense' || type === 'expenses') {
      inserted.push(await createExpense(record));
    } else if (type === 'donation' || type === 'donations') {
      inserted.push(await createDonation(record));
    }
  }
  return inserted;
}

// =============================================================================
// 11. MEDIA ALBUMS (Event-wise Photo & YouTube Video Gallery)
// =============================================================================

let mediaTableEnsured = false;
async function ensureMediaAlbumsTable() {
  if (mediaTableEnsured || !db.isPgConnected()) return;
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS media_albums (
        id VARCHAR(100) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(100) DEFAULT 'Religious Festivals',
        event_date VARCHAR(50),
        description TEXT,
        cover_image TEXT,
        photos JSONB DEFAULT '[]'::jsonb,
        youtube_videos JSONB DEFAULT '[]'::jsonb,
        display_order INT DEFAULT 0,
        is_published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    mediaTableEnsured = true;
  } catch (e) {
    console.warn('ensureMediaAlbumsTable warning:', e.message);
  }
}

function parseJsonArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapMediaAlbumRow(row) {
  if (!row) return null;
  const photos = parseJsonArray(row.photos);
  const youtubeVideos = parseJsonArray(row.youtube_videos);
  return {
    id: row.id,
    title: row.title || '',
    category: row.category || 'Religious Festivals',
    eventDate: row.event_date || '',
    description: row.description || '',
    coverImage: row.cover_image || (photos[0] && (photos[0].url || photos[0])) || (youtubeVideos[0] && youtubeVideos[0].thumbnail) || '',
    photos,
    youtubeVideos,
    displayOrder: Number.isFinite(Number(row.display_order)) ? Number(row.display_order) : 0,
    isPublished: row.is_published !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function sortMediaAlbums(list) {
  return [...list].sort((a, b) => {
    const orderDiff = (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0);
    if (orderDiff !== 0) return orderDiff;
    return new Date(b.eventDate || b.createdAt || 0) - new Date(a.eventDate || a.createdAt || 0);
  });
}

async function getMediaAlbums({ publishedOnly = false } = {}) {
  if (db.isPgConnected()) {
    try {
      await ensureMediaAlbumsTable();
      const query = publishedOnly
        ? 'SELECT * FROM media_albums WHERE is_published = TRUE ORDER BY display_order ASC, event_date DESC, created_at DESC'
        : 'SELECT * FROM media_albums ORDER BY display_order ASC, event_date DESC, created_at DESC';
      const res = await db.query(query);
      return res.rows.map(mapMediaAlbumRow);
    } catch (e) {
      console.warn('Postgres getMediaAlbums error:', e.message);
    }
  }
  const items = await readJsonFile('media-albums.json', []);
  const mapped = items.map((item) => ({
    ...item,
    photos: parseJsonArray(item.photos),
    youtubeVideos: parseJsonArray(item.youtubeVideos),
    displayOrder: Number.isFinite(Number(item.displayOrder)) ? Number(item.displayOrder) : 0,
    isPublished: item.isPublished !== false,
  }));
  const filtered = publishedOnly ? mapped.filter((a) => a.isPublished !== false) : mapped;
  return sortMediaAlbums(filtered);
}

async function getMediaAlbumById(id) {
  const albums = await getMediaAlbums({ publishedOnly: false });
  return albums.find((a) => String(a.id) === String(id)) || null;
}

async function createMediaAlbum(data) {
  const id = String(data.id || Date.now());
  const photos = parseJsonArray(data.photos);
  const youtubeVideos = parseJsonArray(data.youtubeVideos);
  const coverImage =
    data.coverImage ||
    (photos[0] && (photos[0].url || photos[0])) ||
    (youtubeVideos[0] && youtubeVideos[0].thumbnail) ||
    '';
  const record = {
    id,
    title: String(data.title || '').trim(),
    category: String(data.category || 'Religious Festivals').trim(),
    eventDate: String(data.eventDate || '').trim(),
    description: String(data.description || '').trim(),
    coverImage,
    photos,
    youtubeVideos,
    displayOrder: Number.isFinite(Number(data.displayOrder)) ? Number(data.displayOrder) : 0,
    isPublished: data.isPublished !== false && data.isPublished !== 'false',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (db.isPgConnected()) {
    try {
      await ensureMediaAlbumsTable();
      const res = await db.query(
        `INSERT INTO media_albums
          (id, title, category, event_date, description, cover_image, photos, youtube_videos, display_order, is_published)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10)
         RETURNING *`,
        [
          record.id,
          record.title,
          record.category,
          record.eventDate,
          record.description,
          record.coverImage,
          JSON.stringify(record.photos),
          JSON.stringify(record.youtubeVideos),
          record.displayOrder,
          record.isPublished,
        ]
      );
      return mapMediaAlbumRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres createMediaAlbum error:', e.message);
    }
  }

  const items = await readJsonFile('media-albums.json', []);
  items.push(record);
  await writeJsonFile('media-albums.json', items);
  return record;
}

async function updateMediaAlbum(id, data) {
  const existing = await getMediaAlbumById(id);
  if (!existing) return null;

  const photos = data.photos !== undefined ? parseJsonArray(data.photos) : existing.photos;
  const youtubeVideos = data.youtubeVideos !== undefined ? parseJsonArray(data.youtubeVideos) : existing.youtubeVideos;
  const coverImage =
    data.coverImage !== undefined
      ? data.coverImage
      : existing.coverImage ||
        (photos[0] && (photos[0].url || photos[0])) ||
        (youtubeVideos[0] && youtubeVideos[0].thumbnail) ||
        '';

  const updated = {
    ...existing,
    title: data.title !== undefined ? String(data.title).trim() : existing.title,
    category: data.category !== undefined ? String(data.category).trim() : existing.category,
    eventDate: data.eventDate !== undefined ? String(data.eventDate).trim() : existing.eventDate,
    description: data.description !== undefined ? String(data.description).trim() : existing.description,
    coverImage,
    photos,
    youtubeVideos,
    displayOrder: data.displayOrder !== undefined ? Number(data.displayOrder) || 0 : existing.displayOrder,
    isPublished: data.isPublished !== undefined ? (data.isPublished !== false && data.isPublished !== 'false') : existing.isPublished,
    updatedAt: new Date().toISOString(),
  };

  if (db.isPgConnected()) {
    try {
      await ensureMediaAlbumsTable();
      const res = await db.query(
        `UPDATE media_albums
         SET title = $2,
             category = $3,
             event_date = $4,
             description = $5,
             cover_image = $6,
             photos = $7::jsonb,
             youtube_videos = $8::jsonb,
             display_order = $9,
             is_published = $10,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1
         RETURNING *`,
        [
          String(id),
          updated.title,
          updated.category,
          updated.eventDate,
          updated.description,
          updated.coverImage,
          JSON.stringify(updated.photos),
          JSON.stringify(updated.youtubeVideos),
          updated.displayOrder,
          updated.isPublished,
        ]
      );
      if (res.rows.length > 0) return mapMediaAlbumRow(res.rows[0]);
    } catch (e) {
      console.warn('Postgres updateMediaAlbum error:', e.message);
    }
  }

  const items = await readJsonFile('media-albums.json', []);
  const idx = items.findIndex((a) => String(a.id) === String(id));
  if (idx !== -1) {
    items[idx] = updated;
    await writeJsonFile('media-albums.json', items);
    return updated;
  }
  return null;
}

async function deleteMediaAlbum(id) {
  if (db.isPgConnected()) {
    try {
      await ensureMediaAlbumsTable();
      await db.query('DELETE FROM media_albums WHERE id = $1', [String(id)]);
      return true;
    } catch (e) {
      console.warn('Postgres deleteMediaAlbum error:', e.message);
    }
  }
  const items = await readJsonFile('media-albums.json', []);
  const filtered = items.filter((a) => String(a.id) !== String(id));
  await writeJsonFile('media-albums.json', filtered);
  return true;
}

module.exports = {
  canUsePostgres,
  // Admins
  getAdmins,
  getAdminByUsername,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  // Activities
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  // Announcements
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  // Banner Images
  getBannerImages,
  createBannerImage,
  updateBannerImage,
  deleteBannerImage,
  // Contact
  getContactMessages,
  createContactMessage,
  deleteContactMessage,
  // Donations
  getDonations,
  createDonation,
  updateDonation,
  deleteDonation,
  isCashReceiptUnique,
  isTransactionIdUnique,
  // Expenses
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  // Income
  getIncome,
  createIncome,
  updateIncome,
  deleteIncome,
  // Settings
  getSettings,
  updateSettings,
  // Sevas
  getSevas,
  createSeva,
  updateSeva,
  deleteSeva,
  // Media Albums
  getMediaAlbums,
  getMediaAlbumById,
  createMediaAlbum,
  updateMediaAlbum,
  deleteMediaAlbum,
  // Audit Logs
  getAuditLogs,
  createAuditLog,
  // Bulk
  bulkInsertRecords
};
