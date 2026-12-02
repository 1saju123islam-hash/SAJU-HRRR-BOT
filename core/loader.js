const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

function loadCommandsFromDir(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.js'));

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    try {
      delete require.cache[require.resolve(fullPath)];
      const mod = require(fullPath);

      if (!mod || !mod.config || !mod.config.name) {
        console.log(chalk.yellow('[⚠️ SKIPPED] Invalid format in ' + file));
        continue;
      }

      const cmdName = mod.config.name.toLowerCase();

      // Detect Goat Bot vs Mirai Bot automatically
      if (typeof mod.onStart === 'function' || typeof mod.onChat === 'function') {
        mod._type = 'goat';
        global.GoatBot.commands.set(cmdName, mod);
        if (typeof mod.onChat === 'function') {
          global.GoatBot.onChat.push(mod);
        }
        console.log(chalk.red('[🩸 GOAT CMD] Summoned: ' + cmdName));
      } else if (typeof mod.run === 'function') {
        mod._type = 'mirai';
        global.client.commands.set(cmdName, mod);
        if (typeof mod.handleEvent === 'function') {
          global.client.handleEvent.push(mod);
        }
        console.log(chalk.magenta('[👻 MIRAI CMD] Summoned: ' + cmdName));
      }
    } catch (err) {
      console.error(chalk.red('[☠️ LOAD FAILED] ' + file + ':'), err.message);
    }
  }
}

function loadEventsFromDir(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.js'));

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    try {
      delete require.cache[require.resolve(fullPath)];
      const ev = require(fullPath);
      if (!ev || !ev.config || !ev.config.name) continue;

      const evName = ev.config.name.toLowerCase();
      if (typeof ev.onStart === 'function' || typeof ev.onEvent === 'function') {
        global.GoatBot.events.set(evName, ev);
        console.log(chalk.red('[🕯️ GOAT EVENT] Bound: ' + evName));
      } else if (typeof ev.run === 'function') {
        global.client.events.set(evName, ev);
        console.log(chalk.magenta('[🕯️ MIRAI EVENT] Bound: ' + evName));
      }
    } catch (err) {
      console.error(chalk.red('[☠️ EVENT FAILED] ' + file + ':'), err.message);
    }
  }
}

function loadAll() {
  global.GoatBot.commands.clear();
  global.GoatBot.events.clear();
  global.GoatBot.onChat = [];
  global.client.commands.clear();
  global.client.events.clear();
  global.client.handleEvent = [];

  loadCommandsFromDir(path.join(__dirname, '..', 'scripts', 'cmds'));
  loadCommandsFromDir(path.join(__dirname, '..', 'modules', 'commands'));
  loadEventsFromDir(path.join(__dirname, '..', 'scripts', 'events'));
  loadEventsFromDir(path.join(__dirname, '..', 'modules', 'events'));
}

module.exports = { loadAll };
