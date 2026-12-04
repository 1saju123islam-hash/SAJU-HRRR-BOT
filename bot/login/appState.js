
"use strict";

const fs = require("fs");
const path = require("path");
const logger = require("../../utils/log");

const REQUIRED_COOKIES = ["c_user", "xs"];

function errorText(err) {
  return logger.redactSecrets
    ? logger.redactSecrets(err)
    : String(err?.message || err || "Unknown error");
}

function getAppStatePath() {
  const envPath =
    process.env.FB_APPSTATE_PATH ||
    process.env.APPSTATE_PATH;

  if (envPath && envPath.trim()) {
    return path.resolve(envPath.trim());
  }

  const name =
    (global.config && global.config.APPSTATEPATH) ||
    "appstate.json";

  const root =
    (global.client && global.client.mainPath) ||
    process.cwd();

  return path.resolve(root, name);
}

function normalizeCookies(data) {
  if (!Array.isArray(data)) return null;

  const cookies = data.map((item) => {
    if (!item || typeof item !== "object") return null;

    return {
      ...item,
      key: item.key || item.name,
      value:
        item.value === undefined || item.value === null
          ? ""
          : String(item.value)
    };
  });

  if (cookies.some((item) => !item || !item.key)) {
    return null;
  }

  return cookies;
}

function parseAppStateValue(raw) {
  if (!raw) return null;

  const value = String(raw).trim();
  if (!value) return null;

  let parsed;

  try {
    parsed = JSON.parse(value);
  } catch (_) {
    try {
      parsed = JSON.parse(
        Buffer.from(value, "base64").toString("utf8")
      );
    } catch (_) {
      parsed = null;
    }
  }

  if (Array.isArray(parsed)) {
    const normalized = normalizeCookies(parsed);
    return normalized && validateAppState(normalized).valid
      ? normalized
      : null;
  }

  // Plain cookie string: c_user=...; xs=...
  const cookies = value
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const index = part.indexOf("=");

      if (index <= 0) return null;

      return {
        key: part.slice(0, index).trim(),
        value: part.slice(index + 1).trim(),
        domain: ".facebook.com",
        path: "/"
      };
    });

  if (cookies.some((item) => !item)) return null;

  const normalized = normalizeCookies(cookies);

  return normalized && validateAppState(normalized).valid
    ? normalized
    : null;
}

function loadAppStateFromEnv() {
  const encoded = process.env.FB_APPSTATE_B64;
  const json = process.env.FB_APPSTATE_JSON;
  const normal =
    process.env.APPSTATE ||
    process.env.APP_STATE;

  if (encoded) {
    try {
      const decoded = Buffer
        .from(encoded.trim(), "base64")
        .toString("utf8");

      const result = parseAppStateValue(decoded);
      if (result) return result;
    } catch (_) {
      logger("FB_APPSTATE_B64 could not be decoded.", "error");
    }
  }

  if (json) {
    const result = parseAppStateValue(json);
    if (result) return result;
  }

  if (normal) {
    return parseAppStateValue(normal);
  }

  return null;
}

function validateAppState(appState) {
  if (!Array.isArray(appState) || appState.length === 0) {
    return {
      valid: false,
      reason: "AppState must be a non-empty cookie array"
    };
  }

  for (const cookie of appState) {
    if (
      !cookie ||
      typeof cookie !== "object" ||
      typeof cookie.key !== "string" ||
      !cookie.key.trim() ||
      typeof cookie.value !== "string"
    ) {
      return {
        valid: false,
        reason: "Malformed cookie entry"
      };
    }
  }

  return { valid: true };
}

function hasSessionCookies(appState) {
  const keys = new Set(
    Array.isArray(appState)
      ? appState.map((cookie) => cookie && cookie.key)
      : []
  );

  const missing = REQUIRED_COOKIES.filter(
    (key) => !keys.has(key)
  );

  return {
    ok: missing.length === 0,
    missing
  };
}

function loadAppState(filePath, fallback) {
  if (Array.isArray(fallback) && fallback.length) {
    const normalized = normalizeCookies(fallback);

    if (normalized && validateAppState(normalized).valid) {
      return normalized;
    }
  }

  const envState = loadAppStateFromEnv();

  if (envState) {
    if (!global.__appStateSourceLogged) {
      global.__appStateSourceLogged = true;
      logger("AppState loaded from environment.", "[ LOGIN ]");
    }

    return envState;
  }

  const resolved = path.resolve(filePath || getAppStatePath());

  if (!fs.existsSync(resolved)) {
    throw new Error(
      "AppState file not found. Configure FB_APPSTATE_B64 or FB_APPSTATE_JSON."
    );
  }

  let data;

  try {
    data = JSON.parse(fs.readFileSync(resolved, "utf8"));
  } catch (err) {
    throw new Error(
      "AppState JSON could not be read: " + errorText(err)
    );
  }

  const normalized = normalizeCookies(data);
  const check = validateAppState(normalized);

  if (!check.valid) {
    throw new Error("Invalid AppState: " + check.reason);
  }

  return normalized;
}

function backupAppState(filePath) {
  const resolved = path.resolve(filePath);

  if (!fs.existsSync(resolved)) return false;

  try {
    fs.copyFileSync(resolved, resolved + ".bak");
    return true;
  } catch (err) {
    logger("AppState backup failed: " + errorText(err), "warn");
    return false;
  }
}

function saveAppState(filePath, appState, options = {}) {
  const normalized = normalizeCookies(appState);
  const check = validateAppState(normalized);

  if (!check.valid) return false;

  const resolved = path.resolve(filePath);

  if (options.backup !== false) {
    backupAppState(resolved);
  }

  const temp = resolved + ".tmp";

  try {
    fs.writeFileSync(
      temp,
      JSON.stringify(normalized, null, 2),
      { encoding: "utf8", mode: 0o600 }
    );

    fs.renameSync(temp, resolved);

    try {
      fs.chmodSync(resolved, 0o600);
    } catch (_) {}

    return true;
  } catch (err) {
    try {
      fs.unlinkSync(temp);
    } catch (_) {}

    logger("AppState save failed: " + errorText(err), "error");
    return false;
  }
}

module.exports = {
  REQUIRED_COOKIES,
  errorText,
  getAppStatePath,
  parseAppStateValue,
  loadAppStateFromEnv,
  validateAppState,
  hasSessionCookies,
  loadAppState,
  saveAppState,
  backupAppState
};
