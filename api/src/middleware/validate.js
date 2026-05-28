// Validation helpers
module.exports = {
  validateDateOfBirth: (dob) => {
    if (!dob) return true;
    const d = new Date(dob);
    if (isNaN(d.getTime())) return false;
    if (d > new Date()) return false; // Can't be in future
    if (d < new Date(1900, 0, 1)) return false; // Reasonable lower bound
    return true;
  },

  validateWeight: (w) => {
    if (!w) return true;
    const n = parseFloat(w);
    return !isNaN(n) && n > 0 && n < 100; // 0-100 lbs is reasonable
  },

  validateGender: (g) => {
    return !g || ['male', 'female', 'other'].includes(g.toLowerCase());
  },

  validateFeedType: (ft) => {
    return ['BREAST', 'FORMULA', 'MIXED', 'SOLID'].includes(ft);
  },

  validateDiaperType: (dt) => {
    return ['WET', 'DIRTY', 'BOTH', 'DRY'].includes(dt);
  },

  validateNoteCategory: (nc) => {
    return ['QUESTION', 'SYMPTOM', 'MILESTONE', 'OBSERVATION'].includes(nc);
  },

  validateEmail: (e) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  },

  validatePassword: (p) => {
    // 8+ chars, 1+ digit, 1+ lowercase, 1+ uppercase
    return p.length >= 8 && /\d/.test(p) && /[a-z]/.test(p) && /[A-Z]/.test(p);
  },

  sanitizeString: (s, maxLen = 500) => {
    return s ? String(s).trim().slice(0, maxLen) : '';
  },
};
