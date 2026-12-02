cd /mnt/user-data/outputs/saju-hrrr-bot

cat > DOCS.md << 'EOF'
# 📚 SAJU-HRRR-BOT ডকুমেন্টেশন

> Developer & Owner: **saju_islam**

## ১. ফোল্ডার কাঠামো

| পথ | কাজ |
|---|---|
| `index.js` | শুরুর ফাইল (`bot/login/login.js` চালু করে) |
| `bot/context.js` | config, অ্যাডমিন, কমান্ড তালিকা: সবার ভাগাভাগি করা অবস্থা |
| `bot/login/` | কুকি পড়া, যাচাই, লগইন, কমান্ড লোড, এরর সামলানো, humanizer |
| `bot/handler/` | মেসেজ (`handlerAction`), রিয়্যাক্ট ও গ্রুপ ইভেন্ট (`handlerEvents`), ব্যান/ডেটা (`handlerCheckData`) |
| `bot/keepAlive.js` | `/health` সার্ভার (Render-এর জন্য) |
| `bot/autoUptime.js` | নিজেকে নির্দিষ্ট সময় পরপর ডাকা (ঘুমিয়ে না পড়তে) |
| `bot/custom.js` | নিজের কাস্টম কোডের জায়গা |
| `commands/` | সব কমান্ড (`bby`, `help`, `owner`) |
| `func/` | পারমিশন, rate limit, মেসেজ পাঠানোর queue |
| `database/` | ছোট JSON ডেটাবেস (`data/` ফোল্ডারে) |
| `languages/` | বার্তার লেখা (`bn.json`, `en.json`) |
| `logger/` | লগ (কুকি/টোকেন নিজে ঢেকে দেয়) |
| `dashboard/` | শুধু-পড়ার স্ট্যাটাস পেজ (ডিফল্টে বন্ধ) |
| `scripts/` | যাচাই, ব্যাকআপ, গোপন-ফাইল পাহারা, টেস্ট |
| `.githooks/` | commit-এর আগে কুকি আটকানোর hook |

## ২. চালানোর কমান্ড

| কমান্ড | কাজ |
|---|---|
| `npm start` | বট চালু |
| `npm test` | নকল API দিয়ে বটের যুক্তি পরীক্ষা (কুকি/নেট লাগে না) |
| `npm run check` | config ঠিক ও নিরাপদ কিনা যাচাই |
| `npm run check:secrets` | repo-তে কুকি/গোপন ফাইল আছে কিনা |
| `npm run setup:hooks` | git hook চালু (প্রতি commit-এ গোপন তথ্য পরীক্ষা) |
| `npm run backup` | config ও data-র ব্যাকআপ (কুকি নেয় না) |
| `npm run restore` | সর্বশেষ ব্যাকআপ ফেরত (`node restoreBackup.js --list` তালিকা) |
| `npm run update:check` | নতুন ভার্সন আছে কিনা দেখা (নিজে কিছু নামায় না) |
| `npm run token` | ড্যাশবোর্ডের জন্য শক্ত টোকেন বানানো |

## ৩. config.json

| সেকশন | মানে |
|---|---|
| `prefix`, `adminBot`, `ownerLink` | প্রিফিক্স, অ্যাডমিনের UID, ওনারের লিংক |
| `language` | `bn` বা `en` (`languages/` ফোল্ডার থেকে) |
| `messages` | ভাষা ফাইলের কোনো লেখা আলাদা করে বদলাতে চাইলে (ডিফল্টে ফাঁকা `{}`) |
| `permissions` | `publicCommands` সবার জন্য, বাকি সব অ্যাডমিনের |
| `reactUnsend` | বটের মেসেজে রিয়্যাক্ট দিলে ডিলিট |
| `behavior` | adminOnly, ব্যান, হোয়াইটলিস্ট, ওয়েলকাম/গুডবাই |
| `safety` | delay, cooldown, মিনিটে লিমিট, eval/shell বন্ধ, humanTyping |
| `hosting` | keepAlive পোর্ট, autoUptime |
| `dashboard` | ড্যাশবোর্ড (ডিফল্টে বন্ধ) |
| `update` | `repo` ("ইউজারনেম/রিপো") দিলে `update.js` নতুন ভার্সন খোঁজে |

`configCommands.json`: `disabled` তালিকায় নাম দিলে কমান্ড লোডই হয় না; `cooldown` দিয়ে কমান্ডভিত্তিক cooldown বদলানো যায়।

## ৪. নতুন কমান্ড লেখা

