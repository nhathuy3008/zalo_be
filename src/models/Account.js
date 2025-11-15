const mongoose = require('mongoose');
const jwt = require("jsonwebtoken");

const accountSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Họ và tên bắt buộc điền']
    },
    username: {
        type: String,
        required: [true, 'Tên đăng nhập bắt buộc điền'],
        unique: true
    },
    password: {
        type: String,
        required: [true, 'Mật khẩu bắt buộc điền']
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
});

module.exports = mongoose.model('Account', accountSchema);
