const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Update profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { username, profileImage } = req.body;
        const updates = {};

        if (username) {
            // Check if username is taken by another user
            const existingUser = await User.findOne({
                username,
                _id: { $ne: req.userId }
            });
            if (existingUser) {
                return res.status(400).json({ message: 'Username นี้ถูกใช้งานแล้ว' });
            }
            updates.username = username;
        }

        if (profileImage) {
            updates.profileImage = profileImage;
        }

        const user = await User.findByIdAndUpdate(
            req.userId,
            updates,
            { new: true, runValidators: true }
        );

        res.json({
            message: 'อัพเดทโปรไฟล์สำเร็จ',
            user
        });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Get user by ID
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'ไม่พบผู้ใช้งาน' });
        }
        res.json({ user });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

module.exports = router;
