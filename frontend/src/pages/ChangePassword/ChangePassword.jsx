import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./ChangePassword.css";

import Loader from "../../components/Loader/Loader";
export default function ChangePassword() {
  const navigate = useNavigate();

  const [changePassword, setChangePassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setChangePassword((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !changePassword.currentPassword ||
      !changePassword.newPassword ||
      !changePassword.confirmPassword
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    if (changePassword.newPassword !== changePassword.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (changePassword.newPassword === changePassword.currentPassword) {
      toast.error("Your new password must be different");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in again");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "https://chargingportal.onrender.com/api/auth/change-password",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(changePassword),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Password change failed");
        return;
      }

      toast.success(data.message || "Password changed successfully!");

      setChangePassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("Change password error:", err);
      toast.error("Unable to connect to the server");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    navigate("/login");
  };

  return (
    <>
      <Loader />
      <div className="authLayout">
        <div className="left">
          <div className="centered">
            <h2 className="brandName">Charging Portal</h2>

            <h1>Secure Your Account</h1>

            <p>
              Keep your account safe by regularly updating your password.
              Choose a strong password that you haven't used before.
            </p>
          </div>
        </div>

        <div className="right">
          <ToastContainer position="top-right" autoClose={3000} />

          <form onSubmit={handleSubmit} className="formContainer">
            <h2>Change Password</h2>
            <p className="formDescription">
              Enter your current password and choose a new one.
            </p>

            <div className="formGroup">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                id="currentPassword"
                className="input"
                name="currentPassword"
                type="password"
                placeholder="Enter current password"
                autoComplete="current-password"
                value={changePassword.currentPassword}
                onChange={handleChange}
                required
              />
            </div>

            <div className="formGroup">
              <label htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                className="input"
                name="newPassword"
                type="password"
                placeholder="Enter new password"
                autoComplete="new-password"
                value={changePassword.newPassword}
                onChange={handleChange}
                required
              />
            </div>

            <div className="formGroup">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                className="input"
                name="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                autoComplete="new-password"
                value={changePassword.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn primary"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