`commands/` ফোল্ডারে একটা `.js` ফাইল বানান:

```js
module.exports = {
  config: {
    name: 'ping',          // কমান্ডের নাম (অবশ্যই লাগবে)
    aliases: ['pong'],     // অন্য নাম
    version: '1.0.0',
    author: 'saju_islam',
    cooldown: 3,           // সেকেন্ড
    category: 'fun',       // help মেনুতে এই ক্যাটাগরিতে দেখাবে
    noPrefix: false,       // true হলে প্রিফিক্স ছাড়াই চলে
    description: 'পিং-পং',
    usage: '{prefix}ping',
  },

  run: async ({ reply, args, event, send, getUserName, isAdmin, prefix, config, lang }) => {
    return reply('🏓 pong!');
  },
};
```

`run`-এ যা পাবেন: `api`, `event`, `args`, `reply(text)`, `send(threadID, text)`, `getUserName(id)`, `isAdmin`, `canUse(name)`, `commands`, `prefix`, `config`, `theme`, `lang`, `fmt`।

- মেসেজ **সবসময় `reply`/`send` দিয়ে** পাঠান (এতে delay, রিয়্যাক্টে ডিলিট ও লিমিট ঠিকমতো কাজ করে)। সরাসরি `api.sendMessage` ডাকবেন না।
- নতুন কমান্ড ডিফল্টে **শুধু অ্যাডমিনের**। সবার জন্য খুলতে `permissions.publicCommands`-এ নাম দিন।
- `eval`, `shell`, `exec`, `bash` নামের কমান্ড লোডই হয় না।
- ছবি/ভিডিও পাঠালে `attachment: fs.createReadStream(...)` ব্যবহার করুন (`commands/owner.js` দেখুন)।

## ৫. ডেটাবেস

```js
const { createStore } = require('../database');
const store = createStore('notes');   // data/notes.json
store.set('key', { a: 1 });
store.get('key');
store.update('key', (old) => ({ ...old, a: 2 }));
```

কী-তে শুধু অক্ষর, সংখ্যা ও `. _ : -` চলে। বিপজ্জনক কী (`__proto__` ইত্যাদি) নেয় না।

## ৬. কুকি দেওয়ার তিন উপায়

১. **ফাইল:** `account.json` (নমুনা `account.example.json`)
২. **`FB_APPSTATE_B64`:** `account.json`-কে base64 করে environment variable-এ (Render/Docker-এ সবচেয়ে নিরাপদ, repo-তে কুকি লাগে না)
৩. **`FB_APPSTATE_JSON`:** সরাসরি JSON

Cookie-Editor-এর `name` ফিল্ড বট নিজে `key`-তে রূপান্তর করে নেয়। কুকিতে `c_user` ও `xs` থাকতে হবে, আর মেয়াদ শেষ হলে বট চালুই হয় না।

## ৭. Render-এ চালানো

1. repo GitHub-এ তুলুন (কুকি ছাড়া, `.gitignore` তা আটকায়)
2. Render → **New Web Service** → repo বাছুন
3. Build command: `npm install`, Start command: `node index.js`
4. **Environment** ট্যাবে দিন: `FB_APPSTATE_B64`, `BOT_ADMIN_UID`
5. ঘুমিয়ে পড়া এড়াতে `config.json`-এ `hosting.autoUptime.enabled: true` করুন (`RENDER_EXTERNAL_URL` Render নিজেই দেয়)

> কুকি নষ্ট হলে বট **নিজে থেমে যায়** (বারবার লগইনে অ্যাকাউন্ট ঝুঁকিতে পড়ে)। Render-এ তখন সার্ভিস "failed" দেখাবে। নতুন কুকি দিয়ে `FB_APPSTATE_B64` বদলে আবার deploy করুন।

## ৮. Docker

```bash
docker build -t saju-hrrr-bot .
docker run -d --name bot -p 3000:3000 \
  -e FB_APPSTATE_B64="$(base64 -w0 account.json)" \
  -e BOT_ADMIN_UID=আপনার_UID \
  saju-hrrr-bot
```

ইমেজে কুকি ঢোকে না (`.dockerignore`), আর বট root নয়, সীমিত ইউজারে চলে।

## ৯. ড্যাশবোর্ড (ঐচ্ছিক)

1. `npm run token` → যে টোকেন দেবে তা `.env`-এ `DASHBOARD_TOKEN=...` বসান
2. `config.json`-এ `dashboard.enabled: true`
3. ব্রাউজারে `http://127.0.0.1:3001` খুলে টোকেন দিন

