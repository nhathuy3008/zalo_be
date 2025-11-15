// socket.js
const Message = require('./models/Message');
const Room = require('./models/Room');

module.exports = function (io) {

    io.on("connection", (socket) => {

        console.log("✅ Client connected:", socket.id);


        // ============================================================
        // JOIN ROOM
        // ============================================================
        socket.on("join_room", (roomId) => {
            socket.join(roomId);
            console.log(`👤 User ${socket.id} joined room ${roomId}`);
        });


        // ============================================================
        // ✅ SEND MESSAGE  (TEXT / IMAGE / FILE / AUDIO)
        // ============================================================
        socket.on("send_message", async (msg) => {
            try {
                const {
                    roomId,
                    sender,
                    text,
                    image,
                    file,
                    fileName,
                    fileSize,
                    fileType,
                    voice,
                    voiceDuration,
                    replyTo
                } = msg;

                // --- check room ---
                const roomExists = await Room.findById(roomId);
                if (!roomExists) {
                    console.log("❌ Room not found");
                    return;
                }

                // --- save message ---
                let savedMsg = await Message.create({
                    roomId,
                    sender,
                    text: text || null,
                    image: image || null,
                    file: file || null,
                    fileName: fileName || null,
                    fileSize: fileSize || 0,
                    fileType: fileType || null,
                    voice: voice || null,
                    voiceDuration: voiceDuration || 0,
                    replyTo: replyTo || null,
                    reactions: [],       // ✅ always create empty array
                    seenBy: [sender]     // ✅ seen by sender
                });

                // Populate để FE nhận đủ data
                savedMsg = await Message.findById(savedMsg._id)
                    .populate("sender", "fullName username")
                    .populate("reactions.user", "fullName username")
                    .populate("replyTo");

                // --- realtime emit ---
                io.to(roomId).emit("new_message", savedMsg);

                console.log("📤 Sent message", savedMsg._id);

            } catch (err) {
                console.error("🔥 Error sending message:", err);
            }
        });


        // ============================================================
        // ✅ REACT MESSAGE
        // ============================================================
        socket.on("react_message", async data => {
            try {
                const { messageId, emoji, user, roomId } = data;

                const msg = await Message.findById(messageId);
                if (!msg) {
                    console.log("❌ Message not found");
                    return;
                }

                // remove old reaction by same user
                msg.reactions = msg.reactions.filter(r => r.user.toString() !== user);

                // add new
                msg.reactions.push({ user, emoji });

                await msg.save();

                // Populate again
                const updated = await Message.findById(messageId)
                    .populate("reactions.user", "fullName username");

                // Emit full reactions list
                io.to(roomId).emit("message_reacted", {
                    messageId,
                    reactions: updated.reactions
                });

            } catch (err) {
                console.error("🔥 react_message error:", err);
            }
        });


        // ============================================================
        // ✅ USER TYPING
        // ============================================================
        socket.on("typing", (roomId) => {
            socket.to(roomId).emit("user_typing");
        });


        // ============================================================
        // ✅ DISCONNECT
        // ============================================================
        socket.on("disconnect", () => {
            console.log("❌ Client disconnected:", socket.id);
        });

    });
};
