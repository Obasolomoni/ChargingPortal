import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Users from "../models/Users.js";
import crypto, { createHash } from "crypto";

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
      return res.status(400).json({
        message: "Invalid username",
      });
    }

    const isMatch = await bcrypt.compare(
      userPassword,
      user.userPassword
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = generateToken(user);

    return res.json({
      message: "Login successful",
      token,
      userName: user.userName,
      role: user.role,
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);

    return res.status(500).json({
      message: err.message,
    });
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
// 1. Extract the user's email address from req.body.
  const {userEmail} = req.body
// . Start a try/catch block to handle possible errors.
try{
// 4. Check whether the user provided an email address.
//    If not, return a 400 status with an appropriate message.

     if(!userEmail){
       return res.status(400).json({
        message: "Email is required",
      });
     }
// 5. Search the Users collection for an account with that email.
    const existingEmail = await Users.findOne({userEmail});

    const responseMessage = "If an account exists with this email, password reset instructions have been sent.";

    // 6. If the user does not exist, return a generic success message.
//    Do not reveal whether an email address is registered.
     if(!existingEmail){
      res.status(500).json({message: responseMessage});
     }

// 7. Generate a secure random password-reset token using crypto.
    const resetToken = crypto.randomBytes(32).toString("hex");

// 8. Hash the generated token using SHA-256.
//    Remember: we store the hashed token, not the original token.

const hashGeneratedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

// 9. Save the hashed token in the user's resetPasswordToken field.
   existingEmail.resetPasswordToken = hashGeneratedToken

   // 10. Set resetPasswordExpires to 15 minutes from the current time.

   existingEmail.resetPasswordExpires = Date.now() + (15 * 60 *1000);

   // 11. Save the updated user document.
   await existingEmail.save();

   // 12. Construct a password-reset link using CLIENT_URL and the original token.
   const resetLink = `${process.env.CLIENT_URL}/resetPassword/${resetToken}`;

   // 13. Send the reset link to the user's email using Resend.
   const { data, error } = await resend.emails.send({
  from: "Charging Portal <onboarding@resend.dev>",
  to: existingEmail.userEmail,
  subject: "Reset Your Charging Portal Password",
  html: `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Password Reset Request</h2>

      <p>Hello ${existingEmail.userName},</p>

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
          border-radius: 5px;
        "
      >
        Reset Password
      </a>

      <p>This link expires in 15 minutes.</p>

      <p>
        If you didn't request a password reset, you can safely
        ignore this email.
      </p>

      <p>Regards,<br />Charging Portal Team</p>
    </div>
  `,
});

// 14. If the email service returns an error, clear the saved reset token
     // and expiry, save the user again, and return an appropriate error.

if (error) {
  console.error("Resend Error:", error);

  existingEmail.resetPasswordToken = null;
  existingEmail.resetPasswordExpires = null;

  await existingEmail.save();

  return res.status(500).json({
    message: "Unable to send password reset email. Please try again."
  });
}

// 15. If everything succeeds, return a success response.

 res.status(200).json({
  message: responseMessage
});

} catch (error){
      console.log(error)
  return res.status(500).json({
      message: err.message,
    });
}
// 16. In the catch block, log the error and return a 500 response.
};

// RESET PASSWRORD
export const resetPassword = async (req, res) => {
  try {
    // 1. Extract the token from req.params.
    const { token } = req.params;

    // 2. Extract passwords from req.body.
    const { newPassword, confirmPassword } = req.body || {};

    // 3. Check whether all required fields exist.
    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // 4. Check password length.
    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    // 5. Check whether passwords match.
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    // 6. Hash the token received from the frontend.
    const receivedHashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 7. Find a user with a matching, unexpired reset token.
    const existingUser = await Users.findOne({
      resetPasswordToken: receivedHashedToken,
      resetPasswordExpires: {
        $gt: new Date(),
      },
    });

    // 8. Check whether the reset token is valid.
    if (!existingUser) {
      return res.status(400).json({
        message: "Reset link is invalid or has expired. Please try again.",
      });
    }

    // 9. Hash the new password.
    const hashNewPassword = await bcrypt.hash(newPassword, 10);

    // 10. Update the user's password.
    existingUser.userPassword = hashNewPassword;

    // 11. Invalidate the reset token.
    existingUser.resetPasswordToken = null;
    existingUser.resetPasswordExpires = null;

    // 12. Save the updated user document.
    await existingUser.save();

    // 13. Return success response.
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


// CHANGE PASSWORD
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  try {
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New passwords do not match",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    // search user by id and check if user exist or not, return a 404 response 
    const user = await Users.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // compare if currentPassword matches saved userPassword 
    const isUserMatch = await bcrypt.compare(
      currentPassword,
      user.userPassword
    );

    if (!isUserMatch) {
      return res.status(401).json({
        message: "Current password is incorrect",
      });
    }

    // compare if the newPassword is same with saved userPassword
    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.userPassword
    );

    if (isSamePassword) {
      return res.status(400).json({
        message: "New password must be different",
      });
    }

    // Hash the newPassword being generated
    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    
   //assign hashed password to the userPassword
    user.userPassword = newHashedPassword;

    // Save to database
    await user.save();

    return res.status(200).json({
      message: "Password changed successfully",
    });

  } catch (error) {
    console.error("Change Password Error:", error);

    return res.status(500).json({
      message: "Unable to change password",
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

// GET USERS
export const getUser = async (req, res) => {
  try {
    const users = await Users.find()
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

