import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { toast } from "react-toastify";
import styles from "../styles/DoctorLogin.module.css";
import { getFriendlyMessage } from "../utils/firebaseErrors";

function DoctorLogin() {
  const [form, setForm] = useState({ email: "", password: "", rememberMe: false });
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleRememberMe = (e) =>
    setForm({ ...form, rememberMe: e.target.checked });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email) {
      toast.error("Email is required.");
      return;
    }

    if (!form.email.includes("@")) {
      toast.error("Please enter a valid email.");
      return;
    }

    if (!form.password) {
      toast.error("Password is required.");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, form.email, form.password);
      toast.success("Login successful!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(getFriendlyMessage(error.code));
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.brandingBackground}>
        <div className={styles.brandingText}>
          <h1 className={styles.brandQR}>QR</h1>
          <p className={styles.brandAttendance}>Attendance</p>
          <p className={styles.brandManagement}>Management</p>
          <p className={styles.brandSystem}>System</p>
        </div>
        <div className={styles.brandingShapes}>
          <div className={styles.brandShape1}></div>
          <div className={styles.brandShape2}></div>
          <div className={styles.brandShape3}></div>
        </div>
      </div>

      <div className={styles.decorativeShapes}>
        <div className={styles.shape1}></div>
        <div className={styles.shape2}></div>
        <div className={styles.shape3}></div>
        <div className={styles.shape4}></div>
        <div className={styles.shape5}></div>
        <div className={styles.shape6}></div>
        <div className={styles.shape7}></div>
      </div>

      <div className={styles.centerContent}>
        <div className={styles.logoSection}>
          <img src="/logo.png" alt="QR Attendance" className={styles.headerLogo} />
        </div>
        <div className={styles.formWrapper}>
          <h2 className={styles.formHeading}>Sign In to Your Account</h2>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
              />
            </div>

            <div className={styles.rememberMe}>
              <input
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                checked={form.rememberMe}
                onChange={handleRememberMe}
              />
              <label htmlFor="rememberMe">Remember me</label>
            </div>

            <button type="submit" className={styles.btn}>
              Sign In
            </button>
          </form>

          <p className={styles.link}>
            Don't have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default DoctorLogin;
