// System Status Checker for KSM Temple Management System

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const remoteFlagIndex = args.findIndex(a => a === '--url' || a === '--remote');
const remoteBase = remoteFlagIndex !== -1 && args[remoteFlagIndex + 1]
  ? args[remoteFlagIndex + 1].replace(/\/+$/, '')
  : (args.includes('--aws') ? 'http://15.206.128.103' : null);

const API_BASE = remoteBase ? `${remoteBase}/api` : 'http://localhost:5000/api';
const FRONTEND_URL = remoteBase || 'http://localhost:3000';

function fetchJson(url) {
  return new Promise((resolve) => {
    const client = url.startsWith('https://') ? https : http;
    const req = client.get(url, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ statusCode: res.statusCode, data: null });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ statusCode: 0, error: err.message });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ statusCode: 0, timeout: true });
    });
  });
}

// Check if backend & database are running
async function checkBackend() {
  const healthRes = await fetchJson(`${API_BASE}/health`);
  if (healthRes.statusCode === 200 && healthRes.data) {
    const db = healthRes.data.database || {};
    return {
      status: '✅ Running',
      dbConnected: Boolean(db.connected),
      dbDetails: db.connected
        ? `✅ Connected (${db.details?.db_name || 'PostgreSQL'})`
        : `⚠️ Fallback JSON (${db.details || 'PostgreSQL offline'})`
    };
  }
  if (healthRes.timeout) {
    return { status: '⏰ Timeout', dbConnected: false, dbDetails: '❓ Unknown' };
  }
  if (healthRes.statusCode > 0) {
    return { status: `⚠️  HTTP ${healthRes.statusCode}`, dbConnected: false, dbDetails: '❓ Unknown' };
  }
  return { status: '❌ Not running', dbConnected: false, dbDetails: '❌ Unavailable' };
}

// Check if frontend is running
async function checkFrontend() {
  const res = await fetchJson(FRONTEND_URL);
  if (res.statusCode === 200) {
    return { status: '✅ Running' };
  }
  if (res.timeout) {
    return { status: '⏰ Timeout' };
  }
  if (res.statusCode > 0) {
    return { status: `⚠️  HTTP ${res.statusCode}` };
  }
  return { status: '❌ Not running' };
}

// Check data files
function checkDataFiles() {
  const dataDir = path.join(__dirname, 'backend', 'data');
  const requiredFiles = [
    'activities.json',
    'announcements.json',
    'contact.json',
    'donations.json',
    'income.json',
    'expenses.json',
    'banner-images.json',
    'settings.json',
    'admins.json'
  ];

  const results = [];

  requiredFiles.forEach(file => {
    const filePath = path.join(dataDir, file);
    if (fs.existsSync(filePath)) {
      try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        const isValid = Array.isArray(data) || typeof data === 'object';
        results.push({
          file,
          status: isValid ? '✅ Valid' : '⚠️  Invalid format',
          size: fs.statSync(filePath).size
        });
      } catch (error) {
        results.push({
          file,
          status: '❌ Corrupted',
          size: 0
        });
      }
    } else {
      results.push({
        file,
        status: '❌ Missing',
        size: 0
      });
    }
  });

  return results;
}

// Main status check
async function checkSystemStatus() {
  console.log(`🏛️ KSM Temple Management System - Status Check (${remoteBase ? 'AWS/Remote' : 'Local'})\n`);

  console.log(`📊 Checking Backend Server (${API_BASE})...`);
  const backendStatus = await checkBackend();
  console.log(`   Backend API: ${backendStatus.status}`);
  console.log(`   PostgreSQL:  ${backendStatus.dbDetails}\n`);

  console.log(`🌐 Checking Frontend Server (${FRONTEND_URL})...`);
  const frontendStatus = await checkFrontend();
  console.log(`   Frontend:    ${frontendStatus.status}\n`);

  console.log('📁 Checking Local JSON Data Files...');
  const dataFiles = checkDataFiles();
  dataFiles.forEach(file => {
    console.log(`   ${file.file}: ${file.status} (${file.size} bytes)`);
  });

  console.log('\n📋 Summary:');
  const backendOk = backendStatus.status.includes('✅');
  const frontendOk = frontendStatus.status.includes('✅');
  const dataOk = dataFiles.every(f => f.status.includes('✅'));

  if (backendOk && frontendOk && dataOk) {
    console.log('✅ All systems operational!');
    console.log('\n📍 Access Points:');
    console.log(`   Frontend:    ${FRONTEND_URL}`);
    console.log(`   Backend API: ${API_BASE}`);
    console.log(`   Admin Panel: ${FRONTEND_URL}/admin`);
  } else {
    console.log('⚠️  Some issues detected. Please check the details above.');
    if (!backendOk) console.log('   - Backend server is not reachable');
    if (!frontendOk) console.log('   - Frontend server is not reachable');
    if (!dataOk) console.log('   - Check backend/data/*.json files');
  }
}

// Run status check
checkSystemStatus().catch(console.error);
