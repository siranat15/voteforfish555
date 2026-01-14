const express = require('express');
const Fish = require('../models/Fish');
const Vote = require('../models/Vote');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all fish (with search and filter)
router.get('/', async (req, res) => {
    try {
        const { search, category, sortBy = 'createdAt', order = 'desc' } = req.query;

        let query = {};

        // Search by name, species, or description
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { species: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by category
        if (category && category !== 'all') {
            query.category = category;
        }

        // Sort options
        const sortOptions = {};
        sortOptions[sortBy] = order === 'desc' ? -1 : 1;

        const fish = await Fish.find(query)
            .populate('owner', 'username profileImage')
            .sort(sortOptions);

        res.json({ fish });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Get single fish
router.get('/:id', async (req, res) => {
    try {
        const fish = await Fish.findById(req.params.id)
            .populate('owner', 'username profileImage');

        if (!fish) {
            return res.status(404).json({ message: 'ไม่พบปลา' });
        }

        res.json({ fish });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Create fish (protected)
router.post('/', auth, async (req, res) => {
    try {
        const { name, species, description, imageUrl, category } = req.body;

        const fish = new Fish({
            name,
            species,
            description,
            imageUrl,
            category,
            owner: req.userId
        });

        await fish.save();
        await fish.populate('owner', 'username profileImage');

        res.status(201).json({
            message: 'เพิ่มปลาสำเร็จ',
            fish
        });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Update fish (protected, owner only)
router.put('/:id', auth, async (req, res) => {
    try {
        const fish = await Fish.findById(req.params.id);

        if (!fish) {
            return res.status(404).json({ message: 'ไม่พบปลา' });
        }

        // Check ownership
        if (fish.owner.toString() !== req.userId.toString()) {
            return res.status(403).json({ message: 'คุณไม่มีสิทธิ์แก้ไขปลานี้' });
        }

        const { name, species, description, imageUrl, category } = req.body;

        if (name) fish.name = name;
        if (species !== undefined) fish.species = species;
        if (description !== undefined) fish.description = description;
        if (imageUrl) fish.imageUrl = imageUrl;
        if (category) fish.category = category;

        await fish.save();
        await fish.populate('owner', 'username profileImage');

        res.json({
            message: 'แก้ไขปลาสำเร็จ',
            fish
        });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Delete fish (protected, owner only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const fish = await Fish.findById(req.params.id);

        if (!fish) {
            return res.status(404).json({ message: 'ไม่พบปลา' });
        }

        // Check ownership
        if (fish.owner.toString() !== req.userId.toString()) {
            return res.status(403).json({ message: 'คุณไม่มีสิทธิ์ลบปลานี้' });
        }

        // Delete all votes for this fish
        await Vote.deleteMany({ fish: fish._id });

        await Fish.findByIdAndDelete(req.params.id);

        res.json({ message: 'ลบปลาสำเร็จ' });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Get my fish
router.get('/my/list', auth, async (req, res) => {
    try {
        const fish = await Fish.find({ owner: req.userId })
            .populate('owner', 'username profileImage')
            .sort({ createdAt: -1 });

        res.json({ fish });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

module.exports = router;
