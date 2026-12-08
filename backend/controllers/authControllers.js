import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Users from "../models/Users.js";
import crypto from "crypto";

import transporter from "../config/mailer.js";

// 🔐 Generate Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      userName: user.userName
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// =======================
// 🟢 REGISTER
// =======================
export const registerUser = async (req, res) => {
  const { userName, userEmail, userPassword } = req.body;

  try {
    // Check if user exists
    const existing = await Users.findOne({ userEmail });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userPassword, 10);

    // Create user
    const newUser = await Users.create({
      userName,
      userEmail,
      userPassword: hashedPassword
    });

    // Generate token
    const token = generateToken(newUser);

    // Send response
    res.status(201).json({
      message: "Registered successfully",
      token,
      userName: newUser.userName
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// =======================
// 🔵 LOGIN
// =======================
export const loginUser = async (req, res) => {
  const { userName, userPassword } = req.body;

  try {
    const user = await Users.findOne({ userName });

    if (!user) {
      return res.status(400).json({ message: "Invalid username" });
    }

    const isMatch = await bcrypt.compare(userPassword, user.userPassword);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = generateToken(user);

    await user.save();

    const updatedUser = await Users.findById(user._id);

    console.log("Password updated:", !!updatedUser.userPassword);
    console.log(
      "New password matches stored password:",
      await bcrypt.compare(newPassword, updatedUser.userPassword)
    );

    res.json({
      message: "Login successful",
      token,
      userName: user.userName,
      role: user.role,
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

export const forgotPassword = async (req, res) => {
  const { userEmail } = req.body;

  try {
    if (!userEmail) {
      return res.status(400).json({
        message: "Please provide your registered email address",
      });
    }

    // Find user by email
    const user = await Users.findOne({
      userEmail: userEmail.trim().toLowerCase(),
    });

    // Generic response prevents account enumeration
    if (!user) {
      return res.status(200).json({
        message: "If an account exists, reset instructions will be sent.",
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing it
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Set expiry to 15 minutes
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    // We'll send resetToken to the user's email in the next stage.

    return res.status(200).json({
      message: "If an account exists, reset instructions will be sent.",
    });

  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      message: "Unable to process password reset request",
    });
  }
};


export const testEmail = async (req, res) => {
  try {
    await transporter.verify();

    return res.status(200).json({
      message: "Email configuration successful",
    });
  } catch (error) {
    console.error("Email configuration error:", error);

    return res.status(500).json({
      message: "Email configuration failed",
    });
  }
};

// export const changePassword = async (req, res) => {
//   const { currentPassword, newPassword, confirmPassword } = req.body;

//   try {
//     if (!currentPassword || !newPassword || !confirmPassword) {
//       return res.status(400).json({
//         message: "All fields are required",
//       });
//     }

//     if (newPassword !== confirmPassword) {
//       return res.status(400).json({
//         message: "New passwords do not match",
//       });
//     }

//     if (newPassword.length < 8) {
//       return res.status(400).json({
//         message: "Password must be at least 8 characters",
//       });
//     }

//     const user = await Users.findById(req.user._id);

//     if (!user) {
//       return res.status(404).json({
//         message: "User not found",
//       });
//     }

//     const isUserMatch = await bcrypt.compare(
//       currentPassword,
//       user.userPassword
//     );

//     if (!isUserMatch) {
//       return res.status(401).json({
//         message: "Current password is incorrect",
//       });
//     }

//     const isSamePassword = await bcrypt.compare(
//       newPassword,
//       user.userPassword
//     );

//     if (isSamePassword) {
//       return res.status(400).json({
//         message: "New password must be different",
//       });
//     }

//     const newHashedPassword = await bcrypt.hash(newPassword, 10);

//     user.userPassword = newHashedPassword;

//     await user.save();
//     await user.save();

//     const updatedUser = await Users.findById(user._id);

//     console.log("Password verification:", await bcrypt.compare(
//       newPassword,
//       updatedUser.userPassword
//     ));

//   } catch (error) {
//     console.error("Change Password Error:", error);

//     return res.status(500).json({
//       message: "Unable to change password",
//     });
//   }
// };

export const getUser = async (req, res) => {
  try {
    const users = await Users.find()
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

