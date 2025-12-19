import React from "react";
import styles from "../styles/Footer.module.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Logo Section */}
        <div className={styles.section}>
          <div className={styles.logoGroup}>
            <div className={styles.logoSquare}>
              <img src="/logo.png" alt="QR Attendance Logo" className={styles.logoImg} />
            </div>
              <img src="/university-logo.png" alt="University Logo" className={`${styles.logoImg} ${styles.uniLogo}`} />
          </div>
          <h3 className={styles.brandName}>QR Attendance System</h3>
          <p className={styles.tagline}>Smart Attendance Tracking Solution</p>
        </div>

        {/* Info Section */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>About</h4>
          <ul className={styles.links}>
            <li><a href="#about">About System</a></li>
            <li><a href="#features">Features</a></li>
            <li><a href="#privacy">Privacy Policy</a></li>
            <li><a href="#contact">Contact Us</a></li>
          </ul>
        </div>

        {/* Quick Links */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Quick Links</h4>
          <ul className={styles.links}>
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/add-course">Create Course</a></li>
            <li><a href="#help">Help & Support</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>
        </div>
      </div>

      {/* Bottom Section */}
      <div className={styles.bottom}>
        <p className={styles.copyright}>
          © {currentYear} QR Attendance System. All rights reserved.
        </p>
        <p className={styles.credit}>
          Developed for Smart Education Management
        </p>
      </div>

      {/* Decorative Line */}
      <div className={styles.decorativeLine}></div>
    </footer>
  );
}

export default Footer;
