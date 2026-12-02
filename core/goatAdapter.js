function createMessage(api, event) {
  const sendHelper = (msg, threadID, replyToID) => {
    return new Promise((resolve, reject) => {
      const payload = typeof msg === 'string' ? { body: msg } : msg;
      api.sendMessage(payload, threadID, (err, info) => {
        if (err) return reject(err);
        resolve(info);
      }, replyToID);
    });
  };

  return {
    send: (msg) => sendHelper(msg, event.threadID),
    reply: (msg) => sendHelper(msg, event.threadID, event.messageID),
    unsend: (messageID) => new Promise((res, rej) => {
      api.unsendMessage(messageID, (err) => err ? rej(err) : res(true));
    }),
    reaction: (emoji, messageID) => new Promise((res) => {
      api.setMessageReaction(emoji, messageID || event.messageID, () => res(true), true);
    })
  };
}

function createGetLang(cmd) {
  return function getLang(key, ...args) {
    const lang = global.config.language || 'en';
    const langs = (cmd && cmd.langs) ? (cmd.langs[lang] || cmd.langs.en || {}) : {};
    let text = langs[key] || key;
    args.forEach((val, idx) => {
      text = text.replace(new RegExp('%' + (idx + 1), 'g'), val);
    });
    return text;
  };
}

module.exports = { createMessage, createGetLang };
