/**
 * Efficient Naive Bayes Attack Type Classifier
 * Lightweight ML model for cyber attack classification
 * No external ML dependencies - pure JavaScript implementation
 */

class AttackTypeClassifier {
  constructor() {
    this.model = null;
    this.vocabulary = new Set();
    this.attackTypes = [];
    this.isTrained = false;
  }

  /**
   * Tokenize and normalize text
   * @param {string} text - Input text
   * @returns {string[]} Array of tokens
   */
  tokenize(text) {
    if (!text || typeof text !== 'string') return [];
    
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Remove special characters
      .split(/\s+/)
      .filter(token => token.length > 2); // Filter tokens < 3 chars for efficiency
  }

  /**
   * Train classifier from incident data
   * @param {Array} incidents - Array of incident objects with description and crime_type
   */
  train(incidents) {
    if (!incidents || incidents.length === 0) {
      console.warn('[Classifier] No training data provided');
      return;
    }

    // Initialize model structure
    const model = {};
    const wordCounts = {};
    const docCount = {};
    const wordCountByType = {};

    // Get unique attack types
    this.attackTypes = [...new Set(incidents.map(inc => inc.crime_type || 'Unknown Attack'))];

    // Initialize counters
    this.attackTypes.forEach(type => {
      model[type] = {};
      docCount[type] = 0;
      wordCountByType[type] = 0;
    });

    // Count occurrences
    incidents.forEach(incident => {
      const type = incident.crime_type || 'Unknown Attack';
      const description = incident.description || '';
      const tokens = this.tokenize(description);

      docCount[type]++;
      
      tokens.forEach(token => {
        this.vocabulary.add(token);
        
        if (!model[type][token]) {
          model[type][token] = 0;
        }
        model[type][token]++;
        wordCountByType[type]++;
      });
    });

    // Convert counts to probabilities with Laplace smoothing
    const vocabSize = this.vocabulary.size;
    
    this.attackTypes.forEach(type => {
      const totalWords = wordCountByType[type] + vocabSize;
      
      // Convert word counts to log probabilities
      this.vocabulary.forEach(word => {
        const count = model[type][word] || 0;
        // Log probability to avoid underflow
        model[type][word] = Math.log((count + 1) / totalWords);
      });

      // Store document probability
      model[type]._docProb = Math.log(docCount[type] / incidents.length);
      model[type]._totalWords = totalWords;
    });

    this.model = model;
    this.isTrained = true;

    console.log(`[Classifier] Trained on ${incidents.length} incidents`);
    console.log(`[Classifier] Attack types: ${this.attackTypes.join(', ')}`);
    console.log(`[Classifier] Vocabulary size: ${vocabSize}`);
  }

  /**
   * Classify a description
   * @param {string} description - Description to classify
   * @returns {Object} { attackType, confidence, scores, tokens_analyzed }
   */
  classify(description) {
    if (!this.isTrained) {
      return {
        attackType: 'Unknown Attack',
        confidence: 0,
        scores: {},
        tokens_analyzed: 0,
        error: 'Classifier not trained'
      };
    }

    const tokens = this.tokenize(description);
    if (tokens.length === 0) {
      return {
        attackType: 'Unknown Attack',
        confidence: 0,
        scores: {},
        tokens_analyzed: 0
      };
    }

    // Calculate scores for each attack type
    const scores = {};
    let maxScore = -Infinity;
    let maxType = 'Unknown Attack';

    this.attackTypes.forEach(type => {
      let score = this.model[type]._docProb || 0;

      // Sum log probabilities of tokens
      tokens.forEach(token => {
        if (this.vocabulary.has(token)) {
          score += this.model[type][token] || 0;
        } else {
          // Unknown word penalty (Laplace smoothing)
          score += Math.log(1 / this.model[type]._totalWords);
        }
      });

      scores[type] = score;

      if (score > maxScore) {
        maxScore = score;
        maxType = type;
      }
    });

    // Convert log scores to confidence (0-1)
    const minScore = Math.min(...Object.values(scores));
    const maxPossible = Math.max(...Object.values(scores));
    const confidence = maxPossible !== minScore 
      ? Math.min(1, (maxScore - minScore) / (maxPossible - minScore))
      : 0.5;

    // Normalize scores to 0-100
    const normalizedScores = {};
    Object.entries(scores).forEach(([type, score]) => {
      normalizedScores[type] = Math.round(Math.max(0, Math.min(100, 
        ((score - minScore) / (maxPossible - minScore)) * 100
      )));
    });

    return {
      attackType: maxType,
      confidence: Math.round(confidence * 100),
      scores: normalizedScores,
      tokens_analyzed: tokens.length
    };
  }

  /**
   * Get top N predictions with scores
   * @param {string} description - Description to classify
   * @param {number} topN - Number of top predictions to return
   * @returns {Array} Array of {attackType, confidence} objects
   */
  classifyMultiple(description, topN = 3) {
    const result = this.classify(description);
    
    const predictions = this.attackTypes
      .map(type => ({
        attackType: type,
        score: result.scores[type] || 0
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topN)
      .map((pred, idx) => ({
        attackType: pred.attackType,
        confidence: Math.max(0, pred.score - (idx * 5)) // Decrease confidence for lower ranks
      }));

    return predictions;
  }

  /**
   * Get model statistics
   * @returns {Object} Model info
   */
  getStats() {
    if (!this.isTrained) {
      return { isTrained: false };
    }

    return {
      isTrained: true,
      attackTypes: this.attackTypes,
      vocabularySize: this.vocabulary.size,
      modelSize: Object.keys(this.model).length
    };
  }

  /**
   * Serialize model for storage
   * @returns {string} JSON string of model
   */
  serialize() {
    if (!this.isTrained) return null;

    const modelData = {
      model: this.model,
      vocabulary: Array.from(this.vocabulary),
      attackTypes: this.attackTypes,
      version: '1.0'
    };

    return JSON.stringify(modelData);
  }

  /**
   * Deserialize and load model
   * @param {string} modelJson - JSON string from serialize()
   */
  deserialize(modelJson) {
    try {
      const modelData = JSON.parse(modelJson);
      this.model = modelData.model;
      this.vocabulary = new Set(modelData.vocabulary);
      this.attackTypes = modelData.attackTypes;
      this.isTrained = true;
      console.log('[Classifier] Model loaded from cache');
    } catch (err) {
      console.error('[Classifier] Failed to deserialize model:', err.message);
    }
  }
}

module.exports = AttackTypeClassifier;
