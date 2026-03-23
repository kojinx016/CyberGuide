const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'incidents.json');

async function ensureDataFile() {
  try {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.promises.access(DATA_FILE);
    } catch (e) {
      await fs.promises.writeFile(DATA_FILE, JSON.stringify([], null, 2));
    }
  } catch (e) {
    console.warn('Could not ensure data file:', e.message);
  }
}

async function readFileIncidents() {
  await ensureDataFile();
  const raw = await fs.promises.readFile(DATA_FILE, 'utf8');
  try {
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}

async function saveFileIncident(payload) {
  const list = await readFileIncidents();
  const maxId = list.reduce((m, it) => (it.incident_id && it.incident_id > m ? it.incident_id : m), 0);
  const nextId = maxId + 1;
  const record = Object.assign({ incident_id: nextId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, payload);
  list.unshift(record);
  await fs.promises.writeFile(DATA_FILE, JSON.stringify(list, null, 2));
  return record;
}

async function findFileIncidentById(id) {
  const list = await readFileIncidents();
  return list.find(it => Number(it.incident_id) === Number(id)) || null;
}

async function updateFileIncident(id, updates) {
  const list = await readFileIncidents();
  const idx = list.findIndex(it => Number(it.incident_id) === Number(id));
  if (idx === -1) return null;
  const existing = list[idx];
  const updated = Object.assign({}, existing, updates, { updatedAt: new Date().toISOString() });
  list[idx] = updated;
  await fs.promises.writeFile(DATA_FILE, JSON.stringify(list, null, 2));
  return updated;
}

module.exports = {
  ensureDataFile,
  readFileIncidents,
  saveFileIncident,
  findFileIncidentById,
  updateFileIncident
};
