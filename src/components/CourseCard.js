import React from "react";
import styles from "../styles/CourseCard.module.css";

function CourseCard({ course, onGenerateQR, onViewAttendance }) {
  return (
    <div className={styles.card}>
      <h3>{course.name}</h3>
      <p>{course.description}</p>
      <button className={styles.btn} onClick={() => onGenerateQR(course)}>Generate QR</button>
      <button className={styles.btn} onClick={onViewAttendance}>View Attendance</button>
    </div>
  );
}

export default CourseCard;
