const Account = require('../models/Account');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 🔹 Đăng ký tài khoản
const register = async (req, res) => {
    try {
        const { fullName, username, password, role } = req.body;

        // Kiểm tra username tồn tại
        const existing = await Account.findOne({ username });
        if (existing) {
            return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại' });
        }

        // Mã hóa mật khẩu
        const hashedPassword = await bcrypt.hash(password, 10);

        const newAccount = new Account({
            fullName,
            username,
            password: hashedPassword,
            role: role || 'user'
        });

        await newAccount.save();

        res.status(201).json({
            message: 'Đăng ký thành công',
            account: {
                id: newAccount._id,
                fullName: newAccount.fullName,
                username: newAccount.username,
                role: newAccount.role
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Lỗi server khi đăng ký' });
    }
};

// 🔹 Đăng nhập
const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        const account = await Account.findOne({ username });
        if (!account) {
            return res.status(400).json({ message: 'Sai tên đăng nhập hoặc mật khẩu' });
        }

        const isMatch = await bcrypt.compare(password, account.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Sai tên đăng nhập hoặc mật khẩu' });
        }

        // Tạo JWT token
        const token = jwt.sign(
            { id: account._id, username: account.username, role: account.role },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: 'Đăng nhập thành công',
            token,
            account: {
                id: account._id,
                fullName: account.fullName,
                username: account.username,
                role: account.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Lỗi server khi đăng nhập' });
    }
};

// 🔹 Lấy danh sách tài khoản
const getAllAccounts = async (req, res) => {
    try {
        const accounts = await Account.find().select('-password');
        res.status(200).json(accounts);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi lấy danh sách tài khoản' });
    }
};

// 🔹 Lấy chi tiết tài khoản theo ID
const getAccountById = async (req, res) => {
    try {
        const account = await Account.findById(req.params.id).select('-password');
        if (!account) {
            return res.status(404).json({ message: 'Không tìm thấy tài khoản' });
        }
        res.status(200).json(account);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi lấy tài khoản' });
    }
};

// 🔹 Cập nhật tài khoản
const updateAccount = async (req, res) => {
    try {
        const { password } = req.body;

        // Chỉ cho phép đổi password
        if (!password) {
            return res.status(400).json({
                message: "Bạn chỉ được phép đổi mật khẩu!"
            });
        }

        const accountId = req.params.id;

        // Không phải admin và cũng không phải chính chủ → không cho đổi
        if (req.user.role !== "admin" && req.user.id !== accountId) {
            return res.status(403).json({
                message: "Bạn không có quyền đổi mật khẩu của người khác!"
            });
        }

        const account = await Account.findById(accountId);
        if (!account) {
            return res.status(404).json({ message: "Không tìm thấy tài khoản" });
        }

        // Hash lại mật khẩu
        account.password = await bcrypt.hash(password, 10);
        await account.save();

        res.status(200).json({ message: "Đổi mật khẩu thành công" });
    } catch (error) {
        console.log("Update password error:", error);
        res.status(500).json({ message: "Lỗi server khi đổi mật khẩu" });
    }
};



// 🔹 Xóa tài khoản
const deleteAccount = async (req, res) => {
    try {
        const account = await Account.findByIdAndDelete(req.params.id);
        if (!account) {
            return res.status(404).json({ message: 'Không tìm thấy tài khoản' });
        }
        res.status(200).json({ message: 'Xóa tài khoản thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi xóa tài khoản' });
    }
};
const searchUsers = async (req, res) => {
    try {
        const keyword = req.query.q || "";

        if (keyword.trim() === "") {
            return res.status(200).json({ users: [] });
        }

        const users = await Account.find({
            fullName: { $regex: keyword, $options: "i" }
        }).select("fullName username _id");

        res.status(200).json({
            users
        });

    } catch (err) {
        console.log("Search user error:", err);
        res.status(500).json({ message: "Lỗi server khi tìm kiếm người dùng" });
    }
};
// 🔹 Lấy danh sách user ngoại trừ user hiện tại
const getAllExceptCurrent = async (req, res) => {
    try {
        const currentUserId = req.user.id;

        const users = await Account.find({
            _id: { $ne: currentUserId }
        }).select("-password");

        return res.status(200).json({
            message: "Danh sách user (ngoại trừ chính bạn)",
            users
        });

    } catch (error) {
        console.error("Get users except current error:", error);
        return res.status(500).json({ message: "Lỗi server!" });
    }
};
// 🔹 Đổi role (chỉ admin)
const updateRole = async (req, res) => {
    try {
        const accountId = req.params.id;
        const { role } = req.body;

        if (!role || !["user", "admin"].includes(role)) {
            return res.status(400).json({ message: "Role không hợp lệ (chỉ user hoặc admin)" });
        }

        // Chỉ admin mới có quyền đổi role
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Bạn không có quyền đổi role!" });
        }

        const account = await Account.findById(accountId);
        if (!account) {
            return res.status(404).json({ message: "Không tìm thấy tài khoản" });
        }

        account.role = role;
        await account.save();

        res.status(200).json({ message: "Đổi role thành công", role: account.role });

    } catch (error) {
        console.log("Update role error:", error);
        res.status(500).json({ message: "Lỗi server khi đổi role" });
    }
};

module.exports = {
    register,
    login,
    getAllAccounts,
    getAccountById,
    updateAccount,
    deleteAccount,
    searchUsers,
    getAllExceptCurrent,
    updateRole
};
