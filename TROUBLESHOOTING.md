# دليل استكشاف الأخطاء - Email Notification
# Troubleshooting Guide - Email Notification

## 🔍 كيفية فحص المشاكل / How to Check for Issues

### الخطوة 1: افتح Console في المتصفح
1. اضغط `F12` أو `Ctrl+Shift+I`
2. اذهب إلى تبويب **Console**
3. انقر على زر "Notify"
4. شاهد الرسائل التي تظهر

---

## ❌ المشاكل الشائعة والحلول / Common Issues & Solutions

### 1️⃣ رسالة: "Email service not configured"

**المشكلة:** لم يتم تحديث البيانات في `emailService.js`

**الحل:**
```javascript
// افتح الملف: src/utils/emailService.js
// Open file: src/utils/emailService.js

const EMAILJS_SERVICE_ID = 'service_abc123';     // ❌ ليس 'YOUR_SERVICE_ID'
const EMAILJS_TEMPLATE_ID = 'template_xyz789';   // ❌ ليس 'YOUR_TEMPLATE_ID'
const EMAILJS_PUBLIC_KEY = 'abcd1234EFGH5678';   // ❌ ليس 'YOUR_PUBLIC_KEY'
```

**التحقق:**
- اذهب إلى [emailjs.com/admin](https://dashboard.emailjs.com/admin)
- انسخ القيم الصحيحة
- استبدل القيم في الملف

---

### 2️⃣ رسالة: "Invalid student ID format"

**المشكلة:** رقم البطاقة ليس 8 أرقام

**الحل:**
- تأكد أن رقم البطاقة الذي أدخلته للطالب هو **8 أرقام بالضبط**
- مثال صحيح: `12220444`
- مثال خاطئ: `1234` أو `123456789`

**الفحص:**
```javascript
// في Console المتصفح
console.log('Student Card:', student.cardNumber);
// يجب أن يكون 8 أرقام
```

---

### 3️⃣ خطأ في Console: "403 Forbidden"

**المشكلة:** EmailJS Service غير مفعّل أو الـ Public Key خاطئ

**الحل:**
1. اذهب إلى EmailJS Dashboard
2. تأكد أن الـ Service **مفعّل (Active)**
3. تحقق من الـ Public Key في: Account → General → Public Key
4. انسخه بالضبط وضعه في `emailService.js`

---

### 4️⃣ خطأ: "Template does not exist"

**المشكلة:** Template ID خاطئ أو Template محذوف

**الحل:**
1. اذهب إلى [Email Templates](https://dashboard.emailjs.com/admin/templates)
2. تأكد أن Template موجود
3. انسخ الـ Template ID الصحيح
4. حدث في `emailService.js`

**نموذج Template الصحيح:**

**Subject:**
```
Attendance Reminder - {{course_name}}
```

**Content:**
```
Dear {{to_name}},

{{message}}

If you need assistance, please contact me.

Best regards,
{{from_name}}
{{from_email}}
```

**Template Variables يجب أن تحتوي:**
- `to_name`
- `to_email`
- `from_name`
- `from_email`
- `course_name`
- `message`
- `attendance_percentage`
- `sessions_attended`
- `total_sessions`

---

### 5️⃣ البريد يُرسل لكن لا يصل للطالب

**الأسباب المحتملة:**

**أ) البريد في Spam/Junk:**
- افحص مجلد Spam/Junk
- أضف البريد المرسل إلى Contacts

**ب) بريد الطالب خاطئ:**
```javascript
// البريد المُرسل إليه:
// {studentCardNumber}@stu.najah.edu

// مثال:
// 12220444@stu.najah.edu
```

**التحقق:**
- تأكد أن `@stu.najah.edu` هو النطاق الصحيح
- تأكد أن رقم البطاقة صحيح

**ج) حد الإرسال وصل للحد الأقصى:**
- الحساب المجاني: 200 بريد/شهر
- افحص في Dashboard → Usage

---

