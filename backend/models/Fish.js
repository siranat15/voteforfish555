const mongoose = require('mongoose');

const fishSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Fish name is required'],
        trim: true
    },
    species: {
        type: String,
        trim: true,
        default: ''
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    imageUrl: {
        type: String,
        default: 'https://via.placeholder.com/300x200?text=Fish'
    },
    category: {
        type: String,
        enum: ['Betta', 'Goldfish', 'Guppy', 'Koi', 'Arowana', 'Others'],
        default: 'Others'
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    voteCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for search
fishSchema.index({ name: 'text', species: 'text', description: 'text' });

module.exports = mongoose.model('Fish', fishSchema);
