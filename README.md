# 💬 SUOMSIANG CHAT APP

> **Chrome Extension — แอปแชทครบฟีเจอร์ สร้างด้วย Firebase**

![Version](https://img.shields.io/badge/version-1.0.1-blue)
![Manifest](https://img.shields.io/badge/manifest-v3-green)
![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%7C%20Auth%20%7C%20Storage-orange)

---

## ✨ ฟีเจอร์

| ฟีเจอร์ | รายละเอียด |
|---------|-----------|
| 💬 แชท 1:1 | คุยส่วนตัวแบบ real-time |
| 👥 กลุ่มแชท | สร้างกลุ่ม เพิ่มสมาชิกได้ |
| 📢 Channel | เจ้าของโพสต์ฝ่ายเดียว |
| 😄 สติกเกอร์ | 5 pack กว่า 100 ตัว |
| 🖼️ รูปภาพ / 🎥 วิดีโอ / 📎 ไฟล์ | ส่งสื่อทุกประเภท |
| 🎤 Voice Note | บันทึกเสียงส่งในแชท |
| 👑 สิทธิ์แอดมิน | ปิดแชท บล็อค Mute สมาชิก |
| 🔔 Notification | Desktop notification |
| 📧 Firebase Auth | สมัครและเข้าสู่ระบบด้วยอีเมล |

---

## 🚀 วิธีติดตั้ง

### 1. ตั้งค่า Firebase
1. ไปที่ [Firebase Console](https://console.firebase.google.com) → สร้าง Project ใหม่
2. เปิดใช้ **Authentication → Email/Password**
3. เปิดใช้ **Firestore Database**
4. เปิดใช้ **Storage**
5. Project Settings → Your apps → เพิ่ม Web App → คัดลอก config

### 2. ใส่ค่า Firebase Config
```bash
cp src/auth/firebase-config.example.js src/auth/firebase-config.js
```
แล้วเปิดไฟล์ `src/auth/firebase-config.js` แทนค่าจริงจาก Firebase Console

### 3. โหลดเป็น Chrome Extension
1. เปิด Chrome → `chrome://extensions/`
2. เปิด **Developer mode** (มุมบนขวา)
3. คลิก **Load unpacked**
4. เลือกโฟลเดอร์ `SUOMSIANG-CHAT-APP`
5. ✅ Extension พร้อมใช้งาน!

### 4. เริ่มใช้งาน
- คลิกไอคอน 💬 ในแถบ Chrome
- กด **เปิดแอปแชท**
- สมัครสมาชิก หรือเข้าสู่ระบบ

---

## 📁 โครงสร้างไฟล์

```
SUOMSIANG-CHAT-APP/
├── manifest.json                   ← Chrome Extension config (MV3)
├── popup/
│   ├── popup.html                  ← หน้าต่างเล็กเมื่อคลิก icon
│   └── popup.js
├── pages/
│   ├── auth.html                   ← หน้า Login / Register
│   ├── app.html                    ← หน้าแอปหลัก
│   ├── inbox.html                  ← กล่องข้อความ
│   ├── feed.html                   ← ฟีด
│   ├── friends.html                ← รายชื่อเพื่อน
│   ├── admin.html                  ← แผงแอดมิน
│   ├── music.html                  ← เพลง
│   ├── app-extras.js
│   ├── badge-fix.js
│   └── music-player.js
├── background/
│   └── service-worker.js           ← Background tasks + Notifications
├── src/
│   ├── auth/
│   │   ├── firebase-config.js      ← ⚠️ ใส่ค่า Firebase ที่นี่ (อย่า push ขึ้น GitHub!)
│   │   ├── firebase-config.example.js ← ตัวอย่าง config
│   │   ├── firebase-sdk.js
│   │   ├── auth.js
│   │   └── friends.js
│   ├── chat/
│   │   ├── app.js
│   │   ├── inbox.js
│   │   ├── feed.js
│   │   ├── admin.js
│   │   └── admin-ui.js
│   └── lib/
│       └── firebase-bundle.js
└── assets/
    └── icons/
        ├── icon16.png
        ├── icon48.png
        └── icon128.png
```

---

## 🔐 Firebase Firestore Structure

```
users/{userId}
  - displayName, email, avatar, status, createdAt

chats/{chatId}
  - type: "direct" | "group" | "channel"
  - name, members[], admins[], ownerId
  - createdAt, lastMessage, isClosed

messages/{chatId}/msgs/{msgId}
  - from, text, type, time, fileUrl, fileName
  - reactions, readBy[]

friends/{userId}/list/{friendId}
  - status: "active" | "blocked"
  - addedAt
```

---

## ⚠️ ข้อควรระวัง

- **อย่า push** ไฟล์ `firebase-config.js` ที่มีค่า API จริงขึ้น GitHub
- ใช้ `firebase-config.example.js` เป็นตัวอย่างแทน
- ตั้งค่า Firestore Security Rules ให้รัดกุมก่อน Deploy จริง

---

## 📱 แชร์ให้คนอื่นใช้

1. แชร์ repo นี้ให้เพื่อน clone
2. เพื่อนทำขั้นตอน Load unpacked เหมือนกัน
3. ใช้ Firebase project เดียวกัน → คุยกันได้ real-time!

หรืออัปโหลดไปที่ [Chrome Web Store](https://chrome.google.com/webstore/devconsole) (ค่าธรรมเนียม $5 ครั้งเดียว)

---

**SUOMSIANG CHAT APP v1.0.1** — Made with ❤️
