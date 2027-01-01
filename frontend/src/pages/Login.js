import API from "../config/api";
import React, { useState } from "react";
import axios from "axios";
import bgImage from "../assets/loginpage.jpg"; // ✅ added background image

const Login = ({ onRegisterClick, onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        `${API}/api/auth/login`,
        { email, password }
      );

      alert("Login successful ✅");

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      onLoginSuccess(res.data.user);
    } catch (err) {
      alert(err.response?.data?.message || "Invalid credentials ❌");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.overlay}></div>

      <div style={styles.card}>
        <h2 style={styles.heading}>Login 👋</h2>

        <form onSubmit={handleLogin}>
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button type="submit" style={styles.button}>
            Login
          </button>
        </form>

        <p style={styles.bottomText}>
          Don’t have an account?{" "}
          <span style={styles.link} onClick={onRegisterClick}>
            Register
          </span>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    position: "relative",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Segoe UI, sans-serif",
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
  },
  card: {
    position: "relative",
    background: "#ffffff",
    padding: "40px",
    borderRadius: "18px",
    width: "360px",
    boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
    textAlign: "center",
    zIndex: 2,
  },
  heading: {
    marginBottom: "25px",
    color: "#2e7d32",
    fontSize: "28px",
  },
  input: {
    width: "100%",
    padding: "14px",
    marginBottom: "18px",
    borderRadius: "10px",
    border: "1px solid #ddd",
    fontSize: "15px",
    outline: "none",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg,#2e7d32,#66bb6a)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.3s ease",
  },
  link: {
    color: "#2e7d32",
    cursor: "pointer",
    fontWeight: "bold",
  },
  bottomText: {
    marginTop: "20px",
    fontSize: "14px",
    color: "#555",
  },
};

export default Login;