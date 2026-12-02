const fs = require('fs-extra');
const path = require('path');

const dbPath = path.join(__dirname, 'data.json');
let store = { users: {}, threads: {} };

function save() {
  fs.writeJsonSync(dbPath, store, { spaces: 2 });
}

function init() {
  if (fs.existsSync(dbPath)) {
    try {
      store = fs.readJsonSync(dbPath);
      if (!store.users) store.users = {};
      if (!store.threads) store.threads = {};
    } catch (e) {
      store = { users: {}, threads: {} };
    }
  } else {
    save();
  }
}

async function ensureUser(uid, api) {
  uid = String(uid);
  if (!store.users[uid]) {
    let name = 'Unknown Soul';
    try {
      if (api) {
        const info = await api.getUserInfo(uid);
        if (info && info[uid] && info[uid].name) name = info[uid].name;
      }
    } catch (e) {}
    store.users[uid] = {
      userID: uid,
      name: name,
      money: 100,
      exp: 0,
      banned: false,
      data: {}
    };
    save();
  }
  return store.users[uid];
}

async function ensureThread(tid, api) {
  tid = String(tid);
  if (!store.threads[tid]) {
    let threadName = 'Cursed Chamber';
    let adminIDs = [];
    try {
      if (api) {
        const info = await api.getThreadInfo(tid);
        if (info) {
          threadName = info.threadName || threadName;
          adminIDs = (info.adminIDs || []).map(a => String(a.id || a));
        }
      }
    } catch (e) {}
    store.threads[tid] = {
      threadID: tid,
      threadName: threadName,
      adminIDs: adminIDs,
      prefix: null,
      banned: false,
      data: {}
    };
    save();
  }
  return store.threads[tid];
}

// Goat Bot compatible usersData
const usersData = {
  get: async (uid, pathKey) => {
    const u = store.users[String(uid)] || await ensureUser(uid);
    return pathKey ? u[pathKey] : u;
  },
  set: async (uid, data, pathKey) => {
    const u = store.users[String(uid)] || await ensureUser(uid);
    if (pathKey) u[pathKey] = data;
    else Object.assign(u, data);
    save();
    return u;
  },
  getName: async (uid) => {
    const u = store.users[String(uid)];
    return u ? u.name : 'Unknown Soul';
  },
  getAll: async () => Object.values(store.users)
};

// Goat Bot compatible threadsData
const threadsData = {
  get: async (tid, pathKey) => {
    const t = store.threads[String(tid)] || await ensureThread(tid);
    return pathKey ? t[pathKey] : t;
  },
  set: async (tid, data, pathKey) => {
    const t = store.threads[String(tid)] || await ensureThread(tid);
    if (pathKey) t[pathKey] = data;
    else Object.assign(t, data);
    save();
    return t;
  },
  getAll: async () => Object.values(store.threads)
};

// Mirai Bot compatible Users, Threads, Currencies
const Users = {
  getData: async (uid) => ensureUser(uid, global.api),
  setData: async (uid, data) => usersData.set(uid, data),
  getNameUser: async (uid) => {
    const u = await ensureUser(uid, global.api);
    return u.name;
  }
};

const Threads = {
  getData: async (tid) => ensureThread(tid, global.api),
  setData: async (tid, data) => threadsData.set(tid, data),
  getInfo: async (tid) => global.api.getThreadInfo(tid)
};

const Currencies = {
  getData: async (uid) => {
    const u = await ensureUser(uid, global.api);
    return { money: u.money, exp: u.exp };
  },
  increaseMoney: async (uid, amount) => {
    const u = await ensureUser(uid, global.api);
    u.money += Number(amount) || 0;
    save();
    return true;
  },
  decreaseMoney: async (uid, amount) => {
    const u = await ensureUser(uid, global.api);
    u.money = Math.max(0, u.money - (Number(amount) || 0));
    save();
    return true;
  }
};

module.exports = {
  init,
  ensureUser,
  ensureThread,
  usersData,
  threadsData,
  Users,
  Threads,
  Currencies
};
