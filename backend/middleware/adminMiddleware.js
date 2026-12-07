const authAdmin = async (req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }
        next();
    } catch (err) {
        return res.status(401).json({ message: "Server error", err });
    }
};

export default authAdmin;