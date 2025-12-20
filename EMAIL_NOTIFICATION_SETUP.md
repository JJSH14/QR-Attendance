# Email Notification Setup Instructions

## Overview
This feature allows instructors to send email notifications to students with low attendance (below 60%).

## Setup Steps

### 1. Create EmailJS Account
1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

### 2. Configure Email Service
1. In your EmailJS dashboard, click **Add New Service**
2. Choose your email provider (Gmail recommended)
3. Connect your email account
4. Note down your **Service ID** (e.g., `service_xyz123`)

### 3. Create Email Template
1. In EmailJS dashboard, go to **Email Templates**
2. Click **Create New Template**
3. Use this template configuration:

**Template Name:** Student Attendance Notification

**Subject:** Attendance Reminder - {{course_name}}

**Template Content:**
```
Dear {{to_name}},

{{message}}

If you have any questions or need assistance, please don't hesitate to reach out.

Best regards,
{{from_name}}
{{from_email}}
```

4. Click **Save** and note down your **Template ID** (e.g., `template_abc456`)

### 4. Get Public Key
1. In EmailJS dashboard, go to **Account** → **General**
2. Copy your **Public Key** (e.g., `abcDEF123xyz`)

### 5. Update Configuration
Open `src/utils/emailService.js` and replace the placeholder values:

```javascript
const EMAILJS_SERVICE_ID = 'your_service_id_here';     // From Step 2
const EMAILJS_TEMPLATE_ID = 'your_template_id_here';   // From Step 3
const EMAILJS_PUBLIC_KEY = 'your_public_key_here';     // From Step 4
```

### 6. Configure Instructor Information
The system uses the instructor's information from localStorage. Make sure to set these when the instructor logs in:

```javascript
localStorage.setItem('doctorName', 'Dr. John Doe');
localStorage.setItem('doctorEmail', 'john.doe@najah.edu');
localStorage.setItem('courseName', 'Computer Science 101');
```

## How It Works

1. The system identifies students with attendance below 60%
2. A "📧 Notify" button appears next to each at-risk student
3. When clicked, an email is sent to: `{studentCardNumber}@stu.najah.edu`
4. The button changes to "✓ Notified" and becomes disabled to prevent spam
5. Success/error notifications are shown using toast messages

## Student Email Format
- Student emails follow the format: `{8-digit-ID}@stu.najah.edu`
- Example: `12220444@stu.najah.edu`
- The student's card number must be exactly 8 digits

## Features
- ✅ Loading state with spinner animation
- ✅ Success/error notifications
- ✅ Duplicate prevention (can't notify same student twice)
- ✅ Responsive design for mobile devices
- ✅ Polite, professional email template
- ✅ Automatic email generation with attendance details

## Troubleshooting

### "Email service not configured" error
- Make sure you've updated the credentials in `emailService.js`
- Check that Service ID, Template ID, and Public Key are correct

### Emails not sending
- Verify your EmailJS service is active
- Check your email provider allows SMTP connections
- Make sure you haven't exceeded EmailJS free tier limits (200 emails/month)

### "Invalid student ID format" error
- Student card numbers must be exactly 8 digits
- Verify the student data in your database

## EmailJS Free Tier Limits
- 200 emails per month
- Up to 2 email services
- Basic email templates

For higher limits, consider upgrading to EmailJS paid plan.

## Security Note
- EmailJS handles email sending securely through their API
- No email passwords are stored in your code
- All credentials are in the frontend (client-side)
- For production, consider moving email logic to a backend server

## Support
For EmailJS-specific issues, visit [EmailJS Documentation](https://www.emailjs.com/docs/)
