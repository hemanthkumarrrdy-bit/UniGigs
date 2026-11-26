const db = require('../config/db');

async function getCategories(req, res) {
  try {
    const store = db.getStore();
    res.json({ success: true, categories: store.categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function getSkills(req, res) {
  try {
    const store = db.getStore();
    res.json({ success: true, skills: store.skills });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getCategories,
  getSkills
};
