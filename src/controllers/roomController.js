const Room = require('../models/Room');

// ===============================
// TẠO PHÒNG (Ai cũng tạo được)
// ===============================
exports.createRoom = async (req, res) => {
    try {
        const { name, members = [] } = req.body;
        const creatorId = req.user.id;

        if (!name) {
            return res.status(400).json({ message: 'Tên phòng không được bỏ trống' });
        }

        // Thêm creator vào members
        const mergedMembers = [...members, creatorId];
        const uniqueMembers = [...new Set(mergedMembers)];

        // Tạo phòng
        const room = await Room.create({
            name,
            createdBy: creatorId,
            admins: [creatorId],      // creator là admin
            members: uniqueMembers,
        });

        return res.status(201).json({
            message: "Tạo phòng thành công",
            room
        });
    } catch (error) {
        console.log("Create room error:", error);
        return res.status(500).json({ message: "Lỗi server khi tạo phòng" });
    }
};


// ===============================
// UPDATE PHÒNG (creator + admin)
// ===============================
exports.updateRoom = async (req, res) => {
    try {
        const roomId = req.params.roomId;
        const userId = req.user.id;
        const { name } = req.body;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Phòng không tồn tại" });

        // chỉ creator hoặc admin được update
        const isAdmin = room.admins.map(a => a.toString()).includes(userId);
        const isCreator = room.createdBy.toString() === userId;

        if (!isAdmin && !isCreator) {
            return res.status(403).json({ message: "Bạn không có quyền chỉnh sửa phòng này" });
        }

        if (name) room.name = name;

        await room.save();
        return res.status(200).json({ message: "Cập nhật phòng thành công", room });

    } catch (error) {
        console.log("Update room error:", error);
        return res.status(500).json({ message: "Lỗi server khi cập nhật phòng" });
    }
};


// ===============================
// XÓA PHÒNG (chỉ creator)
// ===============================
exports.deleteRoom = async (req, res) => {
    try {
        const roomId = req.params.roomId;
        const userId = req.user.id;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Phòng không tồn tại" });

        // chỉ người tạo phòng được xóa
        if (room.createdBy.toString() !== userId) {
            return res.status(403).json({ message: "Bạn không được phép xóa phòng này" });
        }

        await room.deleteOne();

        return res.status(200).json({ message: "Xóa phòng thành công" });
    } catch (error) {
        console.log("Delete room error:", error);
        return res.status(500).json({ message: "Lỗi server khi xóa phòng" });
    }
};


// ===============================
// THÊM THÀNH VIÊN (chỉ admin phòng)
// ===============================
exports.addMember = async (req, res) => {
    try {
        const roomId = req.params.roomId;
        const { userId } = req.body;
        const requesterId = req.user.id;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Phòng không tồn tại" });

        // kiểm tra admin
        const isAdmin = room.admins.map(a => a.toString()).includes(requesterId);
        if (!isAdmin) {
            return res.status(403).json({ message: "Bạn không có quyền thêm người vào phòng" });
        }

        // tránh trùng
        if (room.members.map(m => m.toString()).includes(userId)) {
            return res.status(400).json({ message: "User đã nằm trong phòng" });
        }

        room.members.push(userId);
        await room.save();

        return res.status(200).json({ message: "Thêm thành viên thành công", room });

    } catch (error) {
        console.log("Add member error:", error);
        return res.status(500).json({ message: "Lỗi server khi thêm thành viên" });
    }
};


// ===============================
// KICK THÀNH VIÊN (chỉ admin phòng)
// ===============================
exports.kickMember = async (req, res) => {
    try {
        const roomId = req.params.roomId;
        const { userId } = req.body;
        const requesterId = req.user.id;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Phòng không tồn tại" });

        // kiểm tra admin
        const isAdmin = room.admins.map(a => a.toString()).includes(requesterId);
        if (!isAdmin) {
            return res.status(403).json({ message: "Bạn không có quyền kick người khỏi phòng" });
        }

        // nếu user không trong room
        if (!room.members.map(m => m.toString()).includes(userId)) {
            return res.status(400).json({ message: "User không nằm trong phòng" });
        }

        room.members = room.members.filter(m => m.toString() !== userId);
        room.admins = room.admins.filter(a => a.toString() !== userId); // nếu là admin thì xóa luôn quyền admin

        await room.save();

        return res.status(200).json({ message: "Kick thành viên thành công", room });

    } catch (error) {
        console.log("Kick member error:", error);
        return res.status(500).json({ message: "Lỗi server khi kick thành viên" });
    }
};


// ===============================
// THÊM ADMIN (chỉ admin phòng)
// ===============================
exports.addAdmin = async (req, res) => {
    try {
        const roomId = req.params.roomId;
        const { userId } = req.body;
        const requesterId = req.user.id;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Phòng không tồn tại" });

        const isAdmin = room.admins.map(a => a.toString()).includes(requesterId);
        if (!isAdmin) {
            return res.status(403).json({ message: "Bạn không có quyền thêm admin" });
        }

        if (!room.members.map(m => m.toString()).includes(userId)) {
            return res.status(400).json({ message: "User không nằm trong phòng" });
        }

        if (room.admins.map(a => a.toString()).includes(userId)) {
            return res.status(400).json({ message: "User đã là admin" });
        }

        room.admins.push(userId);
        await room.save();

        return res.status(200).json({ message: "Thêm admin thành công", room });

    } catch (error) {
        console.log("Add admin error:", error);
        return res.status(500).json({ message: "Lỗi server khi thêm admin" });
    }
};
exports.getMyRooms = async (req, res) => {
    try {
        const userId = req.user.id; // đã có user từ verifyAuth()

        const rooms = await Room.find({
            members: userId
        })
        .populate("createdBy", "fullName")     // optional
        .populate("admins", "fullName")        // optional
        .populate("members", "fullName")       // optional
        .sort({ createdAt: -1 });              // mới nhất lên đầu

        return res.status(200).json({
            message: "Lấy danh sách phòng thành công",
            count: rooms.length,
            rooms
        });

    } catch (error) {
        console.log("Get rooms error:", error);
        return res.status(500).json({ message: "Lỗi server khi lấy phòng của user" });
    }
};
exports.createPrivateRoom = async (req, res) => {
  try {
    const myId = req.user.id;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "Thiếu userId" });
    }

    // ❌ Không cho tạo phòng chat với chính mình
    if (myId === userId) {
      return res.status(400).json({ message: "Không thể nhắn tin với chính mình" });
    }

    // ✅ Kiểm tra phòng private đã tồn tại (2 chiều, chính xác)
    let room = await Room.findOne({
      type: "private",
      members: { $size: 2, $all: [myId, userId] }
    });

    // ✅ Nếu chưa có thì tạo mới
    if (!room) {
      room = await Room.create({
        name: "",
        type: "private",
        createdBy: myId,
        admins: [myId],
        members: [myId, userId]
      });
    }

    // ✅ Populate để FE hiển thị tên/avatar người chat
    await room.populate("members", "fullName username avatar");

    return res.status(200).json({
      message: "OK",
      room
    });

  } catch (err) {
    console.error("Private chat error:", err);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

