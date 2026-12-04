
/**
 * HORROR BOT — MIRAI + GOAT MIX
 * Owner: saju_islam
 * Developer: saju Islam
 */

"use strict";

const { spawn } = require("child_process");
const path = require("path");
const http = require("http");

const ROOT = __dirname;
const ENTRY = path.join(ROOT, "Goat.js");

const PORT = Number(process.env.PORT) || 10000;

const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("HORROR BOT IS ONLINE 👻");
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`[WEB SERVER] Listening on port ${PORT}`);
});

const RESET = "\x1b[0m";
const RED = "\x1b[31;1m";
const DARK_RED = "\x1b[31m";
const GRAY = "\x1b[90m";

function showBanner() {
    console.log(RED + String.raw`
██╗  ██╗ ██████╗ ██████╗ ██████╗  ██████╗ ██████╗
██║  ██║██╔═══██╗██╔══██╗██╔══██╗██╔═══██╗██╔══██╗
███████║██║   ██║██████╔╝██████╔╝██║   ██║██████╔╝
██╔══██║██║   ██║██╔══██╗██╔══██╗██║   ██║██╔══██╗
██║  ██║╚██████╔╝██║  ██║██║  ██║╚██████╔╝██║  ██║
╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚═╝  ╚═╝ ══╝  ══╝
` + RESET);

    console.log(DARK_RED + "       ☠  M I R A I  +  G O A T  M I X  ☠" + RESET);
    console.log(GRAY + "     The darkness is waking up... 👻" + RESET);
    console.log("");
    console.log("  Owner   : saju_islam");
    console.log("  Dev     : saju Islam");
    console.log("  Support : 8801863098227");
    console.log("");
    console.log(DARK_RED + "  Starting Horror Bot... Please wait." + RESET);
    console.log("");
}

let restarting = false;

function startBot() {
    if (restarting) return;

    restarting = true;
    showBanner();

    const child = spawn(process.execPath, [ENTRY], {
        cwd: ROOT,
        stdio: "inherit",
        env: process.env
    });

    child.once("error", (error) => {
        console.error("[HORROR BOT] Failed to start Goat.js:", error);
        restarting = false;
        process.exitCode = 1;
    });

    child.once("close", (code, signal) => {
        restarting = false;

        if (code === 2) {
            console.log("[HORROR BOT] Restart signal received.");
            startBot();
            return;
        }

        if (signal) {
            console.log(`[HORROR BOT] Stopped by ${signal}`);
        } else {
            console.log(`[HORROR BOT] Stopped with exit code ${code}`);
        }
    });
}

startBot();
