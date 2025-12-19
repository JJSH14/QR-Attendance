import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/AddCourse.module.css";
import { db, auth } from "../firebase"; 
import { collection, addDoc } from "firebase/firestore";
import { toast } from "react-toastify";

function AddCourse() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", description: "", startTime: "", endTime: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const time = form.startTime && form.endTime ? `${form.startTime}-${form.endTime}` : "";
      await addDoc(collection(db, "courses"), {
        name: form.name,
        description: form.description,
        time: time,
        doctorId: auth.currentUser.uid
      });
      toast.success("Course added successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>

        <h2 className={styles.title}>Create New Course</h2>
        <p className={styles.subtitle}>Add course details to start tracking attendance</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="name">Course Name</label>
            <input id="name" type="text" name="name" placeholder="Enter course name" value={form.name} onChange={handleChange} required />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="description">Course Description</label>
            <textarea id="description" name="description" placeholder="Describe your course" value={form.description} onChange={handleChange} required />
          </div>
          <div className={styles.timeGroup}>
            <div className={styles.timeField}>
              <label htmlFor="startTime">Start Time</label>
              <input id="startTime" type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
            </div>
            <div className={styles.timeSeparator}>—</div>
            <div className={styles.timeField}>
              <label htmlFor="endTime">End Time</label>
              <input id="endTime" type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
            </div>
          </div>
          <button type="submit" className={styles.btn}>Create Course</button>
        </form>
      </div>
    </div>
  );
}

export default AddCourse;
