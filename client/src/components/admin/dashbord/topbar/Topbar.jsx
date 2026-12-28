import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import styles from "./Topbar.module.css";

const Topbar = ({ onMenuClick }) => {
  // ✅ accept onMenuClick
  const { user } = useAuth();

  return (
    <header className={styles.topbar}>
      {/* ✅ Hamburger — mobile only */}
      <button
        className={styles.menuBtn}
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        ☰
      </button>

      <div className={styles.titleGroup}>
        <h2 className={styles.title}>Dashboard</h2>
        <p className={styles.subtitle}>Welcome back 👋</p>
      </div>

      <div className={styles.right}>
        <Link
          to="/"
          className={styles.homeBtn}
          aria-label="Back to home page"
          title="Back to Home"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
            <path d="M9.5 21v-6h5v6" />
          </svg>
          <span className={styles.homeBtnText}>Home</span>
        </Link>

        <button className={styles.iconBtn} aria-label="Notifications">
          🔔
          <span className={styles.dot}></span>
        </button>

        <div className={styles.profile}>
          <div className={styles.avatar}>
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className={styles.profileInfo}>
            <p className={styles.name}>{user?.name || "User"}</p>
            <p className={styles.role}>Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
