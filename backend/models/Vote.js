const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fish: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Fish',
        required: true
    }
}, {
    timestamps: true
});

// Prevent duplicate votes (one user can vote for one fish only once)
voteSchema.index({ user: 1, fish: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
