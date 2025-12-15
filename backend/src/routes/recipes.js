const express = require('express');
const { query } = require('../db');
const auth = require('../middleware/auth');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const axios = require('axios');

cloudinary.config({ url: process.env.CLOUDINARY_URL || '' });

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

/**
 * Helper - safely parse JSON if possible.
 * - If val is an object/array already, return it.
 * - If val is a JSON string, parse and return result.
 * - Otherwise return fallback.
 */
function safeParseMaybeJSON(val, fallback = null) {
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'object') return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch (err) {
      // not valid JSON: return fallback
      return fallback;
    }
  }
  return fallback;
}

/**
 * GET /api/recipes
 * Query params supported: q (search title), tag, userId
 */
router.get('/', async (req, res) => {
  try {
    const { q, tag, userId } = req.query;

    let sql = `
      SELECT r.*, u.email as userEmail, u.name as userName
      FROM recipes r
      JOIN users u ON r.userId = u.id
    `;

    const conditions = [];
    const params = [];

    if (userId) {
      conditions.push('r.userId = ?');
      params.push(Number(userId));
    }

    if (q) {
      conditions.push('r.title LIKE ?');
      params.push(`%${q}%`);
    }

    if (tag) {
      conditions.push('JSON_CONTAINS(r.tags, ?)');
      params.push(JSON.stringify(tag));
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY r.createdAt DESC LIMIT 100';

    const [rows] = await query(sql, params);

    const recipes = rows.map(r => ({
      ...r,
      ingredients: r.ingredients ? safeParseMaybeJSON(r.ingredients, []) : [],
      tags: r.tags ? safeParseMaybeJSON(r.tags, []) : [],
      nutrition: r.nutrition ? safeParseMaybeJSON(r.nutrition, null) : null,
    }));

    res.json(recipes);
  } catch (err) {
    console.error('GET /api/recipes error:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

/**
 * GET /api/recipes/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await query(
      'SELECT r.*, u.email as userEmail, u.name as userName FROM recipes r JOIN users u ON r.userId = u.id WHERE r.id = ? LIMIT 1',
      [id]
    );
    const recipe = rows[0];
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' });

    recipe.ingredients = recipe.ingredients ? safeParseMaybeJSON(recipe.ingredients, []) : [];
    recipe.tags = recipe.tags ? safeParseMaybeJSON(recipe.tags, []) : [];
    recipe.nutrition = recipe.nutrition ? safeParseMaybeJSON(recipe.nutrition, null) : null;

    res.json(recipe);
  } catch (err) {
    console.error('GET /api/recipes/:id error:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

/**
 * POST /api/recipes
 * protected route
 * multipart/form-data: supports file field "image"
 * body fields: title, description, ingredients (JSON string or object), instructions, servings, prepTime, cookTime, tags
 */
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const {
      title,
      description,
      ingredients,
      instructions,
      servings,
      prepTime,
      cookTime,
      tags
    } = req.body;

    // Safely parse complex fields
    const parsedIngredients = safeParseMaybeJSON(ingredients, []);
    const parsedTags = safeParseMaybeJSON(tags, []);

    // upload image if provided and CLOUDINARY_URL configured
    let imageUrl = null;
    if (req.file && process.env.CLOUDINARY_URL) {
      try {
        const b64 = Buffer.from(req.file.buffer).toString('base64');
        const dataUri = `data:${req.file.mimetype};base64,${b64}`;
        const uploaded = await cloudinary.uploader.upload(dataUri, { folder: 'recipes' });
        imageUrl = uploaded.secure_url;
      } catch (e) {
        console.warn('Cloudinary upload failed, continuing without image:', e?.message || e);
        imageUrl = null;
      }
    }

    // optional nutrition API call (if configured)
    let nutrition = null;
    try {
      if (process.env.NUTRITION_API_URL && process.env.NUTRITION_APP_ID && process.env.NUTRITION_APP_KEY) {
        const url = `${process.env.NUTRITION_API_URL}?app_id=${process.env.NUTRITION_APP_ID}&app_key=${process.env.NUTRITION_APP_KEY}`;
        const body = {
          title,
          ingr: (parsedIngredients || []).map(i => `${i.qty || ''} ${i.unit || ''} ${i.name || ''}`.trim())
        };
        const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
        nutrition = resp.data;
      }
    } catch (e) {
      // don't fail creation if nutrition API fails; just warn and continue
      console.warn('Nutrition fetch failed', e?.message || e);
      nutrition = null;
    }
// 👉 MOCK NUTRITION DATA (used if API not configured)
if (!nutrition) {
  nutrition = {
    calories: 420,
    totalNutrients: {
      PROCNT: { quantity: 22 },   // Protein (g)
      CHOCDF: { quantity: 48 },   // Carbs (g)
      FAT: { quantity: 14 },      // Fat (g)
    },
  };
}

    const sql = `INSERT INTO recipes
      (userId, title, description, ingredients, instructions, servings, prepTime, cookTime, imageUrl, nutrition, tags, isPublic)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const params = [
      req.user.id,
      title || null,
      description || null,
      JSON.stringify(parsedIngredients),
      instructions || null,
      servings ? Number(servings) : null,
      prepTime ? Number(prepTime) : null,
      cookTime ? Number(cookTime) : null,
      imageUrl,
      nutrition ? JSON.stringify(nutrition) : null,
      JSON.stringify(parsedTags),
      1
    ];

    const [result] = await query(sql, params);
    const [newRows] = await query('SELECT * FROM recipes WHERE id = ? LIMIT 1', [result.insertId]);
    const newRecipe = newRows[0];

    // normalize response fields
    newRecipe.ingredients = newRecipe.ingredients ? safeParseMaybeJSON(newRecipe.ingredients, []) : [];
    newRecipe.tags = newRecipe.tags ? safeParseMaybeJSON(newRecipe.tags, []) : [];
    newRecipe.nutrition = newRecipe.nutrition ? safeParseMaybeJSON(newRecipe.nutrition, null) : null;

    res.status(201).json(newRecipe);
  } catch (err) {
    console.error('POST /api/recipes error:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

/**
 * PUT /api/recipes/:id
 * update fields provided in body (multipart/form-data allowed for image)
 */
router.put('/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await query('SELECT * FROM recipes WHERE id = ?', [id]);
    const recipe = rows[0];
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' });
    if (recipe.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const updates = [];
    const params = [];
    const body = req.body;

    if (body.title) { updates.push('title = ?'); params.push(body.title); }
    if (body.description) { updates.push('description = ?'); params.push(body.description); }

    if (body.ingredients) {
      // accept either JSON string or object/array
      const parsed = safeParseMaybeJSON(body.ingredients, null);
      if (parsed !== null) {
        updates.push('ingredients = ?');
        params.push(JSON.stringify(parsed));
      }
    }

    if (body.instructions) { updates.push('instructions = ?'); params.push(body.instructions); }
    if (body.servings) { updates.push('servings = ?'); params.push(Number(body.servings)); }
    if (body.prepTime) { updates.push('prepTime = ?'); params.push(Number(body.prepTime)); }
    if (body.cookTime) { updates.push('cookTime = ?'); params.push(Number(body.cookTime)); }

    if (body.tags) {
      const parsed = safeParseMaybeJSON(body.tags, null);
      if (parsed !== null) {
        updates.push('tags = ?');
        params.push(JSON.stringify(parsed));
      }
    }

    if (req.file && process.env.CLOUDINARY_URL) {
      try {
        const b64 = Buffer.from(req.file.buffer).toString('base64');
        const dataUri = `data:${req.file.mimetype};base64,${b64}`;
        const uploaded = await cloudinary.uploader.upload(dataUri, { folder: 'recipes' });
        updates.push('imageUrl = ?');
        params.push(uploaded.secure_url);
      } catch (e) {
        console.warn('Cloudinary upload failed on update, skipping image update:', e?.message || e);
      }
    }

    if (updates.length === 0) {
      return res.json({ ok: true, message: 'No changes' });
    }

    const sql = `UPDATE recipes SET ${updates.join(', ')} WHERE id = ?`;
    params.push(id);
    await query(sql, params);

    const [updatedRows] = await query('SELECT * FROM recipes WHERE id = ? LIMIT 1', [id]);
    const updated = updatedRows[0];
    updated.ingredients = updated.ingredients ? safeParseMaybeJSON(updated.ingredients, []) : [];
    updated.tags = updated.tags ? safeParseMaybeJSON(updated.tags, []) : [];
    updated.nutrition = updated.nutrition ? safeParseMaybeJSON(updated.nutrition, null) : null;

    res.json(updated);
  } catch (err) {
    console.error('PUT /api/recipes/:id error:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

/**
 * DELETE /api/recipes/:id
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await query('SELECT * FROM recipes WHERE id = ?', [id]);
    const recipe = rows[0];
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' });
    if (recipe.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    await query('DELETE FROM recipes WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/recipes/:id error:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

module.exports = router;