শুধু সংখ্যা ও অবস্থা দেখায়, কোনো আইডি/কুকি/কনফিগ নয়, আর বটকে নির্দেশ দেওয়ার উপায় নেই। ডিফল্টে শুধু নিজের ডিভাইস থেকে খোলে। বাইরে খুলতে চাইলে `host` বদলান, তখন টোকেন ২৪+ অক্ষর ও HTTPS প্রক্সি লাগবে।

## ১০. নিরাপত্তা চেকলিস্ট

- [ ] বটের জন্য **আলাদা** ফেসবুক অ্যাকাউন্ট (মেইন আইডি নয়), 2FA চালু
- [ ] `npm run setup:hooks` চালানো হয়েছে
- [ ] `npm run check` ও `npm run check:secrets` ঠিক আছে
- [ ] `adminBot`-এ শুধু বিশ্বস্ত UID
- [ ] `publicCommands` যতটা সম্ভব কম
- [ ] `safety` লিমিট কমানো হয়নি
- [ ] কুকি কোথাও পেস্ট/শেয়ার করা হয়নি
- [ ] আপডেটের আগে `npm run backup`

> ⚠ আনঅফিশিয়াল পদ্ধতিতে চলায় ফেসবুক অ্যাকাউন্ট সাসপেন্ড হওয়ার ঝুঁকি **কখনো শূন্য হয় না**। এই সেটিংগুলো ঝুঁকি কমায়, শূন্য করে না।
EOF

cat > DOWNLOAD_SECURITY_NOTE.md << 'EOF'
# 🔐 ডাউনলোড করা বট চালানোর আগে: নিরাপত্তা নোট

ইন্টারনেট থেকে নামানো বট (GitHub, গ্রুপ, জিপ ফাইল) আপনার **ফেসবুক কুকি** পায়, মানে আপনার অ্যাকাউন্টের পুরো নিয়ন্ত্রণ। তাই চালানোর আগে এগুলো দেখুন।

## ১. কোথা থেকে নামালেন?
- যার কোডের ইতিহাস (commits) আছে, অনেকে ব্যবহার করে, এমন repo-কে বেশি বিশ্বাস করা যায়।
- "ফ্রি প্রিমিয়াম বট", অচেনা জিপ বা ড্রাইভ লিংক থেকে নামালে **একদম চালাবেন না**।

## ২. চালানোর আগে খুঁজে দেখুন
- `package.json`-এ `preinstall`, `postinstall`, `install` স্ক্রিপ্ট আছে কিনা (এগুলো `npm install`-এর সময়ই কোড চালায়)।
- কোডে `eval(`, `new Function(`, `child_process`, `exec(` আছে কিনা।
- অচেনা সার্ভারে কুকি/appstate পাঠানোর কোড আছে কিনা (`fetch`/`axios`/`request` যেখানে `appState`, `cookie`, `account` ব্যবহার হয়)।
- কোড অস্পষ্ট করা (obfuscated) কিনা। দুর্বোধ্য `_0x1a2b` ধরনের লেখা থাকলে **বাদ দিন**।
- নিজে আপডেট নামিয়ে চালায় এমন কোড (auto-updater) আছে কিনা। রিপো হ্যাক হলে সেই কোড সরাসরি আপনার বটে ঢুকে যায়।

## ৩. চালানোর সময়
- **আলাদা ফেসবুক অ্যাকাউন্ট** ব্যবহার করুন, মেইন আইডি নয়।
- কুকি repo-তে রাখবেন না। `.env` বা Render-এর environment variable ব্যবহার করুন।
- সন্দেহ হলে ফেসবুকে লগআউট করে সব সেশন বন্ধ করুন (এতে পুরোনো কুকি অকেজো হয়) এবং পাসওয়ার্ড বদলান।

## ৪. এই বটের ক্ষেত্রে
- কোনো অটো-আপডেটার নেই। `update.js` শুধু জানায়, নিজে কিছু নামায় না।
- `eval` ও `shell` কমান্ড লোডই হয় না।
- কুকি লগে, ব্যাকআপে বা ড্যাশবোর্ডে যায় না।
- `.githooks/pre-commit` কুকি/গোপন ফাইল GitHub-এ যাওয়া আটকায়।

কুকি ভুল করে GitHub-এ চলে গেলে: **এখনই ফেসবুক থেকে লগআউট করুন** (সব ডিভাইস থেকে), তারপর নতুন কুকি নিন। শুধু ফাইল মুছে দিলে হবে না, কারণ ইতিহাসে থেকে যায়।
EOF
echo done
