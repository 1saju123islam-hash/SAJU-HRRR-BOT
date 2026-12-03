/**
 * HORROR BOT — MIRAI + GOAT MIX
 * Owner: saju_islam
 * Developer: saju Islam
 * Support: 8801863098227
 *
 * Goat-Bot-V2 original project attribution and license remain unchanged.
 */

"use strict";

const { spawn } = require("child_process");
const path = require("path");

const ROOT = __dirname;
const ENTRY = path.join(ROOT, "Goat.js");

const RESET = "\x1b[0m";
const RED = "\x1b[31;1m";
const DARK_RED = "\x1b[31m";
const GRAY = "\x1b[90m";

function showBanner() {
    console.clear?.();

    console.log(RED + String.raw`
██╗  ██╗ ██████╗ ██████╗ ██████╗  ██████╗ ██████╗
██║  ██║██╔═══██╗██╔══██╗██╔══██╗██╔═══██╗██╔══██╗
███████║██║   ██║██████╔╝██████╔╝██║   ██║██████╔╝
██╔══██║██║   ██║██╔══██╗██╔══██╗██║   ██║██╔══██╗
██║  ██║╚██████╔╝██║  ██║██║  ██║╚██████╔╝██║  ██║
╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝
` + RESET);

    console.log(
        DARK_RED +
        "       ☠  M I R A I  +  G O A T  M I X  ☠" +
        RESET
    );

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
        console.error(
            RED + "[HORROR BOT] Failed to start Goat.js:" + RESET,
            error.message
        );

        restarting = false;
        process.exitCode = 1;
    });

    child.once("close", (code, signal) => {
        restarting = false;

        if (code === 2) {
            console.log(
                DARK_RED +
                "\n[HORROR BOT] Restart signal received. Awakening again..." +
                RESET
            );

            startBot();
            return;
        }

        if (signal) {
            console.log(
                GRAY + `\n[HORROR BOT] Process stopped by ${signal}.` + RESET
            );
        } else if (code !== 0) {
            console.error(
                RED + `\n[HORROR BOT] Stopped with exit code ${code}.` + RESET
            );
        }
    });
}

startBot();
