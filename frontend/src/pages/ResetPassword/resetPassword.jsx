
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Loader from "../../components/Loader/Loader";
import "./resetPassword.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://chargingportal.onrender.com";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [passwordReset, setPasswordReset] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  if (form.newPassword.length < 8) {
    toast.error("Your password must be at least 8 characters.");
    return;
  }

  if (form.newPassword !== form.confirmPassword) {
    toast.error("Passwords do not match.");
    return;
  }

  if (!token) {
    toast.error("Invalid password reset link.");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(
      `${API_BASE_URL}/api/auth/reset-password/${encodeURIComponent(token)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to reset password.");
    }

    setPasswordReset(true);

    setForm({
      newPassword: "",
      confirmPassword: "",
    });

    toast.success(data.message || "Password reset successfully.");

  } catch (error) {
    console.error("Reset Password Error:", error);
    toast.error(error.message || "Something went wrong.");

  } finally {
    setLoading(false);
  }
};
  };

  return (
    <>
      <Loader />
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="authLayout">
        <div className="authLeft">
          <div className="authBrand">
            <h2>Charging Portal</h2>
            <p>Smart. Simple. Secure.</p>
          </div>

          <div className="authIllustration">
            <div className="authIcon">
              <span>✓</span>
            </div>

            <h1>Secure Your Account</h1>

            <p>
              Create a strong password to keep your Charging Portal account
              protected.
            </p>
          </div>

          <p className="authCopyright">
            © {new Date().getFullYear()} Charging Portal. All rights reserved.
          </p>
        </div>

        <div className="authRight">
          <div className="authFormContainer">
            {!passwordReset ? (
              <>
                <div className="authHeading">
                  <span className="authEyebrow">ACCOUNT SECURITY</span>
                  <h2>Reset Password</h2>
                  <p>
                    Enter your new password below. Make sure it is at least
                    eight characters long.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="authInputGroup">
                    <label htmlFor="newPassword">New Password</label>

                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      className="authInput"
                      placeholder="Enter new password"
                      value={form.newPassword}
                      onChange={handleChange}
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <div className="authInputGroup">
                    <label htmlFor="confirmPassword">
                      Confirm New Password
                    </label>

                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      className="authInput"
                      placeholder="Confirm new password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="authButton"
                    disabled={loading}
                  >
                    {loading ? "Resetting Password..." : "Reset Password"}
                  </button>
                </form>

                <div className="authFooter">
                  Remember your password?{" "}
                  <Link to="/login">Back to Login</Link>
                </div>
              </>
            ) : (
              <div className="authSuccess">
                <div className="successIcon">✓</div>

                <span className="authEyebrow">PASSWORD UPDATED</span>

                <h2>Password Reset Successful!</h2>

                <p>
                  Your Charging Portal password has been changed successfully.
                  You can now log in using your new password.
                </p>

                <button
                  type="button"
                  className="authButton"
                  onClick={() => navigate("/login")}
                >
                  Continue to Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
