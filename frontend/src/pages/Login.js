import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "../styles/logins.css";
import loginImage from "../login-image.jpg"; // ✅ Import the image

function Login() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("authToken")) {
      const role = localStorage.getItem("role");
      if (role === "vendor") {
        navigate("/vendordashboard");
      } else {
        navigate("/customerdashboard");
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOtpChange = (e) => setOtp(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, password } = formData;

    if (!username || !password) {
      setError("Both username and password are required.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:8000/auth/sendOtp", {
        username,
        password,
      });

      if (response.data.message === "OTP sent to your email.") {
        setStep(2);
        setSuccess("OTP sent to your registered email.");
        setFormData((prev) => ({
          ...prev,
          email: response.data.email,
        }));
        setError("");
      } else {
        setError("Failed to send OTP. Please try again.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error || "Server error. Please try again."
      );
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setError("Please enter the OTP sent to your email.");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:8000/auth/verifyOtp",
        {
          email: formData.email,
          otp,
        }
      );

      const { token, role, userId, email, firstName, surname } = response.data;
      localStorage.setItem("authToken", token);
      localStorage.setItem("role", role);
      localStorage.setItem("userId", userId);
      localStorage.setItem("email", email);
      localStorage.setItem("firstName", firstName);
      localStorage.setItem("surname", surname);

      if (role === "customer") {
        navigate("/customerdashboard");
      } else if (role === "vendor") {
        navigate("/vendordashboard");
      } else {
        setError("Unrecognized role. Please contact support.");
      }
    } catch (error) {
      setError(error.response?.data?.error || "Failed to verify OTP.");
    }
  };

  return (
    <div className="login-page">
      {/* 🔹 Navbar */}
      <nav className="custom-navbar">
        <Link to="/" className="nav-link">
          Home
        </Link>
        <Link to="/contact" className="nav-link">
          Contact Us
        </Link>
      </nav>

      <div className="login-container">
        {/* 🔹 Left Side - Image */}
        <div className="login-image">
          <img src={loginImage} alt="Login Visual" />
        </div>

        {/* 🔹 Right Side - Login Form */}
        <div className="login-form">
          <div className="login-card">
            {step === 1 ? (
              <form onSubmit={handleSubmit}>
                <h2 className="login-title">Login to Your Account</h2>
                {error && <p className="error-message">{error}</p>}
                {success && <p className="success-message">{success}</p>}

                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button type="submit" className="btn-primary">
                  Login
                </button>
              </form>
            ) : (
              <div>
                <h2 className="login-title">Enter OTP</h2>
                {error && <p className="error-message">{error}</p>}
                {success && <p className="success-message">{success}</p>}

                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={handleOtpChange}
                  required
                />
                <button onClick={handleVerifyOtp} className="btn-primary">
                  Verify OTP
                </button>
              </div>
            )}

            <div className="signup-redirect">
              <p>Don't have an account?</p>
              <Link to="/signup" className="btn-secondary">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
