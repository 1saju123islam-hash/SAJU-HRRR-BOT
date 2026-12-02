const chalk = require('chalk');
const db = require('../database/db');
const { createMessage, createGetLang } = require('./goatAdapter');

function findCommand(name) {
  name = name.toLowerCase();
  if (global.GoatBot.commands.has(name)) {
    return { type: 'goat', cmd: global.GoatBot.commands.get(name) };
  }
  if (global.client.commands.has(name)) {
    return { type: 'mirai', cmd: global.client.commands.get(name) };
  }
  for (const [, cmd] of global.GoatBot.commands) {
    const aliases = cmd.config.aliases || [];
    if (aliases.map(a => a.toLowerCase()).includes(name)) {
      return { type: 'goat', cmd };
    }
  }
  return null;
}

async function getRole(uid, threadID, api) {
  uid = String(uid);
  if ((global.config.adminUID || []).map(String).includes(uid)) return 2;
  try {
    const tData = await db.ensureThread(threadID, api);
    if ((tData.adminIDs || []).includes(uid)) return 1;
  } catch (e) {}
  return 0;
}

function createListener(api) {
  return async function handleIncoming(event) {
    try {
      // 1. Handle Group Events (join / leave / etc.)
      if (event.type === 'event') {
        const message = createMessage(api, event);
        for (const [, ev] of global.GoatBot.events) {
          const fn = ev.onEvent || ev.onStart;
          if (fn) {
            await fn({
              api, event, message,
              usersData: db.usersData,
              threadsData: db.threadsData,
              getLang: createGetLang(ev)
            });
          }
        }
        for (const [, ev] of global.client.events) {
          if (ev.run) {
            await ev.run({
              api, event,
              Users: db.Users,
              Threads: db.Threads,
              Currencies: db.Currencies
            });
          }
        }
        return;
      }

      // 2. Handle Reactions
      if (event.type === 'message_reaction') {
        const message = createMessage(api, event);
        const goatReact = global.GoatBot.onReaction.get(event.messageID);
        if (goatReact) {
          const cmd = global.GoatBot.commands.get(goatReact.commandName);
          if (cmd && cmd.onReaction) {
            await cmd.onReaction({
              api, event, message,
              Reaction: goatReact,
              usersData: db.usersData,
              threadsData: db.threadsData,
              getLang: createGetLang(cmd)
            });
          }
        }
        for (const hr of global.client.handleReaction) {
          if (hr.messageID === event.messageID) {
            const cmd = global.client.commands.get(hr.name);
            if (cmd && cmd.handleReaction) {
              await cmd.handleReaction({
                api, event, handleReaction: hr,
                Users: db.Users, Threads: db.Threads, Currencies: db.Currencies
              });
            }
          }
        }
        return;
      }

      // 3. Handle Messages & Replies
      if (event.type !== 'message' && event.type !== 'message_reply') return;
      if (!event.senderID || !event.threadID) return;

      await db.ensureUser(event.senderID, api);
      const threadData = await db.ensureThread(event.threadID, api);
      const message = createMessage(api, event);
      const body = event.body || '';

      // 3a. Reply Handlers
      if (event.type === 'message_reply' && event.messageReply) {
        const replyID = event.messageReply.messageID;
        const goatReply = global.GoatBot.onReply.get(replyID);
        if (goatReply) {
          const cmd = global.GoatBot.commands.get(goatReply.commandName);
          if (cmd && cmd.onReply) {
            await cmd.onReply({
              api, event, message,
              Reply: goatReply,
              args: body.trim().split(/\s+/),
              usersData: db.usersData,
              threadsData: db.threadsData,
              getLang: createGetLang(cmd)
            });
          }
        }
        for (const mr of global.client.handleReply) {
          if (mr.messageID === replyID) {
            const cmd = global.client.commands.get(mr.name);
            if (cmd && cmd.handleReply) {
              await cmd.handleReply({
                api, event, handleReply: mr,
                Users: db.Users, Threads: db.Threads, Currencies: db.Currencies
              });
            }
          }
        }
      }

      // 3b. No-prefix chat listeners (onChat / handleEvent)
      for (const cmd of global.GoatBot.onChat) {
        await cmd.onChat({
          api, event, message,
          args: body.trim().split(/\s+/),
          usersData: db.usersData,
          threadsData: db.threadsData,
          getLang: createGetLang(cmd)
        });
      }
      for (const cmd of global.client.handleEvent) {
        await cmd.handleEvent({
          api, event,
          Users: db.Users, Threads: db.Threads, Currencies: db.Currencies
        });
      }

      // 3c. Prefix Command Execution
      const activePrefix = threadData.prefix || global.config.prefix || '!';
      if (!body.startsWith(activePrefix)) return;

      const args = body.slice(activePrefix.length).trim().split(/\s+/);
      const commandName = (args.shift() || '').toLowerCase();
      if (!commandName) return;

      const found = findCommand(commandName);
      if (!found) {
        return message.reply('🕯️ The spirits do not recognize "' + activePrefix + commandName + '"... Type ' + activePrefix + 'help if you dare.');
      }

      const userRole = await getRole(event.senderID, event.threadID, api);

      if (found.type === 'goat') {
        const reqRole = found.cmd.config.role || 0;
        if (userRole < reqRole) {
          return message.reply('🩸 Forbidden ritual! You lack the dark authority for this command.');
        }
        await found.cmd.onStart({
          api, event, args, message,
          usersData: db.usersData,
          threadsData: db.threadsData,
          commandName,
          role: userRole,
          getLang: createGetLang(found.cmd)
        });
      } else {
        const reqPerm = found.cmd.config.hasPermssion || 0;
        if (userRole < reqPerm) {
          return message.reply('🩸 Forbidden ritual! Only the dark masters may summon this.');
        }
        await found.cmd.run({
          api, event, args,
          Users: db.Users,
          Threads: db.Threads,
          Currencies: db.Currencies,
          permssion: userRole
        });
      }
    } catch (err) {
      console.error(chalk.red('[☠️ RUNTIME CURSE]'), err);
    }
  };
}

module.exports = { createListener };
