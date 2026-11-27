const db = require('../config/db');

async function getCategories(req, res) {
  try {
    const store = db.getStore();
    const categoriesWithCount = (store.categories || []).map(cat => {
      const count = (store.projects || []).filter(
        p => p.category_id === cat.id && p.status === 'Open'
      ).length;
      return {
        ...cat,
        project_count: count
      };
    });
    res.json({ success: true, categories: categoriesWithCount });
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
