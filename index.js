"use strict";
/**
 * SAJU HORROR BOT v2 — সব কোড এই এক ফাইলে (index.js)
 * সাথে লাগবে শুধু: package.json, config.json
 * বট ভেতরে কোড 2 দিয়ে বেরোলে নিজে আবার চালু হবে; কোড 1 মানে গুরুতর সমস্যা (আর চালু হবে না)।
 */
const __path = require("path");
const __ROOT = __dirname;

if (!process.env.SAJU_CHILD) {
  const { spawn } = require("child_process");
  const starts = [];
  const run = () => {
    const now = Date.now();
    while (starts.length && now - starts[0] > 60000) starts.shift();
    if (starts.length >= 5) { console.error("[BOT] এক মিনিটে ৫ বার রিস্টার্ট — থামানো হলো। লগ দেখো।"); process.exit(1); }
    starts.push(now);
    const child = spawn(process.execPath, [__filename], { cwd: __ROOT, stdio: "inherit", env: { ...process.env, SAJU_CHILD: "1" } });
    child.on("error", e => { console.error("[BOT] চালু করা যায়নি:", e.message); process.exit(1); });
    child.on("close", (code, signal) => {
      if (code === 2) { console.log("[BOT] রিস্টার্ট হচ্ছে..."); setTimeout(run, 3000); }
      else process.exit(code || (signal ? 1 : 0));
    });
    for (const s of ["SIGINT", "SIGTERM"]) process.once(s, () => child.kill(s));
  };
  run();
} else {
const __defs = {};
const __cache = {};
function __load(id) {
  if (__cache[id]) return __cache[id].exports;
  const module = { exports: {} };
  __cache[id] = module;
  const dir = __path.join(__ROOT, __path.posix.dirname(id));
  const req = spec => {
    if (!spec.startsWith(".")) return require(spec);
    const rid = __path.posix.normalize(__path.posix.join(__path.posix.dirname(id), spec));
    if (__defs[rid]) return __load(rid);
    if (__defs[rid + ".js"]) return __load(rid + ".js");
    return require(__path.join(__ROOT, rid));
  };
  __defs[id](module, module.exports, req, dir);
  return module.exports;
}
__defs["utils/log.js"] = function (module, exports, require, __dirname) {
"use strict";
// লগে কুকি/টোকেন নিজে থেকেই ঢেকে যায়
const REDACT = /\b(c_user|xs|fr|datr|sb|i_user|access_token|refresh_token)(=|":\s*")[^;\s"']+/gi;
const C = { reset: "\x1b[0m", red: "\x1b[31m", yellow: "\x1b[33m", green: "\x1b[32m", gray: "\x1b[90m" };

function clean(x) {
  const s = x instanceof Error ? (x.stack || x.message) : (typeof x === "string" ? x : JSON.stringify(x));
  return String(s).replace(REDACT, "$1$2[HIDDEN]");
}
function out(color, level, tag, msg) {
  const t = new Date().toISOString().replace("T", " ").slice(0, 19);
  console.log(`${C.gray}${t}${C.reset} ${color}${level}${C.reset} [${tag}] ${clean(msg)}`);
}
module.exports = {
  clean,
  info: (tag, m) => out(C.green, "INFO ", tag, m),
  warn: (tag, m) => out(C.yellow, "WARN ", tag, m),
  error: (tag, m) => out(C.red, "ERROR", tag, m)
};

};
__defs["utils/env.js"] = function (module, exports, require, __dirname) {
"use strict";
// ছোট .env পাঠক (আলাদা প্যাকেজ লাগে না)
const fs = require("fs");
const path = require("path");

function loadEnv(file = path.join(__dirname, "..", ".env")) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2];
    if (/^(['"]).*\1$/.test(v)) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}
module.exports = { loadEnv };

};
__defs["utils/limiter.js"] = function (module, exports, require, __dirname) {
"use strict";
class SlidingWindow {
  constructor(limit, windowMs = 60000) { this.limit = limit; this.windowMs = windowMs; this.map = new Map(); }
  hit(key, now = Date.now()) {
    const arr = (this.map.get(key) || []).filter(t => now - t < this.windowMs);
    if (arr.length >= this.limit) { this.map.set(key, arr); return false; }
    arr.push(now);
    this.map.set(key, arr);
    return true;
  }
}
class Cooldown {
  constructor() { this.map = new Map(); }
  // সময় বাকি থাকলে সেকেন্ড ফেরত দেয়, নাহলে 0 এবং নতুন সময় ধরে রাখে
  check(key, seconds, now = Date.now()) {
    const last = this.map.get(key) || 0;
    const left = last + seconds * 1000 - now;
    if (left > 0) return Math.ceil(left / 1000);
    this.map.set(key, now);
    return 0;
  }
}
module.exports = { SlidingWindow, Cooldown };

};
__defs["utils/store.js"] = function (module, exports, require, __dirname) {
"use strict";
// ছোট JSON ডেটাবেস: অ্যাডমিন, গ্রুপ-প্রিফিক্স, ব্যান তালিকা
const fs = require("fs");
const path = require("path");

function createStore(file = path.join(__dirname, "..", "data", "db.json")) {
  const empty = () => ({ admins: [], globalPrefix: null, threads: {}, bannedThreads: [], bannedUsers: [] });
  let data = empty();
  try {
    if (fs.existsSync(file)) data = { ...empty(), ...JSON.parse(fs.readFileSync(file, "utf8")) };
  } catch (e) {
    try { fs.renameSync(file, file + ".broken-" + Date.now()); } catch (_) {}
  }
  function save() {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
  }
  return {
    get data() { return data; },
    save,
    threadPrefix: id => (data.threads[id] || {}).prefix || null,
    setThreadPrefix(id, p) {
      data.threads[id] = data.threads[id] || {};
      if (p) data.threads[id].prefix = p; else delete data.threads[id].prefix;
      save();
    }
  };
}
module.exports = { createStore };

};
__defs["utils/notify.js"] = function (module, exports, require, __dirname) {
"use strict";
// গুরুতর সমস্যায় Telegram/Discord-এ খবর পাঠায় (config-এ enable করলে)
const https = require("https");
const log = require("./log");

function postJson(url, body) {
  return new Promise(resolve => {
    try {
      const data = JSON.stringify(body);
      const req = https.request(url, { method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) }, timeout: 8000 }, res => { res.resume(); res.on("end", () => resolve(res.statusCode)); });
      req.on("error", () => resolve(0)); req.on("timeout", () => { req.destroy(); resolve(0); });
      req.end(data);
    } catch (_) { resolve(0); }
  });
}
async function notify(config, text) {
  const n = config.notiWhenListenMqttError || {};
  const jobs = [];
  const tg = n.telegram || {};
  const token = process.env.TELEGRAM_BOT_TOKEN || tg.botToken, chat = tg.chatId;
  if (tg.enable && token && chat) jobs.push(postJson(`https://api.telegram.org/bot${token}/sendMessage`, { chat_id: chat, text }));
  const dh = n.discordHook || {};
  const hook = process.env.DISCORD_WEBHOOK_URL || dh.webhookUrl;
  if (dh.enable && hook) jobs.push(postJson(hook, { content: text }));
  if (jobs.length) { await Promise.all(jobs); log.info("NOTIFY", "খবর পাঠানো হয়েছে"); }
}
module.exports = { notify };

};
__defs["bot/appstate.js"] = function (module, exports, require, __dirname) {
"use strict";
const fs = require("fs");
const path = require("path");

// কুকি ফাইল পড়ে যাচাই করে। সমস্যা হলে Error ছোঁড়ে (বার্তা বাংলায়)
function readAppState(file) {
  if (!fs.existsSync(file)) throw new Error(`কুকি ফাইল পাওয়া যায়নি: ${file}\n   → ফেসবুকের appstate JSON ওই নামে সেভ করো।`);
  const raw = fs.readFileSync(file, "utf8").trim();
  if (!raw) throw new Error(`কুকি ফাইল ফাঁকা: ${file}`);
  let data;
  try { data = JSON.parse(raw); } catch (_) { throw new Error(`কুকি ফাইল সঠিক JSON নয়: ${file}`); }
  if (!Array.isArray(data) || !data.length) throw new Error("কুকি ফাইলে কুকির তালিকা (array) থাকতে হবে।");
  const keys = data.map(c => c.key || c.name);
  for (const need of ["c_user", "xs"]) if (!keys.includes(need)) throw new Error(`কুকিতে "${need}" নেই — appstate অসম্পূর্ণ বা পুরোনো।`);
  return data;
}

function saveAppState(file, state) {
  if (!Array.isArray(state)) return false;
  const keys = state.map(c => c.key || c.name);
  if (!keys.includes("c_user") || !keys.includes("xs")) return false;
  const tmp = file + ".tmp";
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
  return true;
}
module.exports = { readAppState, saveAppState };

};
__defs["bot/handler.js"] = function (module, exports, require, __dirname) {
"use strict";
const log = require("../utils/log");
const { SlidingWindow, Cooldown } = require("../utils/limiter");

const sleep = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.floor(Math.random() * (Math.max(b, a) - a + 1));

function createHandler({ api, config, commands, store, botID }) {
  const S = config.safety || {};
  const M = config.messages || {};
  const globalLimit = new SlidingWindow(S.globalCommandsPerMinute || 20);
  const threadLimit = new SlidingWindow(S.threadCommandsPerMinute || 10);
  const cooldown = new Cooldown();

  // মেসেজ পাঠানো লাইনে (queue): একটার পর একটা, মানুষের মতো দেরি দিয়ে
  let chain = Promise.resolve();
  function send(text, threadID, replyTo) {
    const max = S.maxMessageLength || 2000;
    let body = String(text);
    if (body.length > max) body = body.slice(0, max - 1) + "…";
    const job = chain.then(async () => {
      await sleep(rand(S.minDelayMs || 0, S.maxDelayMs || 0));
      return new Promise(resolve => {
        try {
          api.sendMessage(body, threadID, (err, info) => {
            if (err) log.warn("SEND", err.error || err.message || err);
            resolve(err ? null : info);
          }, replyTo);
        } catch (e) { log.warn("SEND", e.message); resolve(null); }
      });
    });
    chain = job.catch(() => {});
    return job;
  }

  const isOwner = uid => String(uid) === String(config.ownerUID);
  const getAdmins = () => [...new Set([...(config.admins || []), ...store.data.admins, config.ownerUID].filter(Boolean).map(String))];
  const isAdmin = uid => isOwner(uid) || getAdmins().includes(String(uid));
  const prefixFor = threadID => store.threadPrefix(threadID) || store.data.globalPrefix || config.prefix;

  function effectiveRole(cmd) {
    const P = config.permissions || {};
    if (P.adminOnlyOthers && !(P.publicCommands || []).includes(cmd.name)) return Math.max(cmd.role, 1);
    return cmd.role;
  }

  async function onMessage(event) {
    const uid = String(event.senderID);
    if (uid === String(botID)) return;
    const body = (event.body || "").trim();
    if (!body) return;
    if (store.data.bannedUsers.includes(uid) || store.data.bannedThreads.includes(String(event.threadID))) return;

    const admin = isAdmin(uid);
    const hide = config.hideNotiMessage || {};
    if (!admin) {
      if (config.antiInbox && event.isGroup === false) return;
      const wt = config.whiteListModeThread || {};
      if (wt.enable && !(wt.whiteListThreadIds || []).map(String).includes(String(event.threadID))) return;
      const wu = config.whiteListMode || {};
      if (wu.enable && !(wu.whiteListIds || []).map(String).includes(uid)) return;
    }
    const LE = config.logEvents || {};
    if (LE.message && !LE.disableAll) log.info("MSG", `গ্রুপ/চ্যাট ${event.threadID}, ইউজার ${uid}` + (S.logUserMessages ? `: ${body}` : ""));

    const prefix = prefixFor(event.threadID);
    const reply = text => send(text, event.threadID, event.messageID);

    if (body.toLowerCase() === "prefix") {
      return reply(`🌐 সিস্টেম prefix: ${store.data.globalPrefix || config.prefix}\n🛸 এই গ্রুপের prefix: ${prefix}`);
    }
    if (!body.startsWith(prefix)) return;

    const args = body.slice(prefix.length).trim().split(/\s+/);
    const name = (args.shift() || "").toLowerCase();
    if (!name) return;
    const cmd = commands.map.get(name);
    if (!cmd) { if (!hide.commandNotFound) await reply(M.unknownCommand); return; }

    const AO = config.adminOnly || {};
    if (AO.enable && !admin && !(AO.ignoreCommand || []).includes(cmd.name)) { if (!hide.adminOnly) await reply(M.adminOnlyMode); return; }

    const role = effectiveRole(cmd);
    const have = isOwner(uid) ? 2 : admin ? 1 : 0;
    if (have < role) { if ((config.permissions || {}).noPermissionReply && !hide.needRoleToUseCmd) await reply(role === 2 ? M.ownerOnly : M.noPermission); return; }

    // সীমা: অ্যাডমিন বাদে সবার জন্য
    if (!admin) {
      const left = cooldown.check(`${uid}:${cmd.name}`, Math.max(cmd.cooldown, S.userCooldownSeconds || 0));
      if (left) return reply(`${M.cooldown} (${left}s)`);
    }
    if (!globalLimit.hit("g") || !threadLimit.hit(String(event.threadID))) {
      log.warn("LIMIT", "মিনিটের সীমা পেরিয়েছে, কমান্ড বাদ");
      return;
    }

    try {
      await cmd.run({ api, event, args, reply, config, store, prefix, commands, isOwner: isOwner(uid), isAdmin: admin, getAdmins, botID });
    } catch (e) {
      log.error("COMMAND", `${cmd.name}: ${e.message}`);
      await reply(M.commandError);
    }
  }

  async function onReaction(event) {
    const R = config.reactUnsend || {};
    if (!R.enable) return;
    if (R.onlyAdmin !== false && !isAdmin(event.userID || event.senderID)) return;
    if (!(R.emojis || []).includes(event.reaction)) return;
    try { await new Promise(res => api.unsendMessage(event.messageID, () => res())); } catch (_) {}
  }

  async function onGroupEvent(event) {
    if (event.logMessageType === "log:subscribe" && config.autoWelcome) {
      const added = (event.logMessageData || {}).addedParticipants || [];
      const names = added.filter(p => String(p.userFbId) !== String(botID)).map(p => p.fullName).filter(Boolean);
      if (names.length) await send(M.welcome.replace("%1", names.join(", ")), event.threadID);
    } else if (event.logMessageType === "log:unsubscribe" && config.autoGoodbye) {
      const left = String((event.logMessageData || {}).leftParticipantFbId || "");
      if (left && left !== String(botID) && left === String(event.author)) await send(M.goodbye.replace("%1", ""), event.threadID);
    }
  }

  async function handle(event) {
    if (!event || !event.type) return;
    if (event.type === "message" || event.type === "message_reply") return onMessage(event);
    if (event.type === "message_reaction") return onReaction(event);
    if (event.type === "event") return onGroupEvent(event);
  }
  return { handle, send, isAdmin, isOwner, getAdmins };
}
module.exports = { createHandler };

};
__defs["bot/login.js"] = function (module, exports, require, __dirname) {
"use strict";
const log = require("../utils/log");
const { notify } = require("../utils/notify");
const { readAppState, saveAppState } = require("./appstate");

const FATAL = /checkpoint|login approval|not logged in|session.*(expired|invalid)|appstate|account.*(locked|disabled|suspended)|blocked|spam/i;

// লগইন করে, মেসেজ শোনে, সংযোগ ছিঁড়লে আবার জোড়া লাগায়
function startLogin({ config, appStatePath, createHandler }) {
  const quit = async (code, msg) => {
    log.error("BOT", msg);
    if (code !== 0) { try { await notify(config, `⚠️ ${config.botName}: ${msg}`); } catch (_) {} }
    process.exit(code);
  };

  let appState;
  try { appState = readAppState(appStatePath); }
  catch (e) { return quit(1, e.message); }

  let fca;
  try { fca = require("mr-juwel-fca"); }
  catch (e) { return quit(1, "mr-juwel-fca নেই — আগে `npm install` চালাও।"); }
  const login = fca.login || fca;

  login({ appState }, (err, api) => {
    if (err) {
      const m = String(err.error || err.message || err);
      return quit(FATAL.test(m) ? 1 : 2, `লগইন হয়নি: ${m}`);
    }
    const O = config.optionsFca || {};
    const FB = config.facebookAccount || {};
    const opts = {
      listenEvents: O.listenEvents !== false,
      selfListen: !!O.selfListen,
      selfListenEvent: !!O.selfListenEvent,
      updatePresence: !!O.updatePresence,
      listenTyping: !!O.listenTyping,
      autoMarkDelivery: !!O.autoMarkDelivery,
      autoReconnect: !!O.autoReconnect,
      forceLogin: !!O.forceLogin,
      logLevel: O.logLevel || "error"
    };
    if (FB.userAgent) opts.userAgent = FB.userAgent;
    if (FB.proxy) opts.proxy = FB.proxy;
    api.setOptions(opts);

    const botID = String(api.getCurrentUserID());
    log.info("LOGIN", `লগইন সফল, বট ID: ${botID}`);
    const handler = createHandler(api, botID);

    let stop = null, retries = 0, reconnecting = false;
    const R = config.restartListenMqtt || {};
    const stopListening = () => {
      try { if (typeof stop === "function") stop(); else if (stop && typeof stop.stopListening === "function") stop.stopListening(); } catch (_) {}
      stop = null;
    };
    const listen = () => {
      reconnecting = false;
      stop = api.listenMqtt((e, event) => {
        if (e) return onError(e);
        retries = 0;
        if (event) handler.handle(event).catch(x => log.error("EVENT", x));
      });
    };
    function onError(e) {
      const msg = String(e && (e.error || e.message) || e);
      if (FATAL.test(msg)) return quit(1, `গুরুতর সমস্যা, বট থামছে: ${msg}`);
      if (reconnecting) return;
      reconnecting = true;
      retries++;
      if (retries > 5) return quit(2, "বারবার সংযোগ ছিঁড়ছে, রিস্টার্ট হবে।");
      const wait = Math.min(60000, 3000 * 2 ** retries);
      log.warn("LISTEN", `সংযোগ ছিঁড়েছে (${msg}). ${wait / 1000}s পরে আবার চেষ্টা (${retries}/5)`);
      stopListening();
      setTimeout(listen, wait);
    }
    listen();

    if (R.enable && R.timeRestart > 0) {
      setInterval(() => {
        if (R.logNoti) log.info("LISTEN", "নিয়মিত সংযোগ নবায়ন");
        reconnecting = true; stopListening(); setTimeout(listen, R.delayAfterStopListening || 2000);
      }, R.timeRestart).unref();
    }
    if (config.autoRefreshFbstate && FB.intervalGetNewCookie > 0) {
      setInterval(() => {
        try { if (saveAppState(appStatePath, api.getAppState())) log.info("COOKIE", "appstate নবায়ন হয়েছে"); } catch (x) { log.warn("COOKIE", x.message); }
      }, FB.intervalGetNewCookie * 60000).unref();
    }
    const bye = () => { stopListening(); process.exit(0); };
    process.on("SIGINT", bye); process.on("SIGTERM", bye);
  });
}
module.exports = { startLogin };

};
__defs["bot/uptime.js"] = function (module, exports, require, __dirname) {
"use strict";
// Render/Replit-এর জন্য: /health সার্ভার + নিজেকে নির্দিষ্ট সময় পরপর ডাকা
const http = require("http");
const https = require("https");
const log = require("../utils/log");

function startUptime(config) {
  const S = config.serverUptime || {};
  if (S.enable) {
    const port = Number(process.env.PORT) || S.port || 3001;
    http.createServer((req, res) => { res.writeHead(200, { "Content-Type": "text/plain" }); res.end("ok"); })
      .on("error", e => log.warn("UPTIME", `সার্ভার চালু হয়নি: ${e.message}`))
      .listen(port, () => log.info("UPTIME", `health সার্ভার চালু, পোর্ট ${port}`));
  }
  const A = config.autoUptime || {};
  if (A.enable && /^https?:\/\//.test(A.url || "")) {
    const lib = A.url.startsWith("https") ? https : http;
    setInterval(() => lib.get(A.url, r => r.resume()).on("error", () => {}), Math.max(30, A.timeInterval || 180) * 1000).unref();
    log.info("UPTIME", `প্রতি ${A.timeInterval}s পরপর ${A.url} ডাকা হবে`);
  }
}
module.exports = { startUptime };

};
__defs["bot/start.js"] = function (module, exports, require, __dirname) {
"use strict";
const path = require("path");
const { loadEnv } = require("../utils/env");
loadEnv();
const log = require("../utils/log");
const { createStore } = require("../utils/store");
const { loadCommands } = require("./commands");
const { createHandler } = require("./handler");
const { startLogin } = require("./login");
const { startUptime } = require("./uptime");

process.on("unhandledRejection", e => log.error("UNHANDLED", e));
process.on("uncaughtException", e => log.error("UNCAUGHT", e));

const config = require("../config.json");
if (process.env.BOT_OWNER_UID) config.ownerUID = process.env.BOT_OWNER_UID;
if (!config.ownerUID) { log.error("CONFIG", "ownerUID নেই (config.json বা .env-এ দাও)"); process.exit(1); }

const appStatePath = path.resolve(path.join(__dirname, ".."), process.env.FB_APPSTATE_PATH || "./account.json");
const store = createStore();
const commands = loadCommands();
log.info("BOT", `${config.botName} — ${commands.list.length}টি কমান্ড লোড হয়েছে`);

const AR = (config.autoRestart || {}).time;
if (Number(AR) > 0) { log.info("BOT", `${AR}ms পরে নিজে রিস্টার্ট হবে`); setTimeout(() => process.exit(2), Number(AR)).unref(); }
startUptime(config);

startLogin({
  config,
  appStatePath,
  createHandler: (api, botID) => createHandler({ api, config, commands, store, botID })
});

};
__defs["commands/admin.js"] = function (module, exports, require, __dirname) {
"use strict";
function targets(event, rest) {
  const ids = [];
  if (event.messageReply && event.messageReply.senderID) ids.push(String(event.messageReply.senderID));
  ids.push(...Object.keys(event.mentions || {}));
  ids.push(...rest.filter(a => /^\d{5,}$/.test(a)));
  return [...new Set(ids)];
}
module.exports = {
  name: "admin",
  aliases: ["adm"],
  role: 1,
  cooldown: 3,
  description: "অ্যাডমিন তালিকা দেখা, যোগ বা বাদ দেওয়া",
  guide: "{p}admin list\n{p}admin add <uid | mention | reply>  (শুধু মালিক)\n{p}admin remove <uid | mention | reply>  (শুধু মালিক)",
  run: async ({ args, event, reply, store, config, getAdmins, isOwner }) => {
    const sub = (args[0] || "list").toLowerCase();
    if (sub === "list") return reply(`👑 অ্যাডমিন (${getAdmins().length}):\n` + getAdmins().map((id, i) => `${i + 1}. ${id}`).join("\n"));
    if (sub !== "add" && sub !== "remove") return reply("ব্যবহার: admin list | add | remove");
    if (!isOwner) return reply(config.messages.ownerOnly);

    const ids = targets(event, args.slice(1));
    if (!ids.length) return reply("কাকে? UID লেখো, mention দাও বা কারো মেসেজে reply করো।");
    const out = [];
    for (const id of ids) {
      if (sub === "add") {
        if (getAdmins().includes(id)) { out.push(`ℹ️ ${id} আগে থেকেই অ্যাডমিন`); continue; }
        store.data.admins.push(id); out.push(`✅ ${id} এখন অ্যাডমিন`);
      } else {
        if (id === String(config.ownerUID)) { out.push(`⛔ ${id} মালিক, বাদ দেওয়া যাবে না`); continue; }
        if (!store.data.admins.includes(id)) { out.push(`ℹ️ ${id} তালিকায় নেই (config.json-এর অ্যাডমিন হলে ফাইল থেকে বাদ দাও)`); continue; }
        store.data.admins = store.data.admins.filter(a => a !== id); out.push(`✅ ${id} আর অ্যাডমিন নয়`);
      }
    }
    store.save();
    return reply(out.join("\n"));
  }
};

};
__defs["commands/bby.js"] = function (module, exports, require, __dirname) {
"use strict";
const replies = [
  "👻 অন্ধকারে কেউ তোমাকে ডাকছে...",
  "💀 আমি এখানেই আছি, সবসময়।",
  "🩸 রাত যত গভীর, আমি তত জেগে থাকি।",
  "🕯️ বাতিটা নিভে গেলে ভয় পেও না...",
  "🦇 বলো, কী চাও?",
  "⚰️ ডাকলে কেন? ঘুমাচ্ছিলাম তো!"
];
module.exports = {
  name: "bby",
  aliases: ["baby", "bot"],
  role: 0,
  cooldown: 3,
  description: "বট কথা বলবে",
  guide: "{p}bby",
  run: async ({ reply }) => reply(replies[Math.floor(Math.random() * replies.length)])
};

};
__defs["commands/help.js"] = function (module, exports, require, __dirname) {
"use strict";
module.exports = {
  name: "help",
  aliases: ["h", "menu"],
  role: 0,
  cooldown: 3,
  description: "কমান্ডের তালিকা বা কোনো কমান্ডের বিবরণ",
  guide: "{p}help  |  {p}help <কমান্ড>",
  run: async ({ args, reply, config, commands, prefix, isAdmin, isOwner }) => {
    const have = isOwner ? 2 : isAdmin ? 1 : 0;
    const P = config.permissions || {};
    const roleOf = c => (P.adminOnlyOthers && !(P.publicCommands || []).includes(c.name)) ? Math.max(c.role, 1) : c.role;
    const D = config.theme.divider;

    if (args[0]) {
      const c = commands.map.get(args[0].toLowerCase());
      if (!c) return reply(config.messages.unknownCommand);
      return reply(`${D}\n📌 ${c.name}\n📝 ${c.description}\n📖 ${c.guide.replace(/\{p\}/g, prefix)}\n🔑 লাগবে: ${["সবাই", "অ্যাডমিন", "মালিক"][roleOf(c)]}\n${D}`);
    }
    const lines = commands.list.filter(c => roleOf(c) <= have).map(c => `• ${prefix}${c.name} — ${c.description}`);
    return reply(`${config.theme.helpTitle}\n${D}\n${lines.join("\n")}\n${D}\nবিস্তারিত: ${prefix}help <কমান্ড>`);
  }
};

};
__defs["commands/owner.js"] = function (module, exports, require, __dirname) {
"use strict";
module.exports = {
  name: "owner",
  aliases: ["dev", "info"],
  role: 0,
  cooldown: 5,
  description: "বটের মালিকের তথ্য",
  guide: "{p}owner",
  run: async ({ reply, config }) => {
    const o = config.owner, D = config.theme.divider;
    return reply(`${D}\n🤖 ${config.botName}\n👑 মালিক: ${o.name}\n📞 যোগাযোগ: ${o.contact}\n🌐 ${o.facebook}\n${D}`);
  }
};

};
__defs["commands/prefix.js"] = function (module, exports, require, __dirname) {
"use strict";
module.exports = {
  name: "prefix",
  role: 1,
  cooldown: 5,
  description: "এই চ্যাটের prefix বদলানো",
  guide: "{p}prefix  → বর্তমান prefix\n{p}prefix <নতুন>  → এই চ্যাটের জন্য\n{p}prefix <নতুন> -g  → পুরো বটের জন্য (শুধু মালিক)\n{p}prefix reset  → ডিফল্টে ফেরা",
  run: async ({ args, event, reply, store, config, prefix, isOwner }) => {
    if (!args.length) return reply(`🌐 সিস্টেম: ${store.data.globalPrefix || config.prefix}\n🛸 এই চ্যাট: ${prefix}`);
    if (args[0].toLowerCase() === "reset") { store.setThreadPrefix(event.threadID, null); return reply(`✅ ডিফল্টে ফিরেছে: ${store.data.globalPrefix || config.prefix}`); }
    const p = args[0];
    if (p.length > 5) return reply("⚠️ prefix ৫ অক্ষরের বেশি হবে না।");
    if (args.includes("-g")) {
      if (!isOwner) return reply(config.messages.ownerOnly);
      store.data.globalPrefix = p; store.save();
      return reply(`✅ সিস্টেম prefix এখন: ${p}`);
    }
    store.setThreadPrefix(event.threadID, p);
    return reply(`✅ এই চ্যাটের prefix এখন: ${p}`);
  }
};

};
__defs["bot/commands.js"] = function (module, exports, require, __dirname) {
"use strict";
const log = require("../utils/log");
const mods = [require("../commands/admin.js"), require("../commands/bby.js"), require("../commands/help.js"), require("../commands/owner.js"), require("../commands/prefix.js")];
function loadCommands() {
  const map = new Map(), list = [];
  for (const cmd of mods) {
    cmd.role = cmd.role || 0; cmd.cooldown = cmd.cooldown || 0;
    for (const n of [cmd.name, ...(cmd.aliases || [])]) {
      const key = n.toLowerCase();
      if (map.has(key)) { log.warn("COMMANDS", key + " দুইবার আছে"); continue; }
      map.set(key, cmd);
    }
    list.push(cmd);
  }
  return { map, list };
}
module.exports = { loadCommands };

};
__load("bot/start.js");
}
