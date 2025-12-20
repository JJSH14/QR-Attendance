# Email Notification Feature - Quick Reference

## ✨ Feature Overview
Automatically send email notifications to students with low attendance (below 60%).

## 🎯 Key Features
- 📧 One-click email notifications
- 🔄 Loading state with spinner
- ✅ Success/error feedback
- 🚫 Duplicate prevention
- 📱 Mobile-responsive design
- 🎨 Modern UI with visual feedback

## 📋 Usage Steps

### 1. View At-Risk Students
Navigate to any course's attendance page. Students with attendance below 60% will appear in the "Students Needing Attention" section.

### 2. Send Notification
Click the **"📧 Notify"** button next to any student's name.

### 3. Button States
- **📧 Notify** - Ready to send
- **Sending...** - Email being sent (with spinner)
- **✓ Notified** - Email sent successfully (disabled)

### 4. Email Content
The email automatically includes:
- Student's name
- Course name
- Current attendance percentage
- Sessions attended / Total sessions
- Polite request to improve attendance
- Instructor's contact information

## 🔧 Required Setup (One-Time)

### Before First Use:
1. Create EmailJS account at [emailjs.com](https://www.emailjs.com/)
2. Configure email service (Gmail recommended)
3. Create email template (see EMAIL_NOTIFICATION_SETUP.md)
4. Update credentials in `src/utils/emailService.js`:
   ```javascript
   const EMAILJS_SERVICE_ID = 'your_service_id';
   const EMAILJS_TEMPLATE_ID = 'your_template_id';
   const EMAILJS_PUBLIC_KEY = 'your_public_key';
   ```

### Detailed Setup Instructions:
See [EMAIL_NOTIFICATION_SETUP.md](EMAIL_NOTIFICATION_SETUP.md) for complete configuration guide.

## 📧 Email Format

**To:** `{studentCardNumber}@stu.najah.edu`
- Example: `12220444@stu.najah.edu`

**From:** Instructor's email (from login session)

**Subject:** Attendance Reminder - {Course Name}

**Sample Email:**
```
Dear Ahmed Mohammed,

We have noticed that your attendance in Computer Science 101 is currently 
at 45% (5 out of 11 sessions).

Regular attendance is crucial for your academic success. We kindly request 
you to improve your attendance commitment and participate more actively in 
class sessions.

If you are facing any challenges that prevent you from attending, please 
feel free to reach out to discuss possible solutions.

Best regards,
Dr. John Doe
john.doe@najah.edu
```

## ⚠️ Important Notes

1. **Student ID Format:** Card number must be exactly 8 digits
2. **Email Limits:** Free EmailJS tier = 200 emails/month
3. **Duplicate Prevention:** Can't notify same student twice per session
4. **Configuration Required:** Won't work until EmailJS is set up

## 🎨 Visual Design

### Desktop View
```
┌─────────────────────────────────────────────────────────┐
│ ⚠️ Students Needing Attention                          │
│ Students with attendance below 60% threshold            │
├─────────────────────────────────────────────────────────┤
│ Ahmed Mohammed    2/5 sessions (40%)   [📧 Notify]    │
│ Sara Ali          3/5 sessions (60%)   [📧 Notify]    │
└─────────────────────────────────────────────────────────┘
```

### After Notification
```
│ Ahmed Mohammed    2/5 sessions (40%)   [✓ Notified]   │
```

### Mobile View
```
┌──────────────────────────────┐
│ Ahmed Mohammed               │
│ 2/5 sessions (40%)           │
│ [     📧 Notify Button      ]│
└──────────────────────────────┘
```

## 🚨 Error Messages

| Message | Cause | Solution |
|---------|-------|----------|
| "Email service not configured" | EmailJS not set up | Update credentials in emailService.js |
| "Invalid student ID format" | Card number ≠ 8 digits | Verify student data |
| "Already notified" | Duplicate attempt | Student already received email |
| "Failed to send notification" | EmailJS error | Check service status |

## 📊 Testing

### Test the Feature:
1. Add test students with low attendance
2. Click Notify button
3. Check loading state appears
4. Verify success message
5. Confirm button changes to "✓ Notified"
6. Try clicking again (should show "Already notified")

### Verify Email Delivery:
1. Check student's inbox at `{studentID}@stu.najah.edu`
2. Check spam/junk folder if not in inbox
3. Verify email content is correct
4. Confirm instructor info is accurate

## 💡 Tips

- ✅ Test with your own email first (use your ID as card number)
- ✅ Notify students early in the semester for best results
- ✅ Monitor EmailJS dashboard for delivery statistics
- ✅ Upgrade EmailJS plan if you need more than 200 emails/month
- ✅ Consider batch notifications for large classes

## 🔐 Security

- Emails sent via EmailJS secure API
- No passwords stored in code
- Student emails generated from card numbers
- Rate limiting prevents spam

## 📱 Browser Compatibility

Works on all modern browsers:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

## 🆘 Support

For issues:
1. Check EMAIL_NOTIFICATION_SETUP.md for configuration
2. Verify EmailJS dashboard for service status
3. Check browser console for errors
4. Confirm student card numbers are 8 digits

---

**Need detailed setup instructions?** → See [EMAIL_NOTIFICATION_SETUP.md](EMAIL_NOTIFICATION_SETUP.md)
