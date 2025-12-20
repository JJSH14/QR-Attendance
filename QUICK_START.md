# 🚀 Quick Start - Email Notifications

## ⚡ Get Started in 5 Minutes

### Step 1: Sign Up for EmailJS (2 minutes)
1. Go to **https://www.emailjs.com/**
2. Click **"Sign Up"**
3. Use your Gmail account (recommended)
4. Verify your email

### Step 2: Create Email Service (1 minute)
1. In EmailJS Dashboard → **"Add New Service"**
2. Select **"Gmail"**
3. Click **"Connect Account"**
4. Copy your **Service ID** (looks like: `service_abc123`)

### Step 3: Create Email Template (1 minute)
1. Go to **"Email Templates"** → **"Create New Template"**
2. **Template Name:** `Student Attendance Alert`
3. **Content:**
```
To: {{to_email}}
From: {{from_email}}
Subject: Attendance Reminder - {{course_name}}

{{message}}
```
4. Save and copy **Template ID** (looks like: `template_xyz789`)

### Step 4: Get Public Key (30 seconds)
1. Go to **"Account"** → **"General"**
2. Copy **Public Key** (looks like: `aBcDeFgHiJkLmN`)

### Step 5: Update Code (30 seconds)
Open `src/utils/emailService.js` and replace:

```javascript
const EMAILJS_SERVICE_ID = 'service_abc123';      // Your Service ID
const EMAILJS_TEMPLATE_ID = 'template_xyz789';    // Your Template ID
const EMAILJS_PUBLIC_KEY = 'aBcDeFgHiJkLmN';     // Your Public Key
```

### Step 6: Done! 🎉
Now when you view any course attendance page, you'll see the **"📧 Notify"** button next to students with low attendance.

---

## 🎯 Using the Feature

### Send a Notification:
1. Open any course attendance page
2. Scroll to **"Students Needing Attention"**
3. Click **"📧 Notify"** next to student name
4. Wait for success message
5. Student receives email at `{theirID}@stu.najah.edu`

### That's it! ✅

---

## ⚠️ Important Notes

### Student Email Format:
Emails are automatically sent to: `{cardNumber}@stu.najah.edu`

Example:
- Student card: `12220444`
- Email sent to: `12220444@stu.najah.edu`

### Free Tier Limits:
- 200 emails per month
- Perfect for small to medium classes
- Upgrade available if needed

---

## 🐛 Troubleshooting

### "Email service not configured"
→ Update the 3 IDs in `emailService.js`

### "Invalid student ID format"
→ Card numbers must be exactly 8 digits

### Email not received?
→ Check spam folder
→ Verify student ID is correct
→ Check EmailJS dashboard for delivery status

---

## 📚 Need More Help?

- **Complete Setup:** See `EMAIL_NOTIFICATION_SETUP.md`
- **User Guide:** See `EMAIL_FEATURE_GUIDE.md`
- **Technical Details:** See `FEATURE_SUMMARY.md`
- **Visual Examples:** See `BEFORE_AFTER_COMPARISON.md`

---

## 💡 Pro Tips

✅ Test with your own email first (use your ID as card number)
✅ Bookmark EmailJS dashboard for monitoring
✅ Check delivery statistics regularly
✅ Notify students early in semester

---

**Ready to use!** Build completed successfully. Just configure EmailJS and you're good to go! 🚀
