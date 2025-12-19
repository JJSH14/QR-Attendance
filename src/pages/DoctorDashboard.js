import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CourseCard from "../components/CourseCard";
import { QRCodeCanvas } from "qrcode.react";
import styles from "../styles/DoctorDashboard.module.css";
import { db, auth } from "../firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc
} from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { toast } from "react-toastify";

function DoctorDashboard() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [selectedQR, setSelectedQR] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [doctorName, setDoctorName] = useState("");

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      setDoctorName(user.displayName || user.email || "Doctor");

      const q = query(
        collection(db, "courses"),
        where("doctorId", "==", user.uid)
      );

      const unsubscribeCourses = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setCourses(list);
      });

      return () => unsubscribeCourses();
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  const handleAddCourse = () => navigate("/add-course");

  const handleGenerateQR = (course) => {
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 5); 
    setExpiresAt(expiry);

    const qrUrl = `${window.location.origin}/attendance?courseId=${course.id}&expires=${expiry.getTime()}`;
    setSelectedQR(qrUrl);
  };

  const handleDeleteCourse = async (courseId) => {
    const confirmed = window.confirm(
      "⚠️ Delete Course?\n\n" +
        "This will permanently delete:\n" +
        "• The course\n" +
        "• All attendance records\n\n" +
        "This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "courses", courseId));
      toast.success("Course deleted successfully.");
    } catch (error) {
      toast.error("Failed to delete course. Please try again.");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <div className={styles.container}>
      {/* Decorative Background Shapes */}
      <div className={styles.decorativeBackground}>
        <div className={styles.bgShape1}></div>
        <div className={styles.bgShape2}></div>
        <div className={styles.bgShape3}></div>
      </div>

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.left}>
          <div className={styles.logoContainer}>
            <img src="/logo.png" alt="Logo" className={styles.logo} />
          </div>
          <div className={styles.headerText}>
            <h1 className={styles.title}>Dashboard</h1>
            <p className={styles.subtitle}>Attendance Management</p>
          </div>
        </div>

        <div className={styles.right}>
          <div className={styles.profile}>
            <img
              src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              alt="Doctor"
              className={styles.avatar}
            />
            <div className={styles.profileInfo}>
              <p className={styles.doctorLabel}>Dr.</p>
              <p className={styles.doctorName}>{doctorName}</p>
            </div>
          </div>

          <button className={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Stats Section */}
      <div className={styles.statsSection}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📚</div>
          <div className={styles.statContent}>
            <p className={styles.statLabel}>Courses</p>
            <p className={styles.statValue}>{courses.length}</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>✨</div>
          <div className={styles.statContent}>
            <p className={styles.statLabel}>Status</p>
            <p className={styles.statValue}>Active</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>🎯</div>
          <div className={styles.statContent}>
            <p className={styles.statLabel}>Ready</p>
            <p className={styles.statValue}>Go</p>
          </div>
        </div>
      </div>

      {/* Add Course Button */}
      <div className={styles.actionBar}>
        <button className={styles.addBtn} onClick={handleAddCourse}>
          <span className={styles.btnIcon}>+</span>
          <span>New Course</span>
        </button>
      </div>

      {/* Courses Section */}
      {courses.length > 0 ? (
        <div className={styles.coursesSection}>
          <h2 className={styles.sectionTitle}>Your Courses</h2>
          <div className={styles.courseList}>
            {courses.map((course) => (
              <div key={course.id} className={styles.courseCardWrapper}>
                <CourseCard
                  course={course}
                  onGenerateQR={handleGenerateQR}
                  onViewAttendance={() =>
                    navigate(`/attendance-view/${course.id}`)
                  }
                />
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDeleteCourse(course.id)}
                  title="Delete Course"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📖</div>
          <h3>No Courses</h3>
          <p>Create your first course to start tracking attendance</p>
          <button className={styles.emptyActionBtn} onClick={handleAddCourse}>
            Create Course
          </button>
        </div>
      )}

      {/* QR Code Modal */}
      {selectedQR && (
        <div className={styles.qrOverlay}>
          <div className={styles.qrContainer}>
            <button
              className={styles.closeBtn}
              onClick={() => setSelectedQR(null)}
            >
              ✕
            </button>
            <h3 className={styles.qrTitle}>QR Code</h3>
            <p className={styles.qrSubtitle}>Students scan to mark attendance</p>
            <div className={styles.qrWrapper}>
              <QRCodeCanvas value={selectedQR} size={220} level="H" />
            </div>
            {expiresAt && (
              <div className={styles.expiryInfo}>
                <p className={styles.expiryLabel}>⏱️ Expires in 5 minutes</p>
                <p className={styles.expiryTime}>{expiresAt.toLocaleTimeString()}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorDashboard;
