<p align="center">
  <img src="https://files.catbox.moe/2tj87o.gif" alt="SAJU-HRRR-BOT" width="100%">
</p>

<h1 align="center">💀 SAJU-HRRR-BOT</h1>

<p align="center">হরর থিমের একটি মেসেঞ্জার গ্রুপ চ্যাট বট।</p>

---

<p align="center">
  <img src="https://files.catbox.moe/jup1pw.png" alt="Saju" width="220">
</p>

---

## 👤 ওনার তথ্য

| বিষয় | মান |
|---|---|
| নাম | M̳D̳_̳S̳A̳J̳U̳_̳I̳S̳L̳A̳M̳ |
| বটের নাম | SAJU-HRRR-BOT |
| ফেসবুক | [facebook.com/saju.prince.35380399](https://www.facebook.com/saju.prince.35380399) |
| প্রিফিক্স | `+` (বদলাতে চাইলে `config.json`-এর `prefix`) |

### 📞 যোগাযোগ

<p align="center">
  <a href="https://wa.me/qr/VTLBHG2IKAZFG1">
    <img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp">
  </a>
  <a href="https://t.me/Saju_404">
    <img src="https://img.shields.io/badge/Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram">
  </a>
  <a href="https://www.facebook.com/saju.prince.35380399">
    <img src="https://img.shields.io/badge/Facebook-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="Facebook">
  </a>
  <a href="https://m.me/saju.prince.35380399">
    <img src="https://img.shields.io/badge/Messenger-0084FF?style=for-the-badge&logo=messenger&logoColor=white" alt="Messenger">
  </a>
  <img src="https://img.shields.io/badge/IMO-imoid__sqj8aBi4n5-0091FF?style=for-the-badge" alt="IMO">
</p>

| অ্যাপ | তথ্য |
|---|---|
| 💬 WhatsApp | [চ্যাট করুন](https://wa.me/qr/VTLBHG2IKAZFG1) |
| ✈️ Telegram | [@Saju_404](https://t.me/Saju_404) |
| 📘 Facebook | [saju.prince.35380399](https://www.facebook.com/saju.prince.35380399) |
| 📨 Messenger | [মেসেজ করুন](https://m.me/saju.prince.35380399) |
| 📞 IMO | `imoid_sqj8aBi4n5` |

> IMO-র কোনো সাধারণ প্রোফাইল লিংক নেই, তাই ওটা ক্লিক না হয়ে শুধু আইডি দেখাবে।

---

## ⚠️ সতর্কতা

> ⚠️ **সতর্কতা:** এই বট ফেসবুকের আনঅফিশিয়াল পদ্ধতিতে (কুকি/appstate দিয়ে লগইন) চলে। এটা Meta-র নিয়মের বাইরে, তাই অ্যাকাউন্ট সাসপেন্ড বা ব্যান হওয়ার ঝুঁকি **সবসময় থাকে**। কেউ ১০০% নিরাপত্তার নিশ্চয়তা দিতে পারে না। **কখনো নিজের মেইন আইডি দিয়ে চালাবেন না।**

---

## ✨ ফিচার

- 🩸 হরর থিমের মেসেজ ও help মেনু
- 🔒 ডিফল্টে **সব কমান্ড শুধু অ্যাডমিনের**
- 🌐 শুধু `bby` কমান্ড সবাই ব্যবহার করতে পারে
- 🗑️ বটের মেসেজে কেউ রিয়্যাক্ট দিলে সেই মেসেজ ডিলিট (unsend) হয়
- 🛡️ অ্যান্টি-স্প্যাম: রিপ্লাই delay, cooldown, মিনিটে কমান্ড লিমিট
- 🚫 `eval` ও `shell` কমান্ড বন্ধ (পাবলিক বটের জন্য নিরাপদ)

---

## 📁 ফোল্ডার স্ট্রাকচার

```
saju-hrrr-bot/
├── config.json      ← বটের সব সেটিং (তৈরি আছে)
├── .env.example     ← গোপন তথ্যের নমুনা (তৈরি আছে)
├── .gitignore       ← গোপন ফাইল আটকানোর তালিকা (তৈরি আছে)
├── README.md        ← এই ফাইল
├── account.json     ← ফেসবুক কুকি (আপনি বানাবেন, কাউকে দেবেন না)
├── .env             ← আপনার নিজের গোপন মান (আপনি বানাবেন)
├── index.js         ← মূল ফাইল: লগইন, কমান্ড লোডার, পারমিশন, সেফটি (তৈরি আছে)
├── package.json     ← প্যাকেজের তালিকা (তৈরি আছে)
├── commands/
│   └── bby.js       ← পাবলিক কমান্ড (পরের ধাপে বানানো হবে)
├── data/            ← ডেটাবেস (নিজে তৈরি হবে)
└── logs/            ← লগ (নিজে তৈরি হবে)
```

---

## 🧰 যা যা লাগবে

1. **Node.js 18 বা তার উপরে**
2. বটের জন্য **আলাদা একটা ফেসবুক অ্যাকাউন্ট** (2FA চালু)
3. কম্পিউটার/VPS/হোস্টিং, যেখানে বট সবসময় চালু থাকবে
4. ব্রাউজারে **Cookie-Editor** এক্সটেনশন (কুকি নেওয়ার জন্য)

---

## 🚀 সেটআপ (ধাপে ধাপে)

**১. ফোল্ডারে ঢুকুন ও প্যাকেজ ইনস্টল করুন**
```bash
cd saju-hrrr-bot
npm install
```

**২. `.env` বানান**
```bash
cp .env.example .env
```
তারপর `.env` খুলে নিজের মান বসান:
```
FB_APPSTATE_PATH=./account.json
BOT_ADMIN_UID=আপনার_ফেসবুক_UID
```

**৩. `config.json` এডিট করুন** (নিচে বিস্তারিত আছে)

**৪. কুকি বসান** (নিচে "কুকি কীভাবে নেবেন" দেখুন)

**৫. বট চালু করুন**
```bash
node index.js
```

---

## ⚙️ config.json: কী কী এডিট করবেন

### ✅ অবশ্যই বদলাতে হবে

| ফিল্ড | কী বসাবেন |
|---|---|
| `adminBot` | আপনার ফেসবুক UID। যেমন `["1000xxxxxxxxxx"]`। একাধিক অ্যাডমিন হলে কমা দিয়ে |
| `ownerLink` | আপনার ফেসবুক প্রোফাইল লিংক |

### 🔧 ইচ্ছে হলে বদলাতে পারেন

| ফিল্ড | কাজ |
|---|---|
| `botName` | বটের নাম |
| `prefix` | কমান্ডের আগে কোন চিহ্ন দেবেন (ডিফল্ট `+`) |
| `ownerName` | ওনারের নাম |
| `timezone` | টাইমজোন (ডিফল্ট `Asia/Dhaka`) |
| `theme.*` | ইমোজি, ডিভাইডার, help-এর টাইটেল |
| `messages.*` | ওয়েলকাম, গুডবাই, এরর মেসেজের লেখা। `{userName}`, `{prefix}`, `{seconds}` বদলাবে না |
| `permissions.publicCommands` | যেসব কমান্ড সবাই ব্যবহার করতে পারবে। নতুন কমান্ড খুলতে নাম যোগ করুন |
| `reactUnsend.enabled` | `false` করলে রিয়্যাক্ট দিলে মেসেজ ডিলিট বন্ধ |
| `behavior.adminOnly` | `true` করলে বট শুধু অ্যাডমিনের কথা শুনবে |
| `behavior.bannedUserIDs` / `bannedThreadIDs` | ব্যান করা ইউজার/গ্রুপের UID |
| `behavior.whiteListMode` | `true` করলে শুধু `whiteListThreadIDs`-এর গ্রুপে চলবে |

### 🛑 অ্যাকাউন্ট বাঁচাতে এগুলো কমাবেন না

| ফিল্ড | কেন |
|---|---|
| `safety.replyDelayMs` | রিপ্লাইয়ের মাঝের বিরতি। কমালে স্প্যাম ধরা পড়বে |
| `safety.globalCommandsPerMinute` | মিনিটে মোট কমান্ড লিমিট |
| `safety.perUserCooldownSeconds` | একজনের কমান্ডের মাঝের বিরতি |
| `safety.disableEvalCommand` / `disableShellCommand` | `true`-ই রাখুন, নইলে সার্ভার হ্যাক হতে পারে |
| `dashboard.enabled` | পাবলিক বটে `false` রাখুন |
| `behavior.listenEvents` | `true` রাখুন, নইলে রিয়্যাক্ট দেখতে পাবে না |

### ❌ গোপন কিছু এখানে লিখবেন না
পাসওয়ার্ড, কুকি, টোকেন কিছুই `config.json`-এ না। এগুলো শুধু `account.json` আর `.env`-এ।

---

## 🍪 কুকি (account.json) কীভাবে নেবেন

1. বটের আলাদা ফেসবুক অ্যাকাউন্ট দিয়ে **কম্পিউটারের ব্রাউজারে** লগইন করুন।
2. facebook.com খোলা অবস্থায় **Cookie-Editor** খুলে **Export → JSON** চাপুন।
3. প্রজেক্ট ফোল্ডারে `account.json` নামে ফাইল বানিয়ে সেটা পেস্ট করে সেভ করুন।
4. ফাইলটা `[ {...}, {...} ]` অ্যারে ফরম্যাটে থাকতে হবে।

⚠️ কুকি = পাসওয়ার্ড। এটা কোনো চ্যাটে, গ্রুপে বা GitHub-এ দেবেন না। কুকি এক্সপায়ার হলে নতুন করে এক্সপোর্ট করে এই ফাইল বদলাতে হবে।

---

## 🕹️ কমান্ড ও পারমিশন

| কমান্ড | কে ব্যবহার করতে পারবে |
|---|---|
| `bby` | **সবাই** |
| বাকি সব | **শুধু অ্যাডমিন** |

বাকিরা চালালে `messages.noPermission`-এর লেখা দেখাবে।

**রিয়্যাক্ট দিয়ে ডিলিট:** বটের পাঠানো যেকোনো মেসেজে রিয়্যাক্ট দিলে বট ওটা unsend করে দেবে। অন্য কারও মেসেজে কিছু হবে না।

---

## 🌐 পাবলিক করার আগে চেকলিস্ট

- [ ] `account.json` ও `.env` GitHub-এ যাচ্ছে না (`git status` দিয়ে দেখুন)
- [ ] `config.json`-এ কোনো পাসওয়ার্ড/কুকি নেই
- [ ] বটের জন্য আলাদা অ্যাকাউন্ট ব্যবহার করছেন, মেইন আইডি নয়
- [ ] `eval`/`shell` কমান্ড বন্ধ আছে
- [ ] ড্যাশবোর্ড বন্ধ (বা পাসওয়ার্ড দেওয়া)
- [ ] `adminBot`-এ শুধু বিশ্বস্ত UID আছে
- [ ] সব সেফটি লিমিট আগের মতোই আছে

---

## 🔍 সমস্যা হলে

| সমস্যা | সমাধান |
|---|---|
| লগইন হচ্ছে না | কুকি এক্সপায়ার। নতুন করে এক্সপোর্ট করে `account.json` বদলান |
| Checkpoint / সিকিউরিটি চেক | ব্রাউজারে ওই অ্যাকাউন্টে ঢুকে ভেরিফাই করুন, তারপর নতুন কুকি নিন। বারবার লগইনের চেষ্টা করবেন না |
| বট রিপ্লাই দিচ্ছে না | প্রিফিক্স ঠিক আছে কিনা, `behavior.adminOnly` বা `whiteListMode` চালু কিনা দেখুন |
| কমান্ডে "শক্তি নেই" বলছে | আপনার UID `adminBot`-এ ঠিকভাবে বসেছে কিনা দেখুন |
| রিয়্যাক্টে মেসেজ ডিলিট হচ্ছে না | `reactUnsend.enabled` ও `behavior.listenEvents` দুটোই `true` কিনা দেখুন |
| `config.json` এরর | JSON-এ কমা বা কোটেশন ভুল হতে পারে। jsonlint.com-এ চেক করুন |

---

## 📌 মনে রাখবেন

- বট সবসময় চালু রাখলে VPS বা `pm2` ব্যবহার করুন। কুকি নষ্ট হলে বট নিজে থেমে যায়, আর pm2 ঘনঘন রিস্টার্ট করলে বারবার লগইনে অ্যাকাউন্ট ঝুঁকিতে পড়ে। তাই এভাবে চালান:
  ```bash
  pm2 start index.js --name saju-hrrr-bot --restart-delay 60000 --max-restarts 5
  ```
- ফেসবুক লাইব্রেরি (`@dongdev/fca-unofficial`) ঘনঘন বদলায়। `npm install` ব্যর্থ হলে বা লগইন না হলে `package.json`-এ অন্য ফর্ক (যেমন `ws3-fca`) চেষ্টা করুন। `index.js` একাধিক লাইব্রেরি নিজে খুঁজে নেয়।
- `config.json`-এর `dashboard` ও `database` সেকশন এখনো কোডে ব্যবহার হচ্ছে না, ভবিষ্যতের জন্য রাখা।
- অ্যাকাউন্টে একসাথে অনেক গ্রুপ বা অনেক বেশি মেসেজ পাঠাবেন না।
- নতুন অ্যাকাউন্টে প্রথম কিছুদিন বট কম ব্যবহার করুন।
- ফেসবুক নিয়ম বদলালে লাইব্রেরি আপডেট করতে হতে পারে।

*Made by Saju 💀*
