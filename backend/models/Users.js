import mongoose from "mongoose";

const usersSchema = new mongoose.Schema({
    userName: {type: String, required: true},
    userEmail: {type: String, required: true, unique: true},
    userPassword: {type: String, required: true},
    role: {type: String, enum: ["user", "admin"], default: "user"},
    resetPasswordToken: { type: String, default: null},
    resetPasswordExpires: { type: Date, default: null },
});

const Users = mongoose.model("users", usersSchema)
export default Users