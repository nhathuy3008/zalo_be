const Message = require('../models/Message');
const Room = require('../models/Room');

exports.sendMessage = async (req, res) => {
    try {
        const {
            roomId,
            text,
            image,
            file,
            fileName,
            fileSize,
            fileType,
            voice,
            voiceDuration,
            replyTo
        } = req.body;

        const userId = req.user.id;

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: "Phòng không tồn tại" });
        }

        const messageData = {
            roomId,
            sender: userId,
            text: text || null,
            image: image || null,
            file: file || null,
            fileName: fileName || null,
            fileSize: fileSize || 0,
            fileType: fileType || null,
            voice: voice || null,
            voiceDuration: voiceDuration || 0,
            replyTo: replyTo || null
        };

        const newMessage = await Message.create(messageData);

        newMessage.seenBy = [userId];
        await newMessage.save();

        req.io.to(roomId).emit("new_message", newMessage);

        return res.status(201).json({
            message: "Gửi tin nhắn thành công",
            data: newMessage
        });

    } catch (err) {
        console.error("sendMessage error:", err);
        return res.status(500).json({ message: "Lỗi server" });
    }
};


exports.getMessages = async (req, res) => {
    try {
        const { roomId } = req.params;
        const limit = parseInt(req.query.limit) || 50;
        const skip = parseInt(req.query.skip) || 0;

        const messages = await Message.find({ roomId })
            .populate("sender", "fullName username")
            .populate("replyTo")
            .populate("reactions.user", "fullName username")
            .sort({ createdAt: 1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            roomId,
            count: messages.length,
            messages
        });

    } catch (err) {
        console.error("getMessages error:", err);
        res.status(500).json({ message: "Lỗi server khi lấy tin nhắn" });
    }
};


exports.uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

        res.status(200).json({
            url: fileUrl,
            fileName: req.file.originalname,
            fileSize: req.file.size,
            fileType: req.file.mimetype
        });

    } catch (error) {
        console.error("uploadFile error:", error);
        res.status(500).json({ message: "Upload error" });
    }
};


exports.reactMessage = async (req, res) => {
    try {
        const { messageId } = req.params;
        const { emoji } = req.body;
        const userId = req.user.id;

        const msg = await Message.findById(messageId);
        if (!msg) return res.status(404).json({ message: "Message not found" });

        // Remove old reaction from user
        msg.reactions = msg.reactions.filter(r => r.user.toString() !== userId);

        // Add new reaction
        msg.reactions.push({ emoji, user: userId });

        await msg.save();

        // Get populated reactions
        const populated = await Message.findById(messageId)
            .populate("reactions.user", "fullName username");

        // Emit realtime to FE
        req.io.to(msg.roomId.toString()).emit("message_reacted", {
            messageId: msg._id.toString(),
            reactions: populated.reactions
        });

        res.status(200).json({
            success: true,
            reactions: populated.reactions
        });

    } catch (err) {
        console.error("reactMessage error:", err);
        res.status(500).json({ message: "Server error" });
    }
};
