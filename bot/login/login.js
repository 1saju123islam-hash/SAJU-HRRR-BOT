const fca = require("mr-juwel-fca");

const logger = require("../../utils/log");
const {
  errorText,
  getAppStatePath,
  loadAppState,
  saveAppState,
  hasSessionCookies,
  loadAppStateFromEnv,
  validateAppState
} = require("./appState");

const { existsSync } = require("fs");

const {
  classifyError,
  isFatal,
  isTransient,
  isConnectionDead,
  validateSession
} = require("./loginValidator");

const { normalizeApi } = require("./fcaAdapter");
const { ConnectionMonitor, STATES } = require("./loginMonitor");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout(promise, ms) {
  return new Promise((resolve) => {
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve(undefined);
    }, Math.max(0, Number(ms) || 0));

    Promise.resolve(promise)
      .then((value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      })
      .catch(() => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(undefined);
      });
  });
}

function loginFca(appState, callback) {
  try {
    fca({ appState }, getFCAOptions(), (err, api) => {
      if (err) return callback(err);

      try {
        normalizeApi(api);
      } catch (e) {
        logger("API normalization warning: " + errorText(e), "warn");
      }

      callback(null, api);
    });
  } catch (e) {
    callback(e);
  }
}

function getLoginConfig() {
  const cfg = (global.config && global.config.Login) || {};
  const num = (v, d) => (Number.isFinite(v) ? v : d);

  return {
    autoRetryLogin: cfg.autoRetryLogin !== false,
    maxLoginRetries: num(cfg.maxLoginRetries, 999999),
    reconnectOnListenError: cfg.reconnectOnListenError !== false,
    maxReconnectAttempts: num(cfg.maxReconnectAttempts, 999999),
    reconnectBaseDelay: num(cfg.reconnectBaseDelay, 3000),
    reconnectMaxDelay: num(cfg.reconnectMaxDelay, 30000),
    healthCheckInterval: num(cfg.healthCheckInterval, 60000),
    heartbeatInterval: num(cfg.heartbeatInterval, 45000),
    persistAppState: cfg.persistAppState !== false,
    persistInterval: num(cfg.persistInterval, 300000),
    backupAppState: cfg.backupAppState !== false,
    recoveryCooldownMs: num(cfg.recoveryCooldownMs, 60000),
    deadConnectionGraceMs: num(cfg.deadConnectionGraceMs, 180000),
    reloginMinIntervalMs: num(cfg.reloginMinIntervalMs, 300000)
  };
}

function getFCAOptions() {
  const opts = {
    ...((global.config && global.config.FCAOption) || {})
  };

  if (typeof opts.autoReconnect === "undefined") {
    opts.autoReconnect = true;
  }

  if (typeof opts.autoListen === "undefined") {
    opts.autoListen = false;
  }

  if (typeof opts.autoReLogin === "undefined") {
    opts.autoReLogin = false;
  }

  return opts;
}

module.exports = function fcaLogin(loginData, callback) {
  const cfg = getLoginConfig();
  const appStatePath = getAppStatePath();

  let appState;

  try {
    appState = loadAppState(
      appStatePath,
      loginData && loginData.appState
    );

    logger("AppState loaded and validated.", "[ LOGIN ]");
  } catch (err) {
    logger(
      "[FACEBOOK LOGIN FAILED] AppState load failed: " +
      errorText(err),
      "error"
    );

    if (typeof callback === "function") {
      callback(err);
    }

    return;
  }

  const cookies = hasSessionCookies(appState);

  if (!cookies.ok) {
    logger(
      "AppState missing session cookie(s): " +
      cookies.missing.join(", ") +
      ". Login will likely fail.",
      "warn"
    );
  } else {
    logger(
      "Session cookies (c_user, xs) present.",
      "[ LOGIN ]"
    );
  }

  const monitor = new ConnectionMonitor({
    maxAttempts: cfg.maxReconnectAttempts,
    baseDelay: cfg.reconnectBaseDelay,
    maxDelay: cfg.reconnectMaxDelay,
    healthInterval: cfg.healthCheckInterval,
    heartbeatInterval: cfg.heartbeatInterval
  });

  let persistTimer = null;
  let originalListenMqtt = null;
  let storedListenCallback = null;
  let storedHandle = null;
  let listenerGeneration = 0;
  let reconnecting = false;
  let apiInstance = null;
  let isShuttingDown = false;
  let loginAttempt = 0;

  const envOnlyCredentials =
    !existsSync(appStatePath) &&
    !!loadAppStateFromEnv();

  let lastRecoveryAt = 0;
  let lastReloginAt = 0;
  let lastErrorAt = 0;
  let deadSince = null;
  let sessionMarkedDead = false;

  function persistAppState(api) {
    try {
      if (envOnlyCredentials) return;

      if (!api || typeof api.getAppState !== "function") {
        return;
      }

      const fresh = api.getAppState();
      const check = validateAppState(fresh);

      if (!check.valid) return;

      let current = null;

      try {
        current = JSON.stringify(loadAppState(appStatePath));
      } catch (_) {
        current = null;
      }

      if (
        current !== null &&
        JSON.stringify(fresh) === current
