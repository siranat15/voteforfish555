const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = 'voteforfish_secret_key_2024';

const auth = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบ' });
        }

        const token = authHeader.replace('Bearer ', '');
        const decoded = jwt.verify(token, JWT_SECRET);

        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(401).json({ message: 'ไม่พบผู้ใช้งาน' });
        }

        req.user = user;
        req.userId = user._id;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token ไม่ถูกต้องหรือหมดอายุ' });
    }
};

module.exports = auth;
module.exports.JWT_SECRET = JWT_SECRET;
