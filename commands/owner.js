'use strict';

/**
 * 💀 owner: ওনারের হরর প্রোফাইল কার্ড
 *
 * - GIF আর ছবি প্রথমবার ডাউনলোড হয়ে cache/ ফোল্ডারে জমে থাকে
 * - ডাউনলোড ব্যর্থ হলে শুধু লেখা যায়
 * - কোনো বাইরের প্যাকেজ লাগে না (Node 18+ এর fetch ব্যবহার)
 *
 * ⚠️ ডিফল্টে এটা অ্যাডমিন-অনলি। সবাইকে দেখাতে চাইলে config.json-এর
 *    permissions.publicCommands-এ "owner" যোগ করুন।
 */

const fs = require('fs');
const path = require('path');

// ── বদলাতে চাইলে শুধু এই দুটো লিংক ──
const GIF_URL = 'https://files.catbox.moe/2tj87o.gif';
const PHOTO_URL = 'https://files.catbox.moe/2tj87o.gif';

const CACHE_DIR = path.join(__dirname, '..', 'cache');
const MAX_BYTES = 20 * 1024 * 1024; // ২০ MB এর বেশি হলে নেবে না

const OWNER_TEXT = `☠️━━━〔 𝐎𝐖𝐍𝐄𝐑 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 〕━━━☠️

  🩸 𓆩 💀 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌 💀 𓆪 🩸
     𝐓𝐇𝐄 𝐃𝐀𝐑𝐊𝐍𝐄𝐒𝐒 𝐁𝐄𝐇𝐈𝐍𝐃

🕯️━━━━━━━━━━━━━━━━━━🕯️

👁️━━〔 𝐏𝐄𝐑𝐒𝐎𝐍𝐀𝐋 〕━━👁️

  🩸 𝐍𝐀𝐌𝐄        : SAJU ISLAM
  🩸 𝐔𝐒𝐄𝐑𝐍𝐀𝐌𝐄    : saju_islam
  🩸 𝐂𝐎𝐔𝐍𝐓𝐑𝐘     : BANGLADESH 🇧🇩
  🩸 𝐋𝐀𝐍𝐆𝐔𝐀𝐆𝐄    : BANGLA / ENGLISH
  🩸 𝐏𝐄𝐑𝐒𝐎𝐍𝐀𝐋𝐈𝐓𝐘 : CALM & DEADLY 🖤
  🩸 𝐌𝐈𝐍𝐃𝐒𝐄𝐓     : DREAM BIG ⚡

🦇━━〔 𝐃𝐄𝐕𝐄𝐋𝐎𝐏𝐄𝐑 〕━━🦇

  🕷️ 𝐃𝐄𝐕𝐄𝐋𝐎𝐏𝐄𝐑 𝐁𝐘 : 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌 💻
  🕷️ 𝐒𝐊𝐈𝐋𝐋       : JAVASCRIPT
  🕷️ 𝐑𝐔𝐍𝐓𝐈𝐌𝐄     : NODE.JS
  🕷️ 𝐏𝐑𝐎𝐉𝐄𝐂𝐓     : SAJU-HRRR-BOT
  🕷️ 𝐇𝐎𝐒𝐓𝐈𝐍𝐆     : RENDER 🚀

⚰️━━〔 𝐂𝐎𝐍𝐓𝐀𝐂𝐓 〕━━⚰️

  📘 𝐅𝐀𝐂𝐄𝐁𝐎𝐎𝐊
  https://www.facebook.com/share/1JzvB27bM6/

  📱 𝐖𝐇𝐀𝐓𝐒𝐀𝐏𝐏
  https://wa.me/qr/VTLBHG2IKAZFG1

  ✈️ 𝐓𝐄𝐋𝐄𝐆𝐑𝐀𝐌
  https://t.me/Saju_404

  🔢 𝐈𝐌𝐎 𝐈𝐃
  imoid_sqj8aBi4n5

  📧 𝐄𝐌𝐀𝐈𝐋
  1saju123islam@gmail.com

🕯️━━〔 𝐌𝐘 𝐌𝐈𝐍𝐃𝐒𝐄𝐓 〕━━🕯️

  ❝ কথা কম, কাজ বেশি 🖇️
    অন্ধকারই আমার ঘর, ভয় আমার সঙ্গী 💀 ❞

     𓆩 𝐏𝐎𝐖𝐄𝐑𝐄𝐃 𝐁𝐘 𓆪
       𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌

   ☠️ 𝐒𝐓𝐀𝐘 𝐀𝐋𝐈𝐕𝐄... 𝐈𝐅 𝐘𝐎𝐔 𝐂𝐀𝐍 ☠️`;

/**
 * লিংক থেকে ফাইল নামিয়ে cache/-এ রাখে। আগে নামানো থাকলে সেটাই ব্যবহার করে।
 * কোনো সমস্যা হলে null ফেরত দেয় (তখন শুধু লেখা যাবে)।
 */
async function getCached(url, fileName) {
  const file = path.join(CACHE_DIR, fileName);
  try {
    if (fs.existsSync(file) && fs.statSync(file).size > 0) return file;

    fs.mkdirSync(CACHE_DIR, { recursive: true });
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;

    const buf = Buffer.from(await res.arrayBuffer());
    if (!buf.length || buf.length > MAX_BYTES) return null;

    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, file); // আধা-নামানো ফাইল যেন cache-এ না থাকে
    return file;
  } catch (_) {
    return null;
  }
}

module.exports = {
  config: {
    name: 'owner',
    aliases: ['admin', 'creator', 'dev'],
    version: '8.0.0',
    author: 'saju_islam',
    cooldown: 5,
    description: 'ওনারের হরর প্রোফাইল কার্ড দেখায়',
    category: 'Information',
    usage: '{prefix}owner',
  },

  run: async ({ reply }) => {
    const files = (
      await Promise.all([
        getCached(GIF_URL, 'owner_horror.gif'),
        getCached(PHOTO_URL, 'owner_photo.png'),
      ])
    ).filter(Boolean);

    if (!files.length) return reply(OWNER_TEXT);

    return reply({
      body: OWNER_TEXT,
      attachment: files.map((f) => fs.createReadStream(f)),
    });
  },
};
