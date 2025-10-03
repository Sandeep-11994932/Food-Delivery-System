import { Router } from 'express';
import { db } from '../db.js';
const router = Router();
router.get('/', (req, res) => {
    const { q } = req.query;
    let rows;
    if (q && q.trim()) {
        rows = db.prepare(`SELECT * FROM restaurants WHERE name LIKE ? ORDER BY rating DESC NULLS LAST`).all(`%${q}%`);
    }
    else {
        rows = db.prepare(`SELECT * FROM restaurants ORDER BY rating DESC NULLS LAST`).all();
    }
    res.json(rows.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        imageUrl: r.image_url,
        rating: r.rating,
        deliveryFee: r.delivery_fee,
        ETAminutes: r.eta_minutes,
    })));
});
router.get('/:id', (req, res) => {
    const id = Number(req.params.id);
    const r = db.prepare(`SELECT * FROM restaurants WHERE id = ?`).get(id);
    if (!r)
        return res.status(404).json({ error: 'Not found' });
    res.json({
        id: r.id,
        name: r.name,
        description: r.description,
        imageUrl: r.image_url,
        rating: r.rating,
        deliveryFee: r.delivery_fee,
        ETAminutes: r.eta_minutes,
    });
});
export default router;
//# sourceMappingURL=restaurants.js.map