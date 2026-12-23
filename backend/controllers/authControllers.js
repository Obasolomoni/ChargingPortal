import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Users from "../models/Users.js";
import crypto from "crypto";

import resend from "../config/resend.js";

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

//  REGISTER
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

//  LOGIN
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

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {

  // check if endpoint was hit
  console.log("Forgot password endpoint hit")
  const { userEmail } = req.body;

  try {

    // if email exist or not
    if (!userEmail) {
      return res.status(400).json({
        message: "Please provide your registered email address",
      });
    }

    // search for user and convert to lowercase
    const user = await Users.findOne({
      userEmail: userEmail.trim().toLowerCase(),
    });

    // Do not reveal whether an email is registered.
    const responseMessage =
      "If an account exists, reset instructions will be sent.";

    if (!user) {
      return res.status(200).json({
        message: responseMessage,
      });
    }

    console.log("User found:", Boolean(user));

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token in MongoDB.
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;

    //Expires after 15 minutes
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    // Create the password reset link.
    const resetLink = `${process.env.CLIENT_URL}/resetPassword/${resetToken}`;

    // Send the reset email.
    const { data, error } = await resend.emails.send({
      from: "Charging Portal <onboarding@resend.dev>",
      to: user.userEmail,
      subject: "Reset Your Charging Portal Password",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
          <h2>Password Reset Request</h2>

          <p>Hello ${user.userName},</p>

          <p>
            We received a request to reset your Charging Portal password.
            Click the button below to create a new password.
          </p>

          <a
            href="${resetLink}"
            style="
              display: inline-block;
              padding: 12px 20px;
              background-color: #2563eb;
              color: white;
              text-decoration: none;
              border-radius: 6px;
            "
          >
            Reset Password
          </a>

          <p>This link expires in 15 minutes.</p>

          <p>
            If you did not request this reset, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend Error:", error);

      // Remove the unused reset token if email delivery fails.
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();

      return res.status(500).json({
        message: "Unable to send password reset email. Please try again.",
      });
    }

    console.log("Password reset email sent:", data.id);

    return res.status(200).json({
      message: responseMessage,
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      message: "Unable to process password reset request",
    });
  }
};

// RESET PASSWRORD

export const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { newPassword, confirmPassword } = req.body;

  try {
    // Validate submitted fields
    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    // Check password length
    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    // Confirm both passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match.",
      });
    }

    // Hash the token received from the email link
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user with a valid, unexpired reset token
    const user = await Users.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired password reset link.",
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user's password
    user.userPassword = hashedPassword;

    // Invalidate the reset token
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return res.status(200).json({
      message: "Password reset successfully. You can now log in.",
    });

  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
};

// TEST EMAIL
export const testEmail = async (req, res) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "Charging Portal <onboarding@resend.dev>",
      to: process.env.EMAIL_USER,
      subject: "Charging Portal Email Test",
      html: `
        <h2>Hello!</h2>
        <p>Your Charging Portal email configuration is working.</p>
      `,
    });

    console.log(data);

    if (error) {
      console.error("Resend Error:", error);

      return res.status(500).json({
        message: "Email sending failed",
      });
    }

    return res.status(200).json({
      message: "Test email sent successfully",
      emailId: data.id,
    });

  } catch (error) {
    console.error("Email Error:", error);

    return res.status(500).json({
      message: "Unable to send test email",
    });
  }
};

// CHANGE PASSWORD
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

// GET USERS
export const getUser = async (req, res) => {
  try {
    const users = await Users.find()
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

