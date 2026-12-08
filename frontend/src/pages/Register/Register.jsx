
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./Register.css";
import Loader from "../../components/Loader/Loader";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    userName: "",
    userEmail: "",
    userPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const res = await fetch(
        "https://chargingportal.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Registration failed.");
        return;
      }

      toast.success("Registration successful!");

      // Only save these if your backend returns them.
      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      if (data.userName) {
        localStorage.setItem("userName", data.userName);
      }

      if (data.role) {
        localStorage.setItem("role", data.role);
      }

      setForm({
        userName: "",
        userEmail: "",
        userPassword: "",
      });

      // If registration returned a token, continue to charging.
      // Otherwise, ask the user to log in.
      setTimeout(() => {
        navigate(data.token ? "/charging" : "/login");
      }, 1200);

    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    navigate("/login");
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />

      <Loader />

      <div className="authLayout">
        <div className="leftSide">
          <div className="welcomeContent">
            <span className="welcomeTag">CHARGING PORTAL</span>
            <h2>Welcome aboard!</h2>
            <p>
              Already have an account? Sign in to continue managing
              your charging activities.
            </p>

            <button
              type="button"
              className="btn primary"
              onClick={handleLogin}
            >
              Login
            </button>
          </div>
        </div>

        <div className="rightSide">
          <form onSubmit={handleSubmit} className="formCard">
            <div className="formHeading">
              <h2>Create an account</h2>
              <p>Fill in your details to get started.</p>
            </div>

            <div className="formGroup">
              <label htmlFor="userName">Username</label>
              <input
                id="userName"
                className="input"
                name="userName"
                type="text"
                placeholder="Enter your username"
                value={form.userName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="formGroup">
              <label htmlFor="userEmail">Email address</label>
              <input
                id="userEmail"
                className="input"
                name="userEmail"
                type="email"
                placeholder="Enter your email"
                value={form.userEmail}
                onChange={handleChange}
                required
              />
            </div>

            <div className="formGroup">
              <label htmlFor="userPassword">Password</label>
              <input
                id="userPassword"
                className="input"
                name="userPassword"
                type="password"
                placeholder="Create a password"
                value={form.userPassword}
                onChange={handleChange}
                minLength={8}
                required
              />
              <small>Use at least 8 characters.</small>
            </div>

            <button
              type="submit"
              className="btn secondary"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>

            <p className="mobileLogin">
              Already have an account?{" "}
              <button type="button" onClick={handleLogin}>
                Login
              </button>
            </p>
          </form>
        </div>
        <p className="forgotText">Forgot Password?<span onClick={() => navigate("/changePassword")}>Reset it here</span></p>
      </div>
    </>
  );
}
