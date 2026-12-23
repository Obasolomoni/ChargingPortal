
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Loader from "../../components/Loader/Loader";
import "./forgotPassword.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://chargingportal.onrender.com";

export default function ForgotPassword() {
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userEmail.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userEmail: userEmail.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setEmailSent(true);
      toast.success("Reset instructions requested successfully.");
    } catch (error) {
      toast.error(error.message || "Unable to process your request.");
    } finally {
      setLoading(false);
    }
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
              <span>↗</span>
            </div>

            <h1>Account Recovery</h1>

            <p>
              Your account security matters to us. Recover access to your
              Charging Portal account with a few simple steps.
            </p>
          </div>

          <p className="authCopyright">
            © {new Date().getFullYear()} Charging Portal. All rights reserved.
          </p>
        </div>

        <div className="authRight">
          <div className="authFormContainer">
            {!emailSent ? (
              <>
                <div className="authHeading">
                  <span className="authEyebrow">ACCOUNT SECURITY</span>
                  <h2>Forgot Password?</h2>
                  <p>
                    Don't worry. Enter the email address associated with your
                    account and we'll send you instructions to reset your
                    password.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="authInputGroup">
                    <label htmlFor="userEmail">Email Address</label>

                    <input
                      type="email"
                      id="userEmail"
                      className="authInput"
                      placeholder="Enter your registered email"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="authButton"
                    disabled={loading}
                  >
                    {loading ? "Sending..." : "Send Reset Instructions"}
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

                <span className="authEyebrow">CHECK YOUR EMAIL</span>

                <h2>Request Submitted</h2>

                <p>
                  If an account exists with the email address you entered,
                  password reset instructions will be sent to it.
                </p>

                <p className="authEmailDisplay">{userEmail}</p>

                <p className="authSmallText">
                  Check your inbox and spam folder. The reset link expires
                  after 15 minutes.
                </p>

                <Link to="/login" className="authButton authButtonLink">
                  Back to Login
                </Link>

                <button
                  type="button"
                  className="authTextButton"
                  onClick={() => setEmailSent(false)}
                >
                  Try another email
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
