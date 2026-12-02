const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const fca = require('ws3-fca');
const login = fca.login || fca;
const config = require('./config.json');
const db = require('./database/db');
const { loadAll } = require('./core/loader');
const { createListener } = require('./core/listen');

// Global structures for BOTH Goat Bot & Mirai Bot
global.config = config;
global.nodemodule = {
  fs: require('fs-extra'),
  path: require('path'),
  axios: require('axios'),
  chalk: chalk,
  moment: require('moment-timezone')
};

global.GoatBot = {
  commands: new Map(),
  events: new Map(),
  onReply: new Map(),
  onReaction: new Map(),
  onChat: [],
  config: config
};

global.client = {
  commands: new Map(),
  events: new Map(),
  handleReply: [],
  handleReaction: [],
  handleEvent: [],
  timeStart: Date.now()
};

global.utils = {
  getStreamFromURL: async function (url) {
    const axios = require('axios');
    const res = await axios({ url, method: 'GET', responseType: 'stream' });
    return res.data;
  },
  randomElement: function (arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
};

function showHorrorBanner() {
  console.clear();
  console.log(chalk.red.bold('=================================================='));
  console.log(chalk.red.bold('   🩸  N I G H T M A R E   R E A P E R  🩸       '));
  console.log(chalk.gray('      [ Goat Bot + Mirai Bot Hybrid Engine ]      '));
  console.log(chalk.red.bold('=================================================='));
}

async function boot() {
  showHorrorBanner();
  fs.ensureDirSync(path.join(__dirname, 'cache'));
  db.init();

  const appStatePath = path.join(__dirname, 'appstate.json');
  let appState;
  try {
    appState = JSON.parse(fs.readFileSync(appStatePath, 'utf8'));
  } catch (e) {
    console.log(chalk.red('[☠️ ERROR] appstate.json is invalid JSON!'));
    process.exit(2);
  }

  if (!Array.isArray(appState) || appState.length === 0) {
    console.log(chalk.red.bold('\n[⚠️ NO SOUL FOUND] appstate.json is empty!'));
    console.log(chalk.yellow('Paste your Facebook cookies inside appstate.json and restart.\n'));
    process.exit(2);
  }

  loadAll();

  login({ appState }, (err, api) => {
    if (err) {
      console.error(chalk.red('[💀 SUMMONING FAILED] Login error:'), err);
      return;
    }

    api.setOptions({
      listenEvents: true,
      selfListen: false,
      updatePresence: true,
      forceLogin: true
    });

    global.api = api;
    console.log(chalk.red.bold('[😈 POSSESSION COMPLETE] Connected as ID: ' + api.getCurrentUserID()));
    console.log(chalk.gray('[🕯️ LISTENING] Waiting for victims in the dark...\n'));

    const listener = createListener(api);
    api.listenMqtt((listenErr, event) => {
      if (listenErr) {
        console.error(chalk.red('[🩸 MQTT ERROR]'), listenErr);
        return;
      }
      if (event) listener(event);
    });
  });
}

boot();
