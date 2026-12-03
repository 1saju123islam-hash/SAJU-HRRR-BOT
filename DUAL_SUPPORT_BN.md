# HORROR DUAL BOT — Goat + Mirai Support 😈👻

এই build-এ Goat-Bot-V2 হলো মূল runtime এবং একমাত্র Messenger login/listener। Mirai-Bot-V3-এর command/event modules একই project-এর ভেতরে compatibility adapter দিয়ে চালানো হয়। দুই framework আলাদা process-এ চালাতে হবে না।

## দুই ধরনের command কোথায় রাখবে

### Goat-style command

`./scripts/cmds/`-এ রাখবে। Goat-এর নিজস্ব format অপরিবর্তিত:

```js
module.exports = {
  config: { name: "hello", role: 0, countDown: 3, category: "utility" },
  onStart: async function ({ api, event }) {
    return api.sendMessage("Hello from Goat", event.threadID);
  }
};
```

### Mirai-style command

`./mirai/modules/commands/`-এ রাখবে। Mirai-এর `config + run` format অপরিবর্তিত:

```js
module.exports.config = {
  name: "hello2",
  commandCategory: "utility",
  hasPermssion: 0,
  cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
  return api.sendMessage("Hello from Mirai", event.threadID);
};
```

Mirai command-এর `handleReply` ও `handleReaction` callback-ও adapter route করে। `mirai/modules/events/`-এর event modules-ও load হয়। Goat-এর একই নামের command থাকলে Goat command-কে অগ্রাধিকার দেওয়া হয়।

## Install / Run

1. Node.js 16 ব্যবহার করো (Goat upstream project-এর engine requirement অনুযায়ী)।
2. Project root-এ `npm install` চালাও।
3. `config.json`-এ Goat-এর `prefix`, `adminBot`, `antiInbox` এবং প্রয়োজনীয় settings ঠিক করো। Mirai compatibility runtime এই settings থেকে `PREFIX`, `ADMINBOT`, `allowInbox` map করে।
4. Goat upstream login নির্দেশনা অনুসরণ করে `account.txt`-এ নিজের session cookie সেট করো। Cookie কখনো GitHub বা অন্য কাউকে দেবে না।
5. `node index.js` দিয়ে চালাও।

## Architecture

- Goat-এর `Goat.js` / `bot/login/login.js` একবার Messenger login করে এবং একটিই `listenMqtt` চালায়।
- `bot/adapter/mirai.js` Mirai modules-কে isolated VM context-এ load করে, যাতে Mirai-এর `global.config`, `global.client`, `global.data` Goat-এর globals overwrite না করে।
- Mirai command wrappers Goat command map-এ register হয়; তাই Goat dispatcher-ই command prefix, message routing এবং cooldown entry point হিসেবে কাজ করে।
- Mirai-এর আলাদা `mirai.js` login/listener এখানে চালানো হয় না। একই Messenger account-এ দ্বিতীয় listener চালিও না।
- Mirai-এর database schema আলাদা SQLite database (`mirai/includes/data.sqlite`) ব্যবহার করে; Goat database-এর সঙ্গে জোর করে merge করা হয়নি।

## Compatibility notes

এই adapter Mirai-এর `run`, `handleReply`, `handleReaction`, `handleEvent`, `handleCommandEvent` lifecycle route করে এবং common `api`, `models`, `Users`, `Threads`, `Currencies` interfaces দেয়। তবে Mirai-এর কিছু command external service বা API-specific method চাইতে পারে। উদাহরণস্বরূপ, `anti` command-এর Imgur upload action-এর জন্য Imgur integration configure করা হয়নি; ওই action error দেখাবে। Facebook API method incompatibility থাকলে সংশ্লিষ্ট command-কে Goat API-র method অনুযায়ী adjust করতে হবে।

Mirai command-এ `global.utils.getUID` numeric Facebook ID সমর্থন করে; username-to-ID lookup এই adapter-এ নিশ্চিত নয়।

## Credits / License

Goat-Bot-V2-এর NTKhang attribution, source notices এবং LICENSE অক্ষত রাখা হয়েছে। Mirai-Bot-V3-এর মূল source, modules এবং upstream README attribution `mirai/`-এ রাখা হয়েছে। দুই upstream project-এর নিজস্ব license/notice মেনে চলবে।
