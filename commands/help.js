'use strict';

/**
 * 📜 help: হরর কমান্ড মেনু
 *
 *  +help             → মেনু (পেজ ১)
 *  +help 2           → পেজ ২
 *  +help page 2      → পেজ ২
 *  +help <কমান্ড>     → কমান্ডের বিস্তারিত
 *
 * - যে কমান্ড ব্যবহারকারী চালাতে পারবে না, সেটা মেনুতে দেখায় না
 * - মেসেজ maxMessageLength-এর মধ্যে রাখতে নিজে পেজ ভাগ করে
 * - ভিডিও একবার নামলে cache/-এ জমা থাকে, নামাতে না পারলে শুধু লেখা যায়
 *
 * ⚠️ ডিফল্টে এটা অ্যাডমিন-অনলি। সবাই দেখুক চাইলে config.json-এর
 *    permissions.publicCommands-এ "help" যোগ করুন।
 */

const fs = require('fs');
const path = require('path');

// ── ভিডিও (বদলাতে বা বন্ধ করতে চাইলে এখানে) ──
const SEND_VIDEO = true;
const VIDEOS = [
  'https://i.imgur.com/ecXDl4n.mp4',
  'https://i.imgur.com/3RN6ojn.mp4',
  'https://i.imgur.com/rkcppUj.mp4',
];

const CACHE_DIR = path.join(__dirname, '..', 'cache');
const MAX_BYTES = 25 * 1024 * 1024;

const CATEGORY_ICONS = {
  admin: '⚙️',
  'ai core': '🧠',
  'ai image': '🪄',
  anime: '👹',
  chat: '💬',
  config: '🔧',
  economy: '💰',
  fun: '🩸',
  game: '🎮',
  group: '🛡️',
  image: '🖼️',
  info: '🧿',
  information: '👑',
  media: '🎬',
  other: '🌀',
  owner: '🏆',
  system: '🕸️',
};

const COMMAND_ICONS = {
  bby: '👻',
  owner: '🕴️',
  help: '📜',
  admin: '🛡️',
  kick: '🔨',
  prefix: '⚡',
  download: '📥',
  weather: '🌩️',
};

const normalize = (x) =>
  String(x || '')
    .trim()
    .toLowerCase()
    .replace(/\.js$/i, '');

/* ───────────── ভিডিও ───────────── */

function videoFile(i) {
  return path.join(CACHE_DIR, `help_video_${i}.mp4`);
}

async function downloadVideo(i) {
  const file = videoFile(i);
  const res = await fetch(VIDEOS[i], {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(40000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const declared = Number(res.headers.get('content-length')) || 0;
  if (declared > MAX_BYTES) throw new Error('ভিডিও অনেক বড়');

  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length || buf.length > MAX_BYTES) throw new Error('ভিডিওর সাইজ ঠিক নেই');

  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, file); // আধা-নামানো ফাইল cache-এ থাকবে না
  return file;
}

/** আগে নামানো ভিডিও থাকলে সেটাই (random), নইলে একটা নামানোর চেষ্টা। ব্যর্থ হলে null। */
async function pickVideo() {
  if (!SEND_VIDEO || !VIDEOS.length) return null;
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    const cached = VIDEOS.map((_, i) => i).filter(
      (i) => fs.existsSync(videoFile(i)) && fs.statSync(videoFile(i)).size > 0
    );
    if (cached.length) return videoFile(cached[Math.floor(Math.random() * cached.length)]);
    return await downloadVideo(Math.floor(Math.random() * VIDEOS.length));
  } catch (_) {
    return null;
  }
}

/* ───────────── লেখা তৈরি ───────────── */

function buildHeader({ total, categories, prefix, page, pages }) {
  return (
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓\n' +
    '┃ ☠️ 𓆩 💀 𝐒𝐀𝐉𝐔-𝐇𝐑𝐑𝐑-𝐁𝐎𝐓 💀 𓆪 ☠️\n' +
    '┃ 🕯️ 𝐓𝐇𝐄 𝐂𝐇𝐀𝐌𝐁𝐄𝐑 𝐎𝐅 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒\n' +
    '┣┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┫\n' +
    `┃ 🩸 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒    ⟢ ${total}\n` +
    `┃ 👁️ 𝐂𝐀𝐓𝐄𝐆𝐎𝐑𝐈𝐄𝐒   ⟢ ${categories}\n` +
    `┃ ⚡ 𝐏𝐑𝐄𝐅𝐈𝐗       ⟢ ${prefix}\n` +
    `┃ 📜 𝐏𝐀𝐆𝐄         ⟢ ${String(page).padStart(2, '0')} ⫻ ${String(pages).padStart(2, '0')}\n` +
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  );
}

function buildFooter(prefix, example) {
  return (
    '\n\n┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓\n' +
    `┃ 🩸 ${prefix}help ⤷ মেনু\n` +
    `┃ 👁️ ${prefix}help ${example} ⤷ বিস্তারিত\n` +
    `┃ 📜 ${prefix}help 2 ⤷ পরের পেজ\n` +
    '┃ ☠️ 𝐒𝐓𝐀𝐘 𝐀𝐋𝐈𝐕𝐄... 𝐈𝐅 𝐘𝐎𝐔 𝐂𝐀𝐍\n' +
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  );
}

function categoryHeader(cat, count) {
  const icon = CATEGORY_ICONS[cat.toLowerCase()] || '🕷️';
  return `\n\n╭─⫷ ${icon} ${cat.toUpperCase()} ⌗ ${String(count).padStart(2, '0')} ⫸\n`;
}

