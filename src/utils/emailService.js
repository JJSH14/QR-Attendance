import emailjs from '@emailjs/browser';

// EmailJS Configuration
// You need to sign up at https://www.emailjs.com/ and get your credentials
const EMAILJS_SERVICE_ID = 'service_if59vlk'; // Your EmailJS service ID
const EMAILJS_TEMPLATE_ID = 'template_5tiaxye'; // Your EmailJS template ID
const EMAILJS_PUBLIC_KEY = 'Qud_B2GATSKElzia9'; // Your EmailJS public key

let isInitialized = false;

/**
 * Initialize EmailJS
 */
export const initializeEmailJS = () => {
  if (!isInitialized && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    try {
      emailjs.init(EMAILJS_PUBLIC_KEY);
      isInitialized = true;
      console.log('✅ EmailJS initialized successfully');
    } catch (error) {
      console.error('❌ EmailJS initialization failed:', error);
    }
  }
};

/**
 * Send notification email to student about low attendance
 * @param {Object} params - Email parameters
 * @param {string} params.studentName - Student's full name
 * @param {string} params.studentId - Student's 8-digit ID
 * @param {string} params.instructorName - Instructor's name
 * @param {string} params.instructorEmail - Instructor's email
 * @param {string} params.courseName - Course name
 * @param {number} params.attendancePercentage - Current attendance percentage
 * @param {number} params.sessionsAttended - Number of sessions attended
 * @param {number} params.totalSessions - Total number of sessions
 * @returns {Promise} - EmailJS response
 */
export const sendAttendanceNotification = async ({
  studentName,
  studentId,
  instructorName,
  instructorEmail,
  courseName,
  attendancePercentage,
  sessionsAttended,
  totalSessions
}) => {
  try {
    // Initialize EmailJS if not already done
    initializeEmailJS();

    // Student email format: s{8-digit-ID}@stu.najah.edu
    const studentEmail = `s${studentId}@stu.najah.edu`;

    console.log('📧 Preparing to send email...');
    console.log('To:', studentEmail);
    console.log('From:', instructorEmail);
    console.log('Student:', studentName);
    console.log('Attendance:', `${attendancePercentage}% (${sessionsAttended}/${totalSessions})`);

    const templateParams = {
      to_name: studentName,
      to_email: studentEmail,
      from_name: instructorName,
      from_email: instructorEmail,
      reply_to: instructorEmail,
      course_name: courseName || 'your course',
      attendance_percentage: attendancePercentage,
      sessions_attended: sessionsAttended,
      total_sessions: totalSessions,
      message: `Dear ${studentName},\n\nWe have noticed that your attendance in ${courseName || 'the course'} is currently at ${attendancePercentage}% (${sessionsAttended} out of ${totalSessions} sessions).\n\nRegular attendance is crucial for your academic success. We kindly request you to improve your attendance commitment and participate more actively in class sessions.\n\nIf you are facing any challenges that prevent you from attending, please feel free to reach out to discuss possible solutions.\n\nBest regards,\n${instructorName}`
    };

    console.log('📤 Sending email via EmailJS...');
    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );

    console.log('✅ Email sent successfully!', response);
    return {
      success: true,
      response,
      studentEmail
    };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    console.error('Error details:', {
      message: error.message,
      text: error.text,
      status: error.status
    });
    return {
      success: false,
      error: error.text || error.message || 'Failed to send email'
    };
  }
};

/**
 * Validate EmailJS configuration
 * @returns {boolean} - True if configured, false otherwise
 */
export const isEmailServiceConfigured = () => {
  return (
    EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID' &&
    EMAILJS_TEMPLATE_ID !== 'YOUR_TEMPLATE_ID' &&
    EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY'
  );
};
