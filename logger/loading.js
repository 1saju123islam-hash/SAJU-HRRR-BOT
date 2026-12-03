"use strict";

const { colors } = require("../func/colors.js");
const moment = require("moment-timezone");

const getCurrentTime = () =>
    colors.gray(
        moment().tz("Asia/Dhaka").format("HH:mm:ss DD/MM/YYYY")
    );

function logError(prefix, message) {
    if (message === undefined) {
        message = prefix;
        prefix = "ERROR";
    }

    process.stderr.write(
        `\r${getCurrentTime()} ${colors.redBright(`💀 ${prefix}:`)} ${message}`
    );
}

module.exports = {
    err: logError,
    error: logError,

    warn: function (prefix, message) {
        if (message === undefined) {
            message = prefix;
            prefix = "WARN";
        }

        process.stderr.write(
            `\r${getCurrentTime()} ${colors.yellowBright(`🕯️ ${prefix}:`)} ${message}`
        );
    },

    info: function (prefix, message) {
        if (message === undefined) {
            message = prefix;
            prefix = "INFO";
        }

        process.stderr.write(
            `\r${getCurrentTime()} ${colors.greenBright(`👻 ${prefix}:`)} ${message}`
        );
    },

    succes: function (prefix, message) {
        if (message === undefined) {
            message = prefix;
            prefix = "SUCCESS";
        }

        process.stderr.write(
            `\r${getCurrentTime()} ${colors.cyanBright(`🩸 ${prefix}:`)} ${message}`
        );
    },

    success: function (prefix, message) {
        this.succes(prefix, message);
    },

    master: function (prefix, message) {
        if (message === undefined) {
            message = prefix;
            prefix = "MASTER";
        }

        process.stderr.write(
            `\r${getCurrentTime()} ${colors.hex("#eb6734", `☠ ${prefix}:`)} ${message}`
        );
    }
};
