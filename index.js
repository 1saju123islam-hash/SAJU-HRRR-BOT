const fs = require("fs");
const login = require("ws3-fca");

// account.txt বা appstate.json থেকে কুকি রিড করা
const appState = JSON.parse(fs.readFileSync("account.txt", "utf8"));

login({ appState }, (err, api) => {
    if (err) {
        console.error("লগইন ব্যর্থ হয়েছে:", err);
        return;
    }

    console.log("সফলভাবে বট লগইন হয়েছে! বট আইডি:", api.getCurrentUserID());

    // বটের সেটিংস
    api.setOptions({
        listenEvents: true,
        selfListen: false,
        forceLogin: true
    });

    // মেসেজ রিসিভ এবং রিপ্লাই হ্যান্ডলার (এখানে Goat ও Mirai কমান্ড যুক্ত হবে)
    api.listenMqtt((err, event) => {
        if (err) return console.error(err);

        if (event.type === "message" && event.body) {
            if (event.body.toLowerCase() === "ping") {
                api.sendMessage("Pong! বট চালু আছে।", event.threadID, event.messageID);
            }
        }
    });
});
