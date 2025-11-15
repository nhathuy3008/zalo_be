const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        default: ""
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: true
    },

    admins: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account"
        }
    ],

    members: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account"
        }
    ],

    avatar: {
        type: String,
        default: ""
    },

    // ✅ thống nhất dùng "private"
    type: {
        type: String,
        enum: ["group", "private"],
        default: "group"
    },

    // Người rời phòng (group)
    leftMembers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account"
        }
    ]
}, {
    timestamps: true
});

module.exports = mongoose.model("Room", roomSchema);
