"use strict";

const TIME_ZONE = "Asia/Dhaka";

const C = {
    reset: "\x1b[0m",
    red: "\x1b[31;1m",
    yellow: "\x1b[33;1m",
    green: "\x1b[32;1m",
    cyan: "\x1b[36;1m",
    gray: "\x1b[90m",
    purple: "\x1b[35;1m"
};

function getTime() {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: TIME_ZONE,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).format(new Date());
}

function print(color, prefix, message, ...extra) {
    if (message === undefined) {
        message = prefix;
        prefix = "INFO";
    }

    console.log(
        `${C.gray}[${getTime()}]${C.reset} ` +
        `${color}☠ ${prefix}:${C.reset}`,
        message,
        ...extra
    );
}

function logError(prefix, message, ...extra) {
    if (message === undefined) {
        message = prefix;
        prefix = "ERROR";
    }

    print(C.red, prefix, message, ...extra);
}

module.exports = {
    err: logError,
    error: logError,

    warn: (prefix, message) =>
        print(C.yellow, prefix, message),

    info: (prefix, message) =>
        print(C.green, prefix, message),

    success: (prefix, message) =>
        print(C.cyan, prefix, message),

    succes: (prefix, message) =>
        print(C.cyan, prefix, message),

    master: (prefix, message) =>
        print(C.purple, prefix, message),

    dev: (...args) => {
        if (process.env.NODE_ENV === "production") return;
        console.log(C.cyan + "[HORROR DEV]" + C.reset, ...args);
    }
};
