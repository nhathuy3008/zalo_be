const jwt = require("jsonwebtoken");

function verifyAuth(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Không có token xác thực" });
    }

    const token = header.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_key");
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Token không hợp lệ" });
    }
}

function verifyRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "Chưa xác thực" });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Không có quyền truy cập" });
        }

        next();
    };
}

module.exports = { verifyAuth, verifyRole };
