const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
{
    roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true
    },

    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true
    },

    text: {
        type: String,
        trim: true,
        default: null
    },

    image: {
        type: String,
        default: null
    },

    file: {
        type: String,
        default: null
    },

    fileName: {
        type: String,
        default: null
    },

    fileSize: {
        type: Number,
        default: 0
    },

    fileType: {
        type: String,
        default: null
    },

    voice: {
        type: String,
        default: null
    },

    voiceDuration: {
        type: Number,
        default: 0
    },

    replyTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message',
        default: null
    },

    reactions: [
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Account'
            },
            emoji: {
                type: String,
                default: null
            }
        }
    ],

    seenBy: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Account'
        }
    ],

    deleted: {
        type: Boolean,
        default: false
    },

    isEdited: {
        type: Boolean,
        default: false
    }
},
{
    timestamps: true
});

module.exports = mongoose.model('Message', messageSchema);
