const express = require('express');
const Vote = require('../models/Vote');
const Fish = require('../models/Fish');
const auth = require('../middleware/auth');

const router = express.Router();

// Vote for a fish (or toggle vote)
router.post('/:fishId', auth, async (req, res) => {
    try {
        const { fishId } = req.params;

        // Check if fish exists
        const fish = await Fish.findById(fishId);
        if (!fish) {
            return res.status(404).json({ message: 'ไม่พบปลา' });
        }

        // Check if already voted
        const existingVote = await Vote.findOne({ user: req.userId, fish: fishId });

        if (existingVote) {
            // Remove vote (toggle off)
            await Vote.findByIdAndDelete(existingVote._id);
            fish.voteCount = Math.max(0, fish.voteCount - 1);
            await fish.save();

            return res.json({
                message: 'ยกเลิกโหวตสำเร็จ',
                voted: false,
                voteCount: fish.voteCount
            });
        }

        // Create new vote
        const vote = new Vote({ user: req.userId, fish: fishId });
        await vote.save();

        fish.voteCount += 1;
        await fish.save();

        res.status(201).json({
            message: 'โหวตสำเร็จ',
            voted: true,
            voteCount: fish.voteCount
        });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Check if user voted for a fish
router.get('/check/:fishId', auth, async (req, res) => {
    try {
        const vote = await Vote.findOne({
            user: req.userId,
            fish: req.params.fishId
        });

        res.json({ voted: !!vote });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Get leaderboard (top 10 fish)
router.get('/leaderboard/top', async (req, res) => {
    try {
        const topFish = await Fish.find()
            .populate('owner', 'username profileImage')
            .sort({ voteCount: -1 })
            .limit(10);

        res.json({ leaderboard: topFish });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

// Get user's voted fish
router.get('/my/votes', auth, async (req, res) => {
    try {
        const votes = await Vote.find({ user: req.userId })
            .populate({
                path: 'fish',
                populate: {
                    path: 'owner',
                    select: 'username profileImage'
                }
            })
            .sort({ createdAt: -1 });

        const votedFish = votes.map(v => v.fish).filter(f => f !== null);

        res.json({ votedFish });
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
    }
});

module.exports = router;
