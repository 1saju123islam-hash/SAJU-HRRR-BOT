/**
 * Mirai command compatibility runtime for Goat-Bot-V2.
 * Runs Mirai modules in an isolated VM context so Mirai's global.client/config/data
 * never overwrite Goat-Bot-V2 globals. Goat remains the only Messenger login/listener.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createRequire } = require("module");

module.exports = async function createMiraiRuntime({ api, goatConfig, goatBot, rootDir }) {
  const miraiRoot = path.join(rootDir, "mirai");
  const modulesRoot = path.join(miraiRoot, "modules");
  const dbRoot = path.join(miraiRoot, "includes", "database");
  const configFile = path.join(miraiRoot, "config.json");
  const baseConfig = JSON.parse(fs.readFileSync(configFile, "utf8"));

  const { sequelize, Sequelize } = require(path.join(dbRoot, "index.js"));
  await sequelize.authenticate();
  const models = require(path.join(dbRoot, "model.js"))({ Sequelize, sequelize });
  await Promise.all(Object.values(models.model).map(model => model.sync()));

  const goatAdmins = (goatConfig.adminBot || []).map(String);
  const miraiConfig = {
    ...baseConfig,
    PREFIX: goatConfig.prefix || baseConfig.PREFIX || "!",
    BOTNAME: goatConfig.nickNameBot || baseConfig.BOTNAME,
    ADMINBOT: goatAdmins.length ? goatAdmins : (baseConfig.ADMINBOT || []).map(String),
    NDH: (baseConfig.NDH || []).map(String),
    allowInbox: !goatConfig.antiInbox,
    DeveloperMode: !!goatConfig.DeveloperMode,
    language: goatConfig.language || baseConfig.language || "en",
    commandDisabled: baseConfig.commandDisabled || [],
    eventDisabled: baseConfig.eventDisabled || []
  };

  class StringKeyMap extends Map {
    get(key) { return super.get(String(key)); }
    set(key, value) { return super.set(String(key), value); }
    has(key) { return super.has(String(key)); }
    delete(key) { return super.delete(String(key)); }
  }
  const data = {
    threadInfo: new StringKeyMap(), threadData: new StringKeyMap(), userName: new StringKeyMap(),
    userBanned: new StringKeyMap(), threadBanned: new StringKeyMap(), commandBanned: new StringKeyMap(),
    threadAllowNSFW: [], allUserID: [], allCurrenciesID: [], allThreadID: []
  };
  const moment = require("moment-timezone");
  const client = {
    commands: new Map(), events: new Map(), cooldowns: new Map(),
    eventRegistered: [], handleReaction: [], handleReply: [],
    mainPath: miraiRoot, api,
    getTime: option => moment.tz("Asia/Ho_Chi_minh").format({ seconds: "ss", minutes: "mm", hours: "HH", date: "DD", month: "MM", year: "YYYY", fullHour: "HH:mm:ss", fullYear: "DD/MM/YYYY", fullTime: "HH:mm:ss DD/MM/YYYY" }[option] || "DD/MM/YYYY HH:mm:ss")
  };
  const configModule = {};
  const moduleData = {};
  const nodeModules = { path, fs, "fs-extra": require("fs-extra") };
  const language = {};
  const langFile = path.join(miraiRoot, "languages", `${miraiConfig.language}.lang`);
  if (fs.existsSync(langFile)) {
    for (const line of fs.readFileSync(langFile, "utf8").split(/\r?\n/)) {
      if (!line || line.startsWith("#")) continue;
      const at = line.indexOf("=");
      if (at < 0) continue;
      const key = line.slice(0, at), value = line.slice(at + 1).replace(/\\n/g, "\n");
      const dot = key.indexOf(".");
      if (dot < 0) continue;
      const head = key.slice(0, dot), name = key.slice(dot + 1);
      language[head] ||= {};
      language[head][name] = value;
    }
  }
  const getText = (head, key, ...args) => {
    let value = language[head]?.[key] || `[${head}.${key}]`;
    args.forEach((arg, i) => { value = value.replace(new RegExp(`%${i + 1}`, "g"), String(arg)); });
    return value;
  };

  const antiFile = path.join(miraiRoot, "utils", "data", "anti.json");
  if (!fs.existsSync(antiFile)) fs.writeFileSync(antiFile, JSON.stringify({ boxname: [], boximage: [], antiNickname: [], antiout: [] }, null, 2));
  const globalApi = new Proxy(api, {
    get(target, property) {
      if (property === "imgur") return async () => { throw new Error("Imgur upload is not configured in the Goat/Mirai bridge."); };
      const value = target[property];
      return typeof value === "function" ? value.bind(target) : value;
    }
  });
  const sandbox = {
    console, process, Buffer, URL, URLSearchParams, setTimeout, clearTimeout,
    setInterval, clearInterval, setImmediate, clearImmediate,
    __dirname: miraiRoot, __filename: path.join(miraiRoot, "mirai-runtime.js"),
    config: miraiConfig, client, data, configModule, moduleData, language,
    nodemodule: nodeModules, getText, anti: antiFile, api: globalApi,
    logger: (...args) => console.log("[MIRAI]", ...args),
    utils: {
      getUID: async value => {
        if (/^\d+$/.test(String(value))) return String(value);
        if (typeof api.getUserID === "function") return api.getUserID(value);
        throw new Error("This API session cannot resolve a Facebook username; use a numeric ID.");
      },
      throwError: (name, threadID, messageID) => api.sendMessage(`Command error: ${name}`, threadID, messageID)
    }
  };
  sandbox.global = sandbox;
  const context = vm.createContext(sandbox);
  const cache = new Map();

  function loadIsolated(filename) {
    filename = path.resolve(filename);
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    const localRequire = (id) => {
      if (id.startsWith(".") || path.isAbsolute(id)) {
        let resolved = require.resolve(path.resolve(path.dirname(filename), id));
        if (resolved.endsWith(".json")) return JSON.parse(fs.readFileSync(resolved, "utf8"));
        if (resolved.endsWith(".js")) return loadIsolated(resolved);
        return createRequire(filename)(id);
      }
      return createRequire(filename)(id);
    };
    const source = fs.readFileSync(filename, "utf8");
    const wrapper = `(function(exports, require, module, __filename, __dirname) { ${source}\n})`;
    const fn = new vm.Script(wrapper, { filename }).runInContext(context);
    fn(module.exports, localRequire, module, filename, path.dirname(filename));
    return module.exports;
  }

  const UsersModel = models.use("Users"), ThreadsModel = models.use("Threads"), CurrenciesModel = models.use("Currencies");
  const plain = row => row ? row.get({ plain: true }) : false;
  const Users = {
    getInfo: async id => (await api.getUserInfo([String(id)]))[String(id)],
    getNameUser: async id => data.userName.get(String(id)) || (await Users.getData(String(id)))?.name || "Facebook User",
    getData: async id => plain(await UsersModel.findOne({ where: { userID: String(id) } })),
    getAll: async (...args) => { const opts = {}; for (const a of args) Array.isArray(a) ? opts.attributes = a : opts.where = a; return (await UsersModel.findAll(opts)).map(plain); },
    createData: async (id, defaults = {}) => { await UsersModel.findOrCreate({ where: { userID: String(id) }, defaults: { name: "", gender: "", data: {}, ...defaults } }); return true; },
    setData: async (id, values = {}) => { const [row] = await UsersModel.findOrCreate({ where: { userID: String(id) }, defaults: { name: "", data: {} } }); await row.update(values); return true; },
    delData: async id => { await UsersModel.destroy({ where: { userID: String(id) } }); return true; }
  };
  const Threads = {
    getInfo: id => api.getThreadInfo(String(id)),
    getData: async id => plain(await ThreadsModel.findOne({ where: { threadID: String(id) } })),
    getAll: async (...args) => { const opts = {}; for (const a of args) Array.isArray(a) ? opts.attributes = a : opts.where = a; return (await ThreadsModel.findAll(opts)).map(plain); },
    createData: async (id, defaults = {}) => { await ThreadsModel.findOrCreate({ where: { threadID: String(id) }, defaults: { threadName: "", data: {}, threadInfo: {}, ...defaults } }); return true; },
    setData: async (id, values = {}) => { const [row] = await ThreadsModel.findOrCreate({ where: { threadID: String(id) }, defaults: { threadName: "", data: {}, threadInfo: {} } }); await row.update(values); return true; },
    delData: async id => { await ThreadsModel.destroy({ where: { threadID: String(id) } }); return true; }
  };
  const Currencies = {
    getData: async id => plain(await CurrenciesModel.findOne({ where: { userID: String(id) } })),
    getAll: async (...args) => { const opts = {}; for (const a of args) Array.isArray(a) ? opts.attributes = a : opts.where = a; return (await CurrenciesModel.findAll(opts)).map(plain); },
    createData: async (id, defaults = {}) => { await CurrenciesModel.findOrCreate({ where: { userID: String(id) }, defaults: { money: 0, ...defaults } }); return true; },
    setData: async (id, values = {}) => { const [row] = await CurrenciesModel.findOrCreate({ where: { userID: String(id) }, defaults: { money: 0 } }); await row.update(values); return true; },
    increaseMoney: async (id, money) => { const row = await Currencies.getData(id); await Currencies.setData(id, { money: Number(row?.money || 0) + Number(money) }); return true; },
    decreaseMoney: async (id, money) => { const row = await Currencies.getData(id); if (Number(row?.money || 0) < money) return false; await Currencies.setData(id, { money: Number(row.money) - Number(money) }); return true; },
    delData: async id => { await CurrenciesModel.destroy({ where: { userID: String(id) } }); return true; }
  };

  async function refreshThread(threadID) {
    threadID = String(threadID);
    let row = await Threads.getData(threadID);
    if (!row) { await Threads.createData(threadID); row = await Threads.getData(threadID); }
    data.allThreadID.includes(threadID) || data.allThreadID.push(threadID);
    data.threadData.set(threadID, row.data || {});
    data.threadInfo.set(threadID, row.threadInfo || {});
    return row;
  }
  async function refreshUser(userID) {
    userID = String(userID);
    let row = await Users.getData(userID);
    if (!row) { await Users.createData(userID); row = await Users.getData(userID); }
    data.allUserID.includes(userID) || data.allUserID.push(userID);
    if (row.name) data.userName.set(userID, row.name);
    return row;
  }
  const [threads, users, currencies] = await Promise.all([Threads.getAll(), Users.getAll(), Currencies.getAll()]);
  for (const row of threads) {
    const id = String(row.threadID); data.allThreadID.push(id); data.threadData.set(id, row.data || {}); data.threadInfo.set(id, row.threadInfo || {});
    if (row.data?.banned) data.threadBanned.set(id, { reason: row.data.reason || "", dateAdded: row.data.dateAdded || "" });
    if (row.data?.commandBanned?.length) data.commandBanned.set(id, row.data.commandBanned);
    if (row.data?.NSFW) data.threadAllowNSFW.push(id);
  }
  for (const row of users) {
    const id = String(row.userID); data.allUserID.push(id); if (row.name) data.userName.set(id, row.name);
    if (row.data?.banned) data.userBanned.set(id, { reason: row.data.reason || "", dateAdded: row.data.dateAdded || "" });
    if (row.data?.commandBanned?.length) data.commandBanned.set(id, row.data.commandBanned);
  }
  for (const row of currencies) data.allCurrenciesID.push(String(row.userID));

  const commandsDir = path.join(modulesRoot, "commands");
  for (const file of fs.readdirSync(commandsDir).filter(x => x.endsWith(".js") && !miraiConfig.commandDisabled.includes(x))) {
    try {
      const command = loadIsolated(path.join(commandsDir, file));
      if (!command.config?.name || typeof command.run !== "function") continue;
      if (client.commands.has(command.config.name)) continue;
      command.__file = file;
      command.location = path.join(commandsDir, file);
      client.commands.set(command.config.name, command);
      if (typeof command.handleEvent === "function") client.eventRegistered.push(command.config.name);
      if (typeof command.onLoad === "function") await command.onLoad({ api, models, Users, Threads, Currencies });
    } catch (error) { console.error(`[MIRAI LOAD] ${file}:`, error.message); }
  }
  const eventsDir = path.join(modulesRoot, "events");
  for (const file of fs.readdirSync(eventsDir).filter(x => x.endsWith(".js") && !miraiConfig.eventDisabled.includes(x))) {
    try {
      const eventModule = loadIsolated(path.join(eventsDir, file));
      if (!eventModule.config?.name || typeof eventModule.run !== "function") continue;
      eventModule.location = path.join(eventsDir, file);
      client.events.set(eventModule.config.name, eventModule);
      if (typeof eventModule.onLoad === "function") await eventModule.onLoad({ api, models, Users, Threads, Currencies });
    } catch (error) { console.error(`[MIRAI EVENT LOAD] ${file}:`, error.message); }
  }

  let refreshHandler = null;
  try {
    const refreshFactory = loadIsolated(path.join(miraiRoot, "includes", "handle", "handleRefresh.js"));
    refreshHandler = refreshFactory({ api, models, Users, Threads, Currencies });
  } catch (error) {
    console.warn(`[MIRAI COMPAT] handleRefresh unavailable: ${error.message}`);
  }

  function commandText(command) {
    return (...values) => {
      const lang = command.languages?.[miraiConfig.language] || {};
      let text = lang[values[0]] || "";
      for (let i = 1; i < values.length; i++) text = text.replace(new RegExp(`%${i}`, "g"), String(values[i]));
      return text;
    };
  }
  async function ensureEventData(event) {
    if (event.threadID) {
      const threadRow = await refreshThread(event.threadID);
      if (event.isGroup && !threadRow.threadInfo?.adminIDs) {
        try {
          const info = await api.getThreadInfo(String(event.threadID));
          await Threads.setData(event.threadID, { threadInfo: info });
          data.threadInfo.set(event.threadID, info);
        } catch (error) {
          console.warn(`[MIRAI DATA] Could not refresh thread info ${event.threadID}: ${error.message}`);
        }
      }
    }
    if (event.senderID || event.userID) await refreshUser(event.senderID || event.userID);
    if (event.senderID || event.userID) {
      const currencyID = String(event.senderID || event.userID);
      await Currencies.createData(currencyID);
      if (!data.allCurrenciesID.includes(currencyID)) data.allCurrenciesID.push(currencyID);
    }
  }
  async function runCommand({ body, prefix, event, args, commandName }) {
    if (!body || !event?.threadID) return false;
    const threadID = String(event.threadID), senderID = String(event.senderID || event.userID || event.author || "");
    const threadSetting = data.threadData.get(threadID) || {};
    const threadPrefix = threadSetting.PREFIX || prefix || miraiConfig.PREFIX;
    const matchPrefix = body.startsWith(threadPrefix) ? threadPrefix : null;
    let name = commandName;
    let commandArgs = args;
    if (!matchPrefix) {
      const first = body.trim().split(/\s+/)[0]?.toLowerCase();
      const candidate = client.commands.get(first);
      if (!candidate || candidate.config.prefix !== false) return false;
      name = first; commandArgs = body.trim().split(/\s+/).slice(1);
    }
    const command = client.commands.get(name);
    if (!command) return false;
    if (command.config.prefix === true && !body.startsWith(threadPrefix)) return false;
    if (command.config.prefix === false && matchPrefix && body.startsWith(threadPrefix)) {
      // Prefix-disabled commands may still be called with the bot prefix.
    }
    await ensureEventData(event);
    const adminBot = (miraiConfig.ADMINBOT || []).map(String), helpers = (miraiConfig.NDH || []).map(String);
    if (!miraiConfig.allowInbox && senderID === threadID && !adminBot.includes(senderID)) return true;
    if (data.userBanned.has(senderID) && !adminBot.includes(senderID)) {
      const ban = data.userBanned.get(senderID) || {};
      await api.sendMessage(`⛔ You are banned: ${ban.reason || "No reason provided"}`, threadID, event.messageID);
      return true;
    }
    if (data.threadBanned.has(threadID) && !adminBot.includes(senderID)) {
      const ban = data.threadBanned.get(threadID) || {};
      await api.sendMessage(`⛔ This thread is banned: ${ban.reason || "No reason provided"}`, threadID, event.messageID);
      return true;
    }
    const bannedForThread = data.commandBanned.get(threadID) || [];
    const bannedForUser = data.commandBanned.get(senderID) || [];
    if (!adminBot.includes(senderID) && (bannedForThread.includes(name) || bannedForUser.includes(name))) {
      await api.sendMessage(`⛔ Command ${name} is disabled for this user or group.`, threadID, event.messageID);
      return true;
    }
    if (String(command.config.commandCategory || "").toLowerCase() === "nsfw" && !data.threadAllowNSFW.includes(threadID) && !adminBot.includes(senderID)) {
      await api.sendMessage("⛔ NSFW commands are not enabled in this group.", threadID, event.messageID);
      return true;
    }
    let permission = 0;
    if (adminBot.includes(senderID)) permission = 2;
    else if (helpers.includes(senderID)) permission = 3;
    else {
      try {
        const info = data.threadInfo.get(threadID) || await api.getThreadInfo(threadID);
        const admins = (info.adminIDs || []).map(x => String(x.id || x));
        if (admins.includes(senderID)) permission = 1;
      } catch (_) {}
    }
    if (Number(command.config.hasPermssion || 0) > permission) {
      await api.sendMessage(`Permission required: ${command.config.hasPermssion}`, threadID, event.messageID);
      return true;
    }
    if (!client.cooldowns.has(name)) client.cooldowns.set(name, new Map());
    const cooldowns = client.cooldowns.get(name), now = Date.now(), delay = Number(command.config.cooldowns || 1) * 1000;
    if (cooldowns.has(senderID) && now < cooldowns.get(senderID) + delay) {
      await api.setMessageReaction("⏳", event.messageID, () => {}, true);
      return true;
    }
    try {
      await command.run({ api, event, args: commandArgs, models, Users, Threads, Currencies, permssion: permission, getText: commandText(command) });
      cooldowns.set(senderID, now);
      return true;
    } catch (error) {
      console.error(`[MIRAI COMMAND] ${name}:`, error);
      await api.sendMessage(`❌ Mirai command error (${name}): ${error.message}`, threadID, event.messageID);
      return true;
    }
  }
  async function handleReply(event) {
    if (!event.messageReply) return false;
    const item = client.handleReply.find(x => x.messageID == event.messageReply.messageID);
    if (!item) return false;
    const command = client.commands.get(item.name);
    if (!command?.handleReply) return false;
    await command.handleReply({ api, event, models, Users, Threads, Currencies, handleReply: item, getText: commandText(command) });
    return true;
  }
  async function handleReaction(event) {
    const item = client.handleReaction.find(x => x.messageID == event.messageID);
    if (!item) return false;
    const command = client.commands.get(item.name);
    if (!command?.handleReaction) return false;
    await command.handleReaction({ api, event, models, Users, Threads, Currencies, handleReaction: item, getText: commandText(command) });
    return true;
  }
  async function handleCommandEvent(event) {
    await ensureEventData(event);
    for (const name of client.eventRegistered) {
      const command = client.commands.get(name);
      if (!command?.handleEvent) continue;
      try { await command.handleEvent({ api, event, args: [], models, Users, Threads, Currencies, getText: commandText(command) }); }
      catch (error) { console.error(`[MIRAI onEvent] ${name}:`, error.message); }
    }
  }
  async function handleEvent(event) {
    await ensureEventData(event);
    if (refreshHandler) {
      try { await refreshHandler({ event }); }
      catch (error) { console.error(`[MIRAI refresh] ${error.message}`); }
    }
    for (const [, mod] of client.events) {
      if (!(mod.config.eventType || []).includes(event.logMessageType)) continue;
      try { await mod.run({ api, event, models, Users, Threads, Currencies }); }
      catch (error) { console.error(`[MIRAI event] ${mod.config.name}:`, error.message); }
    }
  }

  // Register Mirai modules in Goat's command map through wrappers. This makes
  // both command styles visible to Goat's native command/help infrastructure.
  // Goat commands win name collisions; the Mirai module remains in its own map.
  if (goatBot?.commands instanceof Map) {
    for (const [name, miraiCommand] of client.commands) {
      if (goatBot.commands.has(name)) continue;
      const cfg = miraiCommand.config || {};
      const wrapper = {
        config: {
          name,
          category: cfg.commandCategory || cfg.category || "Mirai",
          description: cfg.description || "Mirai-style command",
          usage: cfg.usages || cfg.usage || "",
          author: cfg.credits || "Mirai",
          version: cfg.version || "1.0.0",
          role: 0,
          countDown: 0,
          aliases: Array.isArray(cfg.aliases) ? cfg.aliases : []
        },
        __miraiBridge: true,
        onStart: async ({ event, args, prefix }) => runCommand({
          body: event?.body || `${prefix || miraiConfig.PREFIX}${name}`,
          prefix: prefix || miraiConfig.PREFIX,
          event,
          args: args || [],
          commandName: name
        })
      };
      goatBot.commands.set(name, wrapper);
      for (const alias of wrapper.config.aliases) {
        if (alias && !goatBot.aliases.has(alias)) goatBot.aliases.set(alias, name);
      }
    }
  }

  console.log(`[MIRAI COMPAT] Loaded ${client.commands.size} Mirai commands and ${client.events.size} Mirai events; Goat command map now includes Mirai wrappers`);
  return { runCommand, handleReply, handleReaction, handleCommandEvent, handleEvent, client, data, config: miraiConfig, sequelize };
};
