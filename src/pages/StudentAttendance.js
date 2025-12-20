import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "../styles/StudentAttendance.module.css";
import { db } from "../firebase";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { toast } from "react-toastify";

function StudentAttendance() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ fullName: "", cardNumber: "" });
  const [courseId, setCourseId] = useState(null);
  const [qrValid, setQrValid] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [deviceId, setDeviceId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setCourseId(params.get("courseId"));

    const expiresParam = params.get("expires");
    if (expiresParam) {
      const expiry = new Date(parseInt(expiresParam));
      setExpiresAt(expiry);
      if (expiry < new Date()) {
        setQrValid(false);
        toast.error("This QR code has expired!");
      }
    }
  }, [location]);

  const generateDeviceFingerprint = async () => {
    const fingerprint = {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      colorDepth: window.screen.colorDepth,
      timestamp: new Date().getTime()
    };

    const fingerprintString = JSON.stringify(fingerprint);
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fingerprintString));
    const hashArray = Array.from(new Uint8Array(buffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return hashHex;
  };

  const initializeDeviceId = async () => {
    let id = localStorage.getItem('ats_device_id');
    if (!id) {
      id = await generateDeviceFingerprint();
      localStorage.setItem('ats_device_id', id);
    }
    setDeviceId(id);
  };

  useEffect(() => {
    initializeDeviceId();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // For card number, only allow digits and limit to 8
    if (name === "cardNumber") {
      const numericValue = value.replace(/\D/g, "").slice(0, 8);
      setForm({ ...form, [name]: numericValue });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  useEffect(() => {
    if (!expiresAt) return;

    const updateTimer = () => {
      const now = new Date();
      const diff = expiresAt - now;
      
      if (diff <= 0) {
        setQrValid(false);
        setTimeRemaining({ minutes: 0, seconds: 0, totalSeconds: 0 });
      } else {
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        const total = minutes * 60 + seconds;
        setTimeRemaining({ minutes, seconds, totalSeconds: total });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      if (!courseId) {
        toast.error("Invalid QR Code");
        setIsSubmitting(false);
        return;
      }

      if (!qrValid) {
        toast.error("QR Code expired. Cannot register attendance.");
        setIsSubmitting(false);
        return;
      }

      if (!deviceId) {
        toast.error("Unable to initialize device. Please refresh and try again.");
        setIsSubmitting(false);
        return;
      }

      if (!form.fullName.trim() || !form.cardNumber.trim()) {
        toast.error("Please fill in all fields.");
        setIsSubmitting(false);
        return;
      }

      // Validate card number is exactly 8 digits
      const cardNumberRegex = /^\d{8}$/;
      if (!cardNumberRegex.test(form.cardNumber.trim())) {
        toast.error("ID card number must be exactly 8 digits (e.g., 12220333)");
        setIsSubmitting(false);
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Check 1: Prevent same fullName + cardNumber combination
      const nameCardQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        where("fullName", "==", form.fullName.trim()),
        where("cardNumber", "==", form.cardNumber.trim())
      );

      const nameCardSnapshot = await getDocs(nameCardQuery);
      const nameCardAlreadyRegistered = nameCardSnapshot.docs.some(doc => {
        const data = doc.data();
        const entryTime = data.timestamp?.seconds ? data.timestamp.seconds * 1000 : new Date(data.timestamp).getTime();
        const entryDate = new Date(entryTime);
        return entryDate.toDateString() === today.toDateString();
      });

      if (nameCardAlreadyRegistered) {
        toast.error("This attendance record has already been submitted today.");
        setIsSubmitting(false);
        return;
      }

      // Check 2: Device-based duplicate prevention
      const deviceQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        where("deviceId", "==", deviceId)
      );

      const deviceSnapshot = await getDocs(deviceQuery);
      const deviceAlreadyRegistered = deviceSnapshot.docs.some(doc => {
        const data = doc.data();
        const entryTime = data.timestamp?.seconds ? data.timestamp.seconds * 1000 : new Date(data.timestamp).getTime();
        const entryDate = new Date(entryTime);
        return entryDate.toDateString() === today.toDateString();
      });

      if (deviceAlreadyRegistered) {
        toast.error("This device has already registered attendance for this course today.");
        setIsSubmitting(false);
        return;
      }

      // Check 3: Card-based duplicate prevention
      const cardQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        where("cardNumber", "==", form.cardNumber.trim())
      );

      const cardSnapshot = await getDocs(cardQuery);
      const cardAlreadyRegistered = cardSnapshot.docs.some(doc => {
        const data = doc.data();
        const entryTime = data.timestamp?.seconds ? data.timestamp.seconds * 1000 : new Date(data.timestamp).getTime();
        const entryDate = new Date(entryTime);
        return entryDate.toDateString() === today.toDateString();
      });

      if (cardAlreadyRegistered) {
        toast.error("This card has already registered for this course today.");
        setIsSubmitting(false);
        return;
      }

      // Check 4: fullName-based duplicate prevention
      const nameQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        where("fullName", "==", form.fullName.trim())
      );

      const nameSnapshot = await getDocs(nameQuery);
      const nameAlreadyRegistered = nameSnapshot.docs.some(doc => {
        const data = doc.data();
        const entryTime = data.timestamp?.seconds ? data.timestamp.seconds * 1000 : new Date(data.timestamp).getTime();
        const entryDate = new Date(entryTime);
        return entryDate.toDateString() === today.toDateString();
      });

      if (nameAlreadyRegistered) {
        toast.error("This name has already registered for this course today.");
        setIsSubmitting(false);
        return;
      }

      // All checks passed, submit attendance
      await addDoc(collection(db, "attendance"), {
        courseId,
        fullName: form.fullName.trim(),
        cardNumber: form.cardNumber.trim(),
        deviceId,
        deviceFingerprint: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        time: new Date(),  // Changed from 'timestamp' to 'time' to match CourseAttendance.js
        timestamp: new Date(),  // Keep for backward compatibility
        registeredDate: new Date().toDateString()
      });
      toast.success("Attendance registered successfully!");
      setForm({ fullName: "", cardNumber: "" });
    } catch (error) {
      toast.error("Failed to register attendance: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!courseId) {
    return (
      <div className={styles.container}>
        <h2 className={styles.title}>Invalid QR Code</h2>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoWrapper}>
          <img src="/logo.png" alt="Logo" className={styles.logo} />
        </div>

        {timeRemaining && timeRemaining.totalSeconds >= 0 && (
          <div className={styles.simpleTimer}>
            {String(timeRemaining.minutes).padStart(2, "0")}:{String(timeRemaining.seconds).padStart(2, "0")}
          </div>
        )}

        {!qrValid ? (
          <div className={styles.expiredMessage}>
            ❌ QR Code expired. Attendance registration is closed.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <input
              type="text"
              name="fullName"
              placeholder="الاسم الدراسي"
              value={form.fullName}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="cardNumber"
              placeholder="رقم البطاقة (8 أرقام)"
              value={form.cardNumber}
              onChange={handleChange}
              maxLength="8"
              pattern="\d{8}"
              inputMode="numeric"
              required
            />
            <button type="submit" className={styles.btn} disabled={isSubmitting}>
              {isSubmitting ? "جاري التسجيل..." : "حاضر"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default StudentAttendance;
