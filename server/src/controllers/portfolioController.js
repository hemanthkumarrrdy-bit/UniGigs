const db = require('../config/db');

// 1. GET MY PORTFOLIO
async function getMyPortfolio(req, res) {
  try {
    const store = db.getStore();
    const items = store.portfolio_projects.filter(p => p.freelancer_id === req.user.id);
    res.json({ success: true, portfolio: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. ADD PORTFOLIO ITEM
async function addPortfolioItem(req, res) {
  try {
    const { title, description, technologies, project_url, image_url } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required.' });
    }

    const store = db.getStore();
    const finalImageUrl = req.file ? `/uploads/${req.file.filename}` : (image_url || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80');

    const newItem = {
      id: 'port-' + Date.now(),
      freelancer_id: req.user.id,
      title,
      description,
      image_url: finalImageUrl,
      technologies: technologies || '',
      project_url: project_url || '',
      created_at: new Date().toISOString()
    };

    store.portfolio_projects.push(newItem);
    db.saveLocalStore();

    res.status(201).json({
      success: true,
      message: 'Portfolio project added successfully!',
      portfolio: newItem
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. UPDATE PORTFOLIO ITEM
async function updatePortfolioItem(req, res) {
  try {
    const store = db.getStore();
    const item = store.portfolio_projects.find(p => p.id === req.params.id);

    if (!item) return res.status(404).json({ success: false, message: 'Portfolio item not found' });
    if (item.freelancer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { title, description, technologies, project_url, image_url } = req.body;
    if (title) item.title = title;
    if (description) item.description = description;
    if (technologies) item.technologies = technologies;
    if (project_url) item.project_url = project_url;
    if (req.file) item.image_url = `/uploads/${req.file.filename}`;
    else if (image_url) item.image_url = image_url;

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Portfolio item updated',
      portfolio: item
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. DELETE PORTFOLIO ITEM
async function deletePortfolioItem(req, res) {
  try {
    const store = db.getStore();
    const index = store.portfolio_projects.findIndex(p => p.id === req.params.id);

    if (index === -1) return res.status(404).json({ success: false, message: 'Portfolio item not found' });

    const item = store.portfolio_projects[index];
    if (item.freelancer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    store.portfolio_projects.splice(index, 1);
    db.saveLocalStore();

    res.json({ success: true, message: 'Portfolio item deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getMyPortfolio,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem
};
