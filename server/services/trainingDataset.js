const fs = require('fs');
const path = require('path');

const { toPythonModelLabel } = require('../constants/attackTypes');

const DATASET_PATH = path.join(__dirname, '..', 'models', 'ml_model', 'labeled_cyber_data.json');

const normalizeTrainingText = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const buildDedupKey = (text, label) => `${text.toLowerCase()}::${label.toLowerCase()}`;

async function readTrainingDataset() {
  const raw = await fs.promises.readFile(DATASET_PATH, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
}

async function appendTrainingExample({ description, attackType, source = 'runtime-feedback', confidence = 0 }) {
  const text = normalizeTrainingText(description);
  const label = toPythonModelLabel(attackType);

  if (text.length < 20) {
    return { added: false, reason: 'description-too-short' };
  }

  if (!label) {
    return { added: false, reason: 'unsupported-label' };
  }

  const dataset = await readTrainingDataset();
  const existingKeys = new Set(
    dataset
      .map((entry) => {
        const existingText = normalizeTrainingText(entry.text);
        const existingLabel = toPythonModelLabel(entry.label);
        return existingText && existingLabel ? buildDedupKey(existingText, existingLabel) : null;
      })
      .filter(Boolean)
  );

  const entryKey = buildDedupKey(text, label);
  if (existingKeys.has(entryKey)) {
    return { added: false, reason: 'duplicate', label };
  }

  dataset.push({
    text,
    label,
    source,
    confidence: Math.max(0, Math.min(100, Math.round(Number(confidence) || 0))),
    created_at: new Date().toISOString(),
  });

  await fs.promises.writeFile(DATASET_PATH, JSON.stringify(dataset, null, 2));

  return {
    added: true,
    label,
    datasetSize: dataset.length,
  };
}

module.exports = {
  appendTrainingExample,
  readTrainingDataset,
};