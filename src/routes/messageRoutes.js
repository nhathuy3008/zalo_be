const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { verifyAuth } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const unique = Date.now() + "-" + Math.round(Math.random() * 999999);
    cb(null, `${unique}${ext}`);
  }
});

const upload = multer({ storage });

router.post('/send', verifyAuth, messageController.sendMessage);
router.post('/upload', verifyAuth, upload.single('file'), messageController.uploadFile);
router.get('/:roomId', verifyAuth, messageController.getMessages);

// ✅ thêm route react
router.post('/:messageId/react', verifyAuth, messageController.reactMessage);

module.exports = router;