/** মেসেজ যেন সীমা না ছাড়ায়, সেজন্য ক্যাটাগরি ধরে ধরে পেজ ভাগ করে */
function paginate(categories, budget) {
  const pages = [];
  let body = '';

  for (const cat of Object.keys(categories).sort()) {
    const names = categories[cat].slice().sort();
    let needHeader = true;

    for (let i = 0; i < names.length; i += 2) {
      const a = names[i];
      const b = names[i + 1];
      const icon = (n) => COMMAND_ICONS[n.toLowerCase()] || '🕷️';
      const row = `┊ ${icon(a)} ${a}${b ? ` ⟡ ${icon(b)} ${b}` : ''}\n`;

      let piece = (needHeader ? categoryHeader(cat, names.length) : '') + row;
      if (body && body.length + piece.length > budget) {
        pages.push(body);
        body = '';
        piece = categoryHeader(cat, names.length) + row;
      }
      body += piece;
      needHeader = false;
    }
  }
  if (body) pages.push(body);
  return pages;
}

function buildDetails(cfg, prefix) {
  const aliases = Array.isArray(cfg.aliases) && cfg.aliases.length ? cfg.aliases.join(', ') : 'নেই';
  const usage = String(cfg.usage || '{prefix}{name}')
    .replace(/\{prefix\}|\{pn\}/g, prefix)
    .replace(/\{name\}/g, cfg.name);

  return (
    '┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓\n' +
    '┃ ☠️ 𓆩 💀 𝐂𝐎𝐌𝐌𝐀𝐍𝐃 𝐈𝐍𝐓𝐄𝐋 💀 𓆪 ☠️\n' +
    '┣┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┫\n' +
    `┃ 🏷️ নাম: ${cfg.name}\n` +
    `┃ 📦 ভার্সন: ${cfg.version || 'N/A'}\n` +
    `┃ 👑 লেখক: ${cfg.author || 'অজানা'}\n` +
    `┃ 🗂️ ক্যাটাগরি: ${cfg.category || 'Other'}\n` +
    `┃ 🔗 অন্য নাম: ${aliases}\n` +
    `┃ ⏳ cooldown: ${Number(cfg.cooldown) || 0} সেকেন্ড\n` +
    '┣┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅┫\n' +
    `┃ 📝 ${cfg.description || 'বর্ণনা নেই'}\n` +
    `┃ 📜 ব্যবহার: ${usage}\n` +
    '┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛'
  );
}

/* ───────────── কমান্ড ───────────── */

module.exports = {
  config: {
    name: 'help',
    aliases: ['menu', 'cmds'],
    version: '6.0.0',
    author: 'saju_islam',
    cooldown: 3,
    category: 'info',
    description: 'হরর কমান্ড মেনু',
    usage: '{prefix}help | {prefix}help <কমান্ড> | {prefix}help page <নম্বর>',
  },

  run: async ({ reply, args, commands, prefix, canUse, config }) => {
    const maxLen = Number(config.safety && config.safety.maxMessageLength) || 2000;

    // যে কমান্ড এই ব্যবহারকারী চালাতে পারবে শুধু সেগুলো
    const visible = [...commands.values()].filter(
      (m) => m && m.config && m.config.name && canUse(m.config.name)
    );
    if (!visible.length) return reply('⚠️ কোনো কমান্ড পাওয়া যায়নি।');

    const first = String(args[0] || '').toLowerCase();

    // ── একটা কমান্ডের বিস্তারিত ──
    if (first && first !== 'page' && !/^\d+$/.test(first)) {
      const target = normalize(first);
      const found = visible.find(
        (m) =>
          normalize(m.config.name) === target ||
          (m.config.aliases || []).some((a) => normalize(a) === target)
      );
      if (!found) {
        return reply(
          '╭━━〔 ⚠️ কমান্ড পাওয়া যায়নি 〕\n' +
            `┊ 👁️ খোঁজা হয়েছে: ${args[0]}\n` +
            `┊ 📜 মেনু দেখতে: ${prefix}help\n` +
            '╰━━━━━━━━━━━━━━━━━━━━'
        );
      }
      return reply(buildDetails(found.config, prefix));
    }

    // ── মেনু ──
    const categories = Object.create(null);
    for (const { config: c } of visible) {
      const cat = String(c.category || 'Other');
      (categories[cat] = categories[cat] || []).push(c.name);
    }

    const example = visible[0].config.name;
    const footer = buildFooter(prefix, example);
    const headerSize = buildHeader({
      total: visible.length,
      categories: Object.keys(categories).length,
      prefix,
      page: 1,
      pages: 1,
    }).length;
    const budget = Math.max(300, maxLen - headerSize - footer.length - 20);

    const pages = paginate(categories, budget);
    let page = 1;
    if (first === 'page') page = parseInt(args[1], 10) || 1;
    else if (/^\d+$/.test(first)) page = parseInt(first, 10) || 1;
    page = Math.max(1, Math.min(page, pages.length));

    const text =
      buildHeader({
        total: visible.length,
        categories: Object.keys(categories).length,
        prefix,
        page,
        pages: pages.length,
      }) +
      pages[page - 1] +
      footer;

    const video = await pickVideo();
    if (!video) return reply(text);

    return reply({ body: text, attachment: fs.createReadStream(video) });
  },
};
