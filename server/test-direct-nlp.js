// Import the nlp module directly
const nlp = require('./routes/nlp');

// Get the exports - we need to figure out how to call classifyAttack
// Let's check what's exported
console.log('NLP exports:', Object.keys(nlp));

// Try to find classifyAttack if it's available
if (nlp.classifyAttack) {
  console.log('classifyAttack found in exports');
} else {
  console.log('classifyAttack not directly exported');
}
