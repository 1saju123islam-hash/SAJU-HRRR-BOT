"use strict";

const { colors } = require("../func/colors.js");

module.exports = function (color, message) {
    console.log(colors.hex(color, message));
};