### 6️⃣ رسالة: "Network Error"

**المشكلة:** مشكلة في الاتصال بالإنترنت أو EmailJS

**الحل:**
1. تأكد من اتصالك بالإنترنت
2. تحقق من [EmailJS Status](https://status.emailjs.com/)
3. حاول مرة أخرى بعد دقيقة

---

## 🧪 طريقة الاختبار / Testing Method

### اختبار بسيط:
```javascript
// 1. افتح Console في المتصفح
// 2. الصق هذا الكود:

const testEmail = {
  studentName: "Test Student",
  studentId: "12345678",
  instructorName: "Dr. Test",
  instructorEmail: "test@najah.edu",
  courseName: "Test Course",
  attendancePercentage: "50",
  sessionsAttended: 5,
  totalSessions: 10
};

// 3. استدعِ الدالة
await window.sendAttendanceNotification(testEmail);
```

---

## 📋 Checklist - تأكد من كل هذه النقاط

- [ ] ✅ حساب EmailJS موجود ومفعّل
- [ ] ✅ Email Service موجود ومتصل بـ Gmail
- [ ] ✅ Email Template موجود وصحيح
- [ ] ✅ Service ID محدث في `emailService.js`
- [ ] ✅ Template ID محدث في `emailService.js`
- [ ] ✅ Public Key محدث في `emailService.js`
- [ ] ✅ رقم بطاقة الطالب 8 أرقام بالضبط
- [ ] ✅ المدرس مسجل دخول (logged in)
- [ ] ✅ لم يتم تجاوز حد 200 بريد/شهر

---

## 🔧 طريقة فحص التكوين / Check Configuration

افتح Console واكتب:

```javascript
// تحقق من التكوين
console.log('EmailJS Config:', {
  serviceId: 'CHECK_IN_emailService.js',
  templateId: 'CHECK_IN_emailService.js',
  publicKey: 'CHECK_IN_emailService.js'
});

// تحقق من بيانات المدرس
console.log('Instructor:', {
  email: auth.currentUser?.email,
  name: auth.currentUser?.displayName
});
```

---

## 📧 رسائل Console المتوقعة

عند النجاح، يجب أن ترى:
```
✅ EmailJS initialized successfully
📧 Preparing to send email...
To: 12220444@stu.najah.edu
From: instructor@najah.edu
Student: Ahmed Mohammed
Attendance: 45% (5/11)
📤 Sending email via EmailJS...
✅ Email sent successfully!
```

---

## 🆘 إذا لم ينجح أي شيء

### جرب هذا:

1. **احذف cache المتصفح:**
   - `Ctrl+Shift+Delete`
   - احذف Cached images and files
   - أعد تحميل الصفحة

2. **أعد بناء المشروع:**
   ```bash
   npm run build
   npm start
   ```

3. **تحقق من Console errors:**
   - افتح F12
   - ابحث عن أي أخطاء حمراء
   - اكتبها هنا للمساعدة

4. **جرب إرسال بريد من EmailJS Dashboard:**
   - اذهب إلى Dashboard
   - Templates → اختر Template
   - اضغط "Test it"
   - إذا نجح من Dashboard لكن فشل من التطبيق، المشكلة في الكود

---

## 📞 معلومات إضافية للمساعدة

عند طلب المساعدة، أرسل:
1. لقطة شاشة من Console (F12)
2. رقم بطاقة الطالب (عدد الأرقام)
3. هل Template موجود في EmailJS؟
4. هل Service مفعّل؟
5. رسالة الخطأ بالضبط

---

## ✅ نصائح للنجاح

- ✅ استخدم **Gmail** كـ Email Service (الأسهل)
- ✅ تأكد من Template Variables صحيحة
- ✅ اختبر من EmailJS Dashboard أولاً
- ✅ تحقق من Console دائماً
- ✅ ارقام البطاقات يجب أن تكون 8 أرقام بالضبط

---

**Need more help? Check the Console logs first! 🔍**
