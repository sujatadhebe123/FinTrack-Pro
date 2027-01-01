import API from "../config/api";
import React, { useState } from "react";
import bgImage from "../assets/loginpage.jpg"; // ✅ background image

const Register = ({ onLoginClick }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      alert("All fields required ❌");
      return;
    }

    try {
      const res = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Registration failed ❌");
        return;
      }

      alert("Registration successful ✅");
      onLoginClick();
    } catch (error) {
      console.error(error);
      alert("Server error ❌");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.overlay}></div>

      <div style={styles.card}>
        <h2 style={styles.heading}>Create Account ✨</h2>

        <form onSubmit={handleRegister}>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={styles.input}
          />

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
            Register
          </button>
        </form>

        <p style={styles.bottomText}>
          Already have an account?{" "}
          <span style={styles.link} onClick={onLoginClick}>
            Login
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
    boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
    textAlign: "center",
    zIndex: 2,
  },
  heading: {
    marginBottom: "25px",
    color: "#2e7d32",
    fontSize: "26px",
    fontWeight: "bold",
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

export default Register;