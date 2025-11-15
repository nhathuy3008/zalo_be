const express = require('express');
const router = express.Router();

const roomController = require('../controllers/roomController');
const { verifyAuth } = require('../middleware/authMiddleware');
const { verifyRoomMember, verifyRoomAdmin } = require('../middleware/roomMiddleware');

// =========================
//    TẠO PHÒNG 
// =========================
router.post('/create', verifyAuth, roomController.createRoom);

// =========================
//    SỬA PHÒNG
// =========================
router.put('/:roomId',
    verifyAuth,
    verifyRoomMember,
    roomController.updateRoom
);

// =========================
//    XÓA PHÒNG
// =========================
router.delete('/:roomId',
    verifyAuth,
    roomController.deleteRoom
);

// =========================
//    THÊM THÀNH VIÊN
// =========================
router.post('/:roomId/add-member',
    verifyAuth,
    verifyRoomAdmin,
    roomController.addMember
);

// =========================
//    KICK THÀNH VIÊN
// =========================
router.post('/:roomId/kick-member',
    verifyAuth,
    verifyRoomAdmin,
    roomController.kickMember
);

// =========================
//    THÊM ADMIN
// =========================
router.post('/:roomId/add-admin',
    verifyAuth,
    verifyRoomAdmin,
    roomController.addAdmin
);

// =========================
//    GET MY ROOMS
// =========================
router.get('/my-rooms', verifyAuth, roomController.getMyRooms);

// =========================
//    PRIVATE ROOM
// =========================
router.post('/private', verifyAuth, roomController.createPrivateRoom);

module.exports = router;
