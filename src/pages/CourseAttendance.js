import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "../styles/CourseAttendance.module.css";
import { db, auth } from "../firebase"; 
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, getDocs } from "firebase/firestore";
import { toast } from "react-toastify";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { sendAttendanceNotification, isEmailServiceConfigured, initializeEmailJS } from "../utils/emailService";

function CourseAttendance() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [searchCard, setSearchCard] = useState("");
  const [newStudent, setNewStudent] = useState({ 
    fullName: "", 
    cardNumber: "",
    selectedLectureDate: "" 
  });
  const [notifyingStudents, setNotifyingStudents] = useState(new Set());
  const [notifiedStudents, setNotifiedStudents] = useState(new Set());

  const parseTimestamp = (t) => {
    try {
      if (!t) return null;
      if (t instanceof Date) return t;
      if (typeof t.toDate === "function") return t.toDate();
      if (typeof t === "object" && typeof t.seconds === "number") return new Date(t.seconds * 1000);
      if (typeof t === "number" || typeof t === "string") return new Date(t);
      return null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    // Initialize EmailJS on component mount
    initializeEmailJS();
    
    const q = query(collection(db, "attendance"), where("courseId", "==", courseId));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          time: parseTimestamp(data.time)
        };
      });
      setAttendance(list);
    });
    return () => unsub();
  }, [courseId]);

  // Group attendance by lecture date
  const groupedByDate = useMemo(() => {
    const groups = {};
    attendance.forEach(entry => {
      if (!entry.time) return;
      const dateKey = entry.time.toLocaleDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = {
          date: entry.time,
          dateString: dateKey,
          students: []
        };
      }
      groups[dateKey].students.push(entry);
    });
    
    // Sort by date descending (most recent first)
    return Object.values(groups).sort((a, b) => b.date - a.date);
  }, [attendance]);

  // Filter students for selected date
  const filteredStudents = useMemo(() => {
    if (!selectedDate) return [];
    
    const dateGroup = groupedByDate.find(g => g.dateString === selectedDate);
    if (!dateGroup) return [];
    
    let students = [...dateGroup.students];
    
    if (searchName.trim()) {
      students = students.filter(s => 
        s.fullName.toLowerCase().includes(searchName.toLowerCase())
      );
    }
    
    if (searchCard.trim()) {
      students = students.filter(s => 
        s.cardNumber.toLowerCase().includes(searchCard.toLowerCase())
      );
    }
    
    return students;
  }, [selectedDate, groupedByDate, searchName, searchCard]);

  // Stats calculation with AI insights
  const stats = useMemo(() => {
    return groupedByDate.map(g => ({
      date: g.dateString,
      count: g.students.length
    }));
  }, [groupedByDate]);

  const aiInsights = useMemo(() => {
    if (groupedByDate.length === 0) return null;

    const allStudents = attendance.reduce((acc, record) => {
      if (!acc.find(s => s.cardNumber === record.cardNumber)) {
        acc.push({
          fullName: record.fullName,
          cardNumber: record.cardNumber,
          attendanceCount: 0
        });
      }
      const student = acc.find(s => s.cardNumber === record.cardNumber);
      student.attendanceCount++;
      return acc;
    }, []);

    const totalSessions = groupedByDate.length;
    const averageAttendance = stats.reduce((sum, s) => sum + s.count, 0) / totalSessions;
    
    // Calculate trend
    const recentSessions = stats.slice(0, 3);
    const olderSessions = stats.slice(3, 6);
    const recentAvg = recentSessions.reduce((sum, s) => sum + s.count, 0) / (recentSessions.length || 1);
    const olderAvg = olderSessions.reduce((sum, s) => sum + s.count, 0) / (olderSessions.length || 1);
    const trend = recentAvg > olderAvg ? "increasing" : recentAvg < olderAvg ? "decreasing" : "stable";
    const trendPercentage = olderAvg > 0 ? Math.abs(((recentAvg - olderAvg) / olderAvg) * 100).toFixed(1) : 0;

    // Predict next session
    const predictedNext = Math.round(averageAttendance + (recentAvg - olderAvg) * 0.3);

    // Find best and worst days
    const sortedStats = [...stats].sort((a, b) => b.count - a.count);
    const bestDay = sortedStats[0];
    const worstDay = sortedStats[sortedStats.length - 1];

    // Identify at-risk students (attended less than 60% of sessions)
    const atRiskStudents = allStudents.filter(s => 
      (s.attendanceCount / totalSessions) < 0.6
    ).slice(0, 5);

    // Overall attendance rate
    const totalPossibleAttendance = allStudents.length * totalSessions;
    const totalActualAttendance = attendance.length;
    const attendanceRate = totalPossibleAttendance > 0 
      ? ((totalActualAttendance / totalPossibleAttendance) * 100).toFixed(1) 
      : 0;

    return {
      averageAttendance: averageAttendance.toFixed(1),
      trend,
      trendPercentage,
      predictedNext,
      bestDay,
      worstDay,
      atRiskStudents,
      attendanceRate,
      totalStudents: allStudents.length,
      totalSessions
    };
  }, [groupedByDate, stats, attendance]);

  const exportToCSV = (dateString) => {
    const dateGroup = groupedByDate.find(g => g.dateString === dateString);
    if (!dateGroup || dateGroup.students.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = ["Student Name", "Card Number", "Attendance Time", "Lecture Date"];
    const rows = dateGroup.students.map(s => [
      s.fullName,
      s.cardNumber,
      s.time ? s.time.toLocaleTimeString() : "-",
      dateString
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `attendance_${dateString.replace(/\//g, "-")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Attendance exported successfully!");
  };

  const handleAddStudent = async () => {
    if (!newStudent.fullName || !newStudent.cardNumber) {
      toast.error("Please fill all fields!");
      return;
    }

    if (!newStudent.selectedLectureDate) {
      toast.error("Please select a lecture date!");
      return;
    }

    // Parse the selected date and set time to match first student's time or current time
    const selectedDateObj = new Date(newStudent.selectedLectureDate);
    const dateGroup = groupedByDate.find(g => 
      g.date.toLocaleDateString() === selectedDateObj.toLocaleDateString()
    );

    // Use first student's time from that date, or noon if it's a new date
    let attendanceTime;
    if (dateGroup && dateGroup.students.length > 0) {
      attendanceTime = new Date(dateGroup.students[0].time);
    } else {
      attendanceTime = new Date(selectedDateObj);
      attendanceTime.setHours(12, 0, 0, 0);
    }

    const q = query(
      collection(db, "attendance"),
      where("courseId", "==", courseId),
      where("cardNumber", "==", newStudent.cardNumber)
    );

    const snapshot = await getDocs(q);
    const alreadyRegisteredOnDate = snapshot.docs.some(doc => {
      const data = doc.data();
      const entryDate = parseTimestamp(data.time);
      if (!entryDate) return false;
      return entryDate.toLocaleDateString() === selectedDateObj.toLocaleDateString();
    });

    if (alreadyRegisteredOnDate) {
      toast.error("This student is already registered for this lecture date!");
      return;
    }

    try {
      await addDoc(collection(db, "attendance"), {
        courseId,
        fullName: newStudent.fullName,
        cardNumber: newStudent.cardNumber,
        time: attendanceTime
      });
      toast.success("Student added successfully!");
      setNewStudent({ fullName: "", cardNumber: "", selectedLectureDate: "" });
    } catch (error) {
      toast.error("Failed to add student: " + error.message);
    }
  };

  const handleDeleteStudent = async (id) => {
    const confirmed = window.confirm("⚠️ Delete this student record?");
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, "attendance", id));
      toast.success("Student record deleted.");
    } catch (error) {
      toast.error("Failed to delete student: " + error.message);
    }
  };

  const handleNotifyStudent = async (student) => {
    console.log('🔔 Notify button clicked for:', student.fullName);
    
    // Check if email service is configured
    if (!isEmailServiceConfigured()) {
      const errorMsg = "⚠️ Email service not configured!\n\nSteps to fix:\n1. Go to https://emailjs.com\n2. Create account and email service\n3. Update credentials in src/utils/emailService.js\n\nCurrent values are still set to 'YOUR_SERVICE_ID'";
      toast.error(errorMsg, { autoClose: 8000 });
      console.error('❌ Email service not configured');
      return;
    }

    // Extract student ID from card number (assuming it's 8 digits)
    const studentId = student.cardNumber || '';
    
    if (!studentId || studentId.length !== 8) {
      toast.error("Invalid student ID format. Card number must be exactly 8 digits.");
      console.error('❌ Invalid student ID:', studentId);
      return;
    }

    // Check if already notified
    if (notifiedStudents.has(studentId)) {
      toast.info(`${student.fullName} has already been notified.`);
      return;
    }

    // Set loading state
    setNotifyingStudents(prev => new Set(prev).add(studentId));

    try {
      // Get instructor info from Firebase Auth or localStorage
      const currentUser = auth.currentUser;
      const instructorEmail = currentUser?.email || localStorage.getItem('doctorEmail') || 'instructor@najah.edu';
      const instructorName = currentUser?.displayName || localStorage.getItem('doctorName') || 'Instructor';
      const courseName = localStorage.getItem('courseName') || 'your course';

      console.log('📋 Instructor Info:', { instructorName, instructorEmail, courseName });

      // Send email
      const result = await sendAttendanceNotification({
        studentName: student.fullName,
        studentId: studentId,
        instructorName: instructorName,
        instructorEmail: instructorEmail,
        courseName: courseName,
        attendancePercentage: ((student.attendanceCount / aiInsights.totalSessions) * 100).toFixed(0),
        sessionsAttended: student.attendanceCount,
        totalSessions: aiInsights.totalSessions
      });

      if (result.success) {
        toast.success(`✅ Notification sent to ${student.fullName} at ${result.studentEmail}`, { autoClose: 5000 });
        // Mark as notified
        setNotifiedStudents(prev => new Set(prev).add(studentId));
      } else {
        toast.error(`❌ Failed to send: ${result.error}`, { autoClose: 7000 });
      }
    } catch (error) {
      console.error('❌ Exception in handleNotifyStudent:', error);
      toast.error(`Error: ${error.message}`);
    } finally {
      // Remove loading state
      setNotifyingStudents(prev => {
        const newSet = new Set(prev);
        newSet.delete(studentId);
        return newSet;
      });
    }
  };

  const toggleDate = (dateString) => {
    setSelectedDate(selectedDate === dateString ? null : dateString);
    setSearchName("");
    setSearchCard("");
  };

  return (
    <div className={styles.container}>
      {/* Decorative Background Shapes */}
      <div className={styles.decorativeBackground}>
        <div className={styles.bgShape1}></div>
        <div className={styles.bgShape2}></div>
      </div>

      <div className={styles.content}>
        {/* Header Section */}
        <div className={styles.header}>
          <div className={styles.logoContainer}>
            <img src="/logo.png" alt="Logo" className={styles.logo} />
          </div>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            ← Back to Dashboard
          </button>
        </div>

        {/* Title Section */}
        <div className={styles.titleSection}>
          <h1 className={styles.title}>Attendance Records</h1>
          <p className={styles.subtitle}>
            {groupedByDate.length} lecture session{groupedByDate.length !== 1 ? 's' : ''} · {attendance.length} total records
          </p>
        </div>

        {/* Add Student Form */}
        <div className={styles.addStudentForm}>
          <input
            type="text"
            placeholder="Student Name"
            value={newStudent.fullName}
            onChange={e => setNewStudent({ ...newStudent, fullName: e.target.value })}
          />
          <input
            type="text"
            placeholder="Card Number"
            value={newStudent.cardNumber}
            onChange={e => setNewStudent({ ...newStudent, cardNumber: e.target.value })}
          />
          <input
            type="date"
            placeholder="Lecture Date"
            value={newStudent.selectedLectureDate}
            onChange={e => setNewStudent({ ...newStudent, selectedLectureDate: e.target.value })}
            className={styles.dateInput}
          />
          <button onClick={handleAddStudent}>Add Student</button>
        </div>

        {/* Lecture Sessions (Accordion) */}
        <div className={styles.lecturesSection}>
          <h2 className={styles.sectionTitle}>Lecture Sessions</h2>
          
          {groupedByDate.length > 0 ? (
            <div className={styles.lecturesList}>
              {groupedByDate.map((lecture) => (
                <div key={lecture.dateString} className={styles.lectureCard}>
                  {/* Lecture Header */}
                  <div 
                    className={`${styles.lectureHeader} ${selectedDate === lecture.dateString ? styles.active : ''}`}
                    onClick={() => toggleDate(lecture.dateString)}
                  >
                    <div className={styles.lectureInfo}>
                      <div className={styles.lectureDate}>
                        <span className={styles.dateIcon}>📅</span>
                        <span className={styles.dateText}>{lecture.dateString}</span>
                      </div>
                      <div className={styles.lectureStats}>
                        <span className={styles.studentCount}>
                          {lecture.students.length} student{lecture.students.length !== 1 ? 's' : ''}
                        </span>
                        <span className={styles.timeRange}>
                          {lecture.students.length > 0 && lecture.students[0].time ? 
                            lecture.students[0].time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                        </span>
                      </div>
                    </div>
                    <div className={styles.lectureActions}>
                      <button
                        className={styles.exportBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          exportToCSV(lecture.dateString);
                        }}
                        title="Export to CSV"
                      >
                        📥 Export
                      </button>
                      <span className={styles.expandIcon}>
                        {selectedDate === lecture.dateString ? '▼' : '▶'}
                      </span>
                    </div>
                  </div>

                  {/* Lecture Content (Expandable) */}
                  {selectedDate === lecture.dateString && (
                    <div className={styles.lectureContent}>
                      {/* Search Filters */}
                      <div className={styles.searchFilters}>
                        <input
                          type="text"
                          placeholder="Search by Name"
                          value={searchName}
                          onChange={e => setSearchName(e.target.value)}
                          className={styles.searchInput}
                        />
                        <input
                          type="text"
                          placeholder="Search by Card Number"
                          value={searchCard}
                          onChange={e => setSearchCard(e.target.value)}
                          className={styles.searchInput}
                        />
                      </div>

                      {/* Students Table */}
                      <div className={styles.studentsTable}>
                        <table className={styles.table}>
                          <thead>
                            <tr>
                              <th>Student Name</th>
                              <th>Card Number</th>
                              <th>Attendance Time</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredStudents.length > 0 ? (
                              filteredStudents.map(student => (
                                <tr key={student.id}>
                                  <td>{student.fullName}</td>
                                  <td>{student.cardNumber}</td>
                                  <td>{student.time ? student.time.toLocaleTimeString() : "-"}</td>
                                  <td>
                                    <button
                                      className={styles.deleteBtn}
                                      onClick={() => handleDeleteStudent(student.id)}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="4" className={styles.noDataMessage}>
                                  {searchName || searchCard ? "No matching students found" : "No students attended"}
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p className={styles.emptyIcon}>📋</p>
              <p className={styles.emptyText}>No attendance records yet</p>
            </div>
          )}
        </div>

        {/* Statistics Section */}
        <div className={styles.statsSection}>
          <div className={styles.statsHeader}>
            <h3 className={styles.statsTitle}>🤖 AI-Powered Attendance Insights</h3>
            <span className={styles.aiLabel}>Powered by Smart Analytics</span>
          </div>

          {aiInsights ? (
            <>
              {/* Key Metrics Cards */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricIcon}>📊</div>
                  <div className={styles.metricContent}>
                    <p className={styles.metricLabel}>Attendance Rate</p>
                    <p className={styles.metricValue}>{aiInsights.attendanceRate}%</p>
                    <p className={styles.metricSubtext}>Overall performance</p>
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricIcon}>📈</div>
                  <div className={styles.metricContent}>
                    <p className={styles.metricLabel}>Trend Analysis</p>
                    <p className={`${styles.metricValue} ${styles[aiInsights.trend]}`}>
                      {aiInsights.trend === "increasing" ? "↑" : aiInsights.trend === "decreasing" ? "↓" : "→"} {aiInsights.trendPercentage}%
                    </p>
                    <p className={styles.metricSubtext}>
                      {aiInsights.trend === "increasing" ? "Growing" : aiInsights.trend === "decreasing" ? "Declining" : "Stable"}
                    </p>
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricIcon}>🎯</div>
                  <div className={styles.metricContent}>
                    <p className={styles.metricLabel}>Avg. per Session</p>
                    <p className={styles.metricValue}>{aiInsights.averageAttendance}</p>
                    <p className={styles.metricSubtext}>students attending</p>
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricIcon}>🔮</div>
                  <div className={styles.metricContent}>
                    <p className={styles.metricLabel}>Next Session</p>
                    <p className={styles.metricValue}>{aiInsights.predictedNext}</p>
                    <p className={styles.metricSubtext}>predicted attendance</p>
                  </div>
                </div>
              </div>

              {/* Chart and Insights Row */}
              <div className={styles.insightsRow}>
                {/* Chart */}
                <div className={styles.chartCard}>
                  <h4 className={styles.cardTitle}>Attendance Trend</h4>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={stats}
                      margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(102, 126, 234, 0.1)" />
                      <XAxis dataKey="date" stroke="#999" tick={{ fontSize: 12 }} />
                      <YAxis stroke="#999" tick={{ fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          border: '1px solid rgba(102, 126, 234, 0.2)',
                          borderRadius: '8px',
                          fontSize: '13px'
                        }}
                      />
                      <Bar dataKey="count" fill="#667eea" name="Students" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Insights Panel */}
                <div className={styles.insightsPanel}>
                  <div className={styles.insightCard}>
                    <h4 className={styles.insightTitle}>📅 Best Attendance</h4>
                    <p className={styles.insightDate}>{aiInsights.bestDay.date}</p>
                    <p className={styles.insightValue}>{aiInsights.bestDay.count} students</p>
                  </div>

                  <div className={styles.insightCard}>
                    <h4 className={styles.insightTitle}>📉 Lowest Attendance</h4>
                    <p className={styles.insightDate}>{aiInsights.worstDay.date}</p>
                    <p className={styles.insightValue}>{aiInsights.worstDay.count} students</p>
                  </div>

                  <div className={styles.insightCard}>
                    <h4 className={styles.insightTitle}>👥 Total Students</h4>
                    <p className={styles.insightValue}>{aiInsights.totalStudents}</p>
                    <p className={styles.insightSubtext}>{aiInsights.totalSessions} sessions recorded</p>
                  </div>
                </div>
              </div>

              {/* At-Risk Students */}
              {aiInsights.atRiskStudents.length > 0 && (
                <div className={styles.riskCard}>
                  <h4 className={styles.riskTitle}>⚠️ Students Needing Attention</h4>
                  <p className={styles.riskDescription}>
                    Students with attendance below 60% threshold
                  </p>
                  <div className={styles.riskList}>
                    {aiInsights.atRiskStudents.map((student, idx) => {
                      const studentId = student.cardNumber || '';
                      const isNotifying = notifyingStudents.has(studentId);
                      const isNotified = notifiedStudents.has(studentId);
                      
                      return (
                        <div key={idx} className={styles.riskItem}>
                          <div className={styles.riskInfo}>
                            <span className={styles.riskName}>{student.fullName}</span>
                            <span className={styles.riskStats}>
                              {student.attendanceCount}/{aiInsights.totalSessions} sessions
                              <span className={styles.riskPercentage}>
                                ({((student.attendanceCount / aiInsights.totalSessions) * 100).toFixed(0)}%)
                              </span>
                            </span>
                          </div>
                          <button
                            className={`${styles.notifyButton} ${isNotified ? styles.notified : ''}`}
                            onClick={() => handleNotifyStudent(student)}
                            disabled={isNotifying || isNotified}
                            title={isNotified ? 'Already notified' : 'Send email notification'}
                          >
                            {isNotifying ? (
                              <>
                                <span className={styles.spinner}></span>
                                Sending...
                              </>
                            ) : isNotified ? (
                              <>
                                ✓ Notified
                              </>
                            ) : (
                              <>
                                📧 Notify
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <p className={styles.emptyIcon}>📊</p>
              <p className={styles.emptyText}>No attendance data yet. Add students to see AI-powered insights.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseAttendance;
