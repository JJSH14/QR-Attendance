import React from "react";
import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

import DoctorSignUp from "./pages/DoctorSignUp";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorDashboard from "./pages/DoctorDashboard";
import AddCourse from "./pages/AddCourse";
import StudentAttendance from "./pages/StudentAttendance";
import CourseAttendance from "./pages/CourseAttendance";
import Footer from "./components/Footer";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<DoctorLogin />} />
        <Route path="/signup" element={<DoctorSignUp />} />
        <Route path="/dashboard" element={<DoctorDashboard />} />
        <Route path="/add-course" element={<AddCourse />} />
        <Route path="/attendance" element={<StudentAttendance />} />
        <Route path="/attendance-view/:courseId" element={<CourseAttendance />} />
      </Routes>

      <Footer />

      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}

export default App;
