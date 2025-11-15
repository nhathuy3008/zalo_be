// middleware/roomMiddleware.js
const mongoose = require('mongoose');
const Room = require('../models/Room');

// ================================
// KIỂM TRA USER CÓ TRONG PHÒNG
// ================================
async function verifyRoomMember(req, res, next) {
    try {
        const userId = req.user.id;
        const roomId = req.params.roomId || req.body.roomId;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(roomId)) {
            return res.status(400).json({ message: 'roomId không hợp lệ' });
        }

        const room = await Room.findById(roomId).lean();
        if (!room) {
            return res.status(404).json({ message: 'Phòng không tồn tại' });
        }

        // Convert ObjectId to string
        const memberIds = room.members.map(id => id.toString());

        if (!memberIds.includes(userId)) {
            return res.status(403).json({ message: 'Bạn không phải thành viên của phòng này' });
        }

        req.room = room; // gắn room vào request
        next();

    } catch (error) {
        console.error("verifyRoomMember error:", error);
        return res.status(500).json({ message: "Lỗi server khi kiểm tra thành viên phòng" });
    }
}

// ================================
// KIỂM TRA USER LÀ ADMIN PHÒNG
// ================================
async function verifyRoomAdmin(req, res, next) {
    try {
        const userId = req.user.id;
        const roomId = req.params.roomId || req.body.roomId;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(roomId)) {
            return res.status(400).json({ message: 'roomId không hợp lệ' });
        }

        const room = await Room.findById(roomId).lean();
        if (!room) {
            return res.status(404).json({ message: 'Phòng không tồn tại' });
        }

        const adminIds = room.admins.map(id => id.toString());

        if (!adminIds.includes(userId)) {
            return res.status(403).json({ message: 'Bạn không có quyền admin trong phòng này' });
        }

        req.room = room;
        next();

    } catch (error) {
        console.error("verifyRoomAdmin error:", error);
        return res.status(500).json({ message: "Lỗi server khi kiểm tra admin phòng" });
    }
}

module.exports = {
    verifyRoomMember,
    verifyRoomAdmin
};
