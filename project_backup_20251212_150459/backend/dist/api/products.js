import { Router } from 'express';
import { prisma } from '../db.js';
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/requireAdmin.js";
const router = Router();
// GET all products (public)
router.get('/', async (req, res) => {
    try {
        const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
        res.json(products);
    }
    catch (e) {
        res.status(500).json({ message: 'Failed to fetch products', error: e.message });
    }
});
// Admin: Create a product
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const newProduct = await prisma.product.create({ data: req.body });
        res.status(201).json(newProduct);
    }
    catch (e) {
        res.status(500).json({ message: 'Failed to create product', error: e.message });
    }
});
// Admin: Update a product
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const updatedProduct = await prisma.product.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(updatedProduct);
    }
    catch (e) {
        res.status(500).json({ message: 'Failed to update product', error: e.message });
    }
});
// Admin: Delete a product
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await prisma.product.delete({ where: { id: req.params.id } });
        res.status(204).send();
    }
    catch (e) {
        res.status(500).json({ message: 'Failed to delete product', error: e.message });
    }
});
export default router;
//# sourceMappingURL=products.js.map