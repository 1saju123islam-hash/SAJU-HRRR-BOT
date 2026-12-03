GOAT BOT V2 — login.js targeted fix
====================================

This is a PATCH for the login.js source you pasted, not a full replacement login.js.
Your pasted source is HTML-escaped in places and depends on other Goat-Bot files;
reconstructing the entire file could break unrelated bot features.

Apply these four edits to bot/login/login.js.

1) Replace filterKeysAppState() with:

function filterKeysAppState(appState) {
    if (!Array.isArray(appState))
        return [];
    return appState.filter(item =>
        item && ["c_user", "xs", "datr", "fr", "sb", "i_user"].includes(item.key)
    );
}


2) Replace the cookie-string parser block with:

appState = accountText.split(';')
    .map(part => {
        const index = part.indexOf('=');
        if (index < 1)
            return null;

        const key = part.slice(0, index).trim();
        const value = part.slice(index + 1).trim();

        if (!key || !value)
            return null;

        return {
            key,
            value,
            domain: "facebook.com",
            path: "/",
            hostOnly: false,
            creation: new Date().toISOString(),
            lastAccessed: new Date().toISOString()
        };
    })
    .filter(item => item && item.key !== "x-referer");


3) Fix the email/password text detection condition.

Find:
else if (
    (splitAccountText.length == 2 || splitAccountText.length == 3) &&
    !splitAccountText.slice(0, 2).map(i => i.trim()).some(i => i.includes(' '))
) {

Replace with:
else if (
    !accountText.trim().startsWith('[') &&
    !accountText.trim().startsWith('{') &&
    (splitAccountText.length == 2 || splitAccountText.length == 3) &&
    !splitAccountText.slice(0, 2).some(i => i.includes(' '))
) {

Then immediately after:
appState = JSON.parse(accountText);

insert:
if (!Array.isArray(appState)) {
    const error = new Error(`${path.basename(dirAccount)} must contain a JSON cookie array`);
    error.name = "ACCOUNT_ERROR";
    throw error;
}


4) Stop the interactive login menu from hanging on Render.

Find:
if (!email || !password) {
    log.warn("LOGIN FACEBOOK", getText('login', 'cannotFindAccount'));
    const rl = readline.createInterface({

Insert between the log.warn(...) line and readline.createInterface(...):

    if (!process.stdin.isTTY || !process.stdout.isTTY) {
        log.err(
            "LOGIN FACEBOOK",
            "Login needs a valid session cookie or configured Facebook email/password. " +
            "This host has no interactive terminal, so the login menu cannot be used."
        );
        process.exit(1);
    }


Notes:
- This is not a complete replacement login.js; it is a targeted patch.
- JSON cookie entries must contain key/value or name/value fields.
- Correct JSON parsing does not prove the Facebook session is live. Expired,
  revoked, checkpointed, or mismatched sessions will still fail validation.
- Never share c_user, xs, account.json, passwords, or tokens.
- This patch does not fix Render's separate "No open ports detected" warning.
  A Render Web Service must listen on process.env.PORT; otherwise use a
  Background Worker for a long-running bot with no HTTP endpoint.
