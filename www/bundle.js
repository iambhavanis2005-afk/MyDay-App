var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// node_modules/@capacitor/core/dist/index.js
var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
var init_dist = __esm({
  "node_modules/@capacitor/core/dist/index.js"() {
    (function(ExceptionCode2) {
      ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
      ExceptionCode2["Unavailable"] = "UNAVAILABLE";
    })(ExceptionCode || (ExceptionCode = {}));
    CapacitorException = class extends Error {
      constructor(message, code, data) {
        super(message);
        this.message = message;
        this.code = code;
        this.data = data;
      }
    };
    getPlatformId = (win) => {
      var _a, _b;
      if (win === null || win === void 0 ? void 0 : win.androidBridge) {
        return "android";
      } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
        return "ios";
      } else {
        return "web";
      }
    };
    createCapacitor = (win) => {
      const capCustomPlatform = win.CapacitorCustomPlatform || null;
      const cap = win.Capacitor || {};
      const Plugins = cap.Plugins = cap.Plugins || {};
      const getPlatform = () => {
        return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
      };
      const isNativePlatform = () => getPlatform() !== "web";
      const isPluginAvailable = (pluginName) => {
        const plugin = registeredPlugins.get(pluginName);
        if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
          return true;
        }
        if (getPluginHeader(pluginName)) {
          return true;
        }
        return false;
      };
      const getPluginHeader = (pluginName) => {
        var _a;
        return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
      };
      const handleError = (err) => win.console.error(err);
      const registeredPlugins = /* @__PURE__ */ new Map();
      const registerPlugin2 = (pluginName, jsImplementations = {}) => {
        const registeredPlugin = registeredPlugins.get(pluginName);
        if (registeredPlugin) {
          console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
          return registeredPlugin.proxy;
        }
        const platform = getPlatform();
        const pluginHeader = getPluginHeader(pluginName);
        let jsImplementation;
        const loadPluginImplementation = async () => {
          if (!jsImplementation && platform in jsImplementations) {
            jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
          } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
            jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
          }
          return jsImplementation;
        };
        const createPluginMethod = (impl, prop) => {
          var _a, _b;
          if (pluginHeader) {
            const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
            if (methodHeader) {
              if (methodHeader.rtype === "promise") {
                return (options) => cap.nativePromise(pluginName, prop.toString(), options);
              } else {
                return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
              }
            } else if (impl) {
              return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
            }
          } else if (impl) {
            return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
          } else {
            throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
          }
        };
        const createPluginMethodWrapper = (prop) => {
          let remove;
          const wrapper = (...args) => {
            const p = loadPluginImplementation().then((impl) => {
              const fn = createPluginMethod(impl, prop);
              if (fn) {
                const p2 = fn(...args);
                remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                return p2;
              } else {
                throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
              }
            });
            if (prop === "addListener") {
              p.remove = async () => remove();
            }
            return p;
          };
          wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
          Object.defineProperty(wrapper, "name", {
            value: prop,
            writable: false,
            configurable: false
          });
          return wrapper;
        };
        const addListener = createPluginMethodWrapper("addListener");
        const removeListener = createPluginMethodWrapper("removeListener");
        const addListenerNative = (eventName, callback) => {
          const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
          const remove = async () => {
            const callbackId = await call;
            await removeListener({
              eventName,
              callbackId
            });
          };
          const p = new Promise((resolve) => call.then(() => resolve({ remove })));
          p.remove = async () => {
            console.warn(`Using addListener() without 'await' is deprecated.`);
            await remove();
          };
          return p;
        };
        const proxy = new Proxy({}, {
          get(_, prop) {
            switch (prop) {
              // https://github.com/facebook/react/issues/20030
              case "$$typeof":
                return void 0;
              case "toJSON":
                return () => ({});
              case "addListener":
                return pluginHeader ? addListenerNative : addListener;
              case "removeListener":
                return removeListener;
              default:
                return createPluginMethodWrapper(prop);
            }
          }
        });
        Plugins[pluginName] = proxy;
        registeredPlugins.set(pluginName, {
          name: pluginName,
          proxy,
          platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
        });
        return proxy;
      };
      if (!cap.convertFileSrc) {
        cap.convertFileSrc = (filePath) => filePath;
      }
      cap.getPlatform = getPlatform;
      cap.handleError = handleError;
      cap.isNativePlatform = isNativePlatform;
      cap.isPluginAvailable = isPluginAvailable;
      cap.registerPlugin = registerPlugin2;
      cap.Exception = CapacitorException;
      cap.DEBUG = !!cap.DEBUG;
      cap.isLoggingEnabled = !!cap.isLoggingEnabled;
      return cap;
    };
    initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
    Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
    registerPlugin = Capacitor.registerPlugin;
    WebPlugin = class {
      constructor() {
        this.listeners = {};
        this.retainedEventArguments = {};
        this.windowListeners = {};
      }
      addListener(eventName, listenerFunc) {
        let firstListener = false;
        const listeners = this.listeners[eventName];
        if (!listeners) {
          this.listeners[eventName] = [];
          firstListener = true;
        }
        this.listeners[eventName].push(listenerFunc);
        const windowListener = this.windowListeners[eventName];
        if (windowListener && !windowListener.registered) {
          this.addWindowListener(windowListener);
        }
        if (firstListener) {
          this.sendRetainedArgumentsForEvent(eventName);
        }
        const remove = async () => this.removeListener(eventName, listenerFunc);
        const p = Promise.resolve({ remove });
        return p;
      }
      async removeAllListeners() {
        this.listeners = {};
        for (const listener in this.windowListeners) {
          this.removeWindowListener(this.windowListeners[listener]);
        }
        this.windowListeners = {};
      }
      notifyListeners(eventName, data, retainUntilConsumed) {
        const listeners = this.listeners[eventName];
        if (!listeners) {
          if (retainUntilConsumed) {
            let args = this.retainedEventArguments[eventName];
            if (!args) {
              args = [];
            }
            args.push(data);
            this.retainedEventArguments[eventName] = args;
          }
          return;
        }
        listeners.forEach((listener) => listener(data));
      }
      hasListeners(eventName) {
        var _a;
        return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
      }
      registerWindowListener(windowEventName, pluginEventName) {
        this.windowListeners[pluginEventName] = {
          registered: false,
          windowEventName,
          pluginEventName,
          handler: (event) => {
            this.notifyListeners(pluginEventName, event);
          }
        };
      }
      unimplemented(msg = "not implemented") {
        return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
      }
      unavailable(msg = "not available") {
        return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
      }
      async removeListener(eventName, listenerFunc) {
        const listeners = this.listeners[eventName];
        if (!listeners) {
          return;
        }
        const index = listeners.indexOf(listenerFunc);
        if (index !== -1) {
          this.listeners[eventName].splice(index, 1);
        }
        if (!this.listeners[eventName].length) {
          this.removeWindowListener(this.windowListeners[eventName]);
        }
      }
      addWindowListener(handle) {
        window.addEventListener(handle.windowEventName, handle.handler);
        handle.registered = true;
      }
      removeWindowListener(handle) {
        if (!handle) {
          return;
        }
        window.removeEventListener(handle.windowEventName, handle.handler);
        handle.registered = false;
      }
      sendRetainedArgumentsForEvent(eventName) {
        const args = this.retainedEventArguments[eventName];
        if (!args) {
          return;
        }
        delete this.retainedEventArguments[eventName];
        args.forEach((arg) => {
          this.notifyListeners(eventName, arg);
        });
      }
    };
    encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
    decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
    CapacitorCookiesPluginWeb = class extends WebPlugin {
      async getCookies() {
        const cookies = document.cookie;
        const cookieMap = {};
        cookies.split(";").forEach((cookie) => {
          if (cookie.length <= 0)
            return;
          let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
          key = decode(key).trim();
          value = decode(value).trim();
          cookieMap[key] = value;
        });
        return cookieMap;
      }
      async setCookie(options) {
        try {
          const encodedKey = encode(options.key);
          const encodedValue = encode(options.value);
          const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
          const path = (options.path || "/").replace("path=", "");
          const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
          document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
        } catch (error) {
          return Promise.reject(error);
        }
      }
      async deleteCookie(options) {
        try {
          document.cookie = `${options.key}=; Max-Age=0`;
        } catch (error) {
          return Promise.reject(error);
        }
      }
      async clearCookies() {
        try {
          const cookies = document.cookie.split(";") || [];
          for (const cookie of cookies) {
            document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
          }
        } catch (error) {
          return Promise.reject(error);
        }
      }
      async clearAllCookies() {
        try {
          await this.clearCookies();
        } catch (error) {
          return Promise.reject(error);
        }
      }
    };
    CapacitorCookies = registerPlugin("CapacitorCookies", {
      web: () => new CapacitorCookiesPluginWeb()
    });
    readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result;
        resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(blob);
    });
    normalizeHttpHeaders = (headers = {}) => {
      const originalKeys = Object.keys(headers);
      const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
      const normalized = loweredKeys.reduce((acc, key, index) => {
        acc[key] = headers[originalKeys[index]];
        return acc;
      }, {});
      return normalized;
    };
    buildUrlParams = (params, shouldEncode = true) => {
      if (!params)
        return null;
      const output = Object.entries(params).reduce((accumulator, entry) => {
        const [key, value] = entry;
        let encodedValue;
        let item;
        if (Array.isArray(value)) {
          item = "";
          value.forEach((str) => {
            encodedValue = shouldEncode ? encodeURIComponent(str) : str;
            item += `${key}=${encodedValue}&`;
          });
          item.slice(0, -1);
        } else {
          encodedValue = shouldEncode ? encodeURIComponent(value) : value;
          item = `${key}=${encodedValue}`;
        }
        return `${accumulator}&${item}`;
      }, "");
      return output.substr(1);
    };
    buildRequestInit = (options, extra = {}) => {
      const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
      const headers = normalizeHttpHeaders(options.headers);
      const type = headers["content-type"] || "";
      if (typeof options.data === "string") {
        output.body = options.data;
      } else if (type.includes("application/x-www-form-urlencoded")) {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(options.data || {})) {
          params.set(key, value);
        }
        output.body = params.toString();
      } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
        const form = new FormData();
        if (options.data instanceof FormData) {
          options.data.forEach((value, key) => {
            form.append(key, value);
          });
        } else {
          for (const key of Object.keys(options.data)) {
            form.append(key, options.data[key]);
          }
        }
        output.body = form;
        const headers2 = new Headers(output.headers);
        headers2.delete("content-type");
        output.headers = headers2;
      } else if (type.includes("application/json") || typeof options.data === "object") {
        output.body = JSON.stringify(options.data);
      }
      return output;
    };
    CapacitorHttpPluginWeb = class extends WebPlugin {
      /**
       * Perform an Http request given a set of options
       * @param options Options to build the HTTP request
       */
      async request(options) {
        const requestInit = buildRequestInit(options, options.webFetchExtra);
        const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
        const url = urlParams ? `${options.url}?${urlParams}` : options.url;
        const response = await fetch(url, requestInit);
        const contentType = response.headers.get("content-type") || "";
        let { responseType = "text" } = response.ok ? options : {};
        if (contentType.includes("application/json")) {
          responseType = "json";
        }
        let data;
        let blob;
        switch (responseType) {
          case "arraybuffer":
          case "blob":
            blob = await response.blob();
            data = await readBlobAsBase64(blob);
            break;
          case "json":
            data = await response.json();
            break;
          case "document":
          case "text":
          default:
            data = await response.text();
        }
        const headers = {};
        response.headers.forEach((value, key) => {
          headers[key] = value;
        });
        return {
          data,
          headers,
          status: response.status,
          url: response.url
        };
      }
      /**
       * Perform an Http GET request given a set of options
       * @param options Options to build the HTTP request
       */
      async get(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
      }
      /**
       * Perform an Http POST request given a set of options
       * @param options Options to build the HTTP request
       */
      async post(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
      }
      /**
       * Perform an Http PUT request given a set of options
       * @param options Options to build the HTTP request
       */
      async put(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
      }
      /**
       * Perform an Http PATCH request given a set of options
       * @param options Options to build the HTTP request
       */
      async patch(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
      }
      /**
       * Perform an Http DELETE request given a set of options
       * @param options Options to build the HTTP request
       */
      async delete(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
      }
    };
    CapacitorHttp = registerPlugin("CapacitorHttp", {
      web: () => new CapacitorHttpPluginWeb()
    });
    (function(SystemBarsStyle2) {
      SystemBarsStyle2["Dark"] = "DARK";
      SystemBarsStyle2["Light"] = "LIGHT";
      SystemBarsStyle2["Default"] = "DEFAULT";
    })(SystemBarsStyle || (SystemBarsStyle = {}));
    (function(SystemBarType2) {
      SystemBarType2["StatusBar"] = "StatusBar";
      SystemBarType2["NavigationBar"] = "NavigationBar";
    })(SystemBarType || (SystemBarType = {}));
    SystemBarsPluginWeb = class extends WebPlugin {
      async setStyle() {
        this.unavailable("not available for web");
      }
      async setAnimation() {
        this.unavailable("not available for web");
      }
      async show() {
        this.unavailable("not available for web");
      }
      async hide() {
        this.unavailable("not available for web");
      }
    };
    SystemBars = registerPlugin("SystemBars", {
      web: () => new SystemBarsPluginWeb()
    });
  }
});

// node_modules/@capacitor/local-notifications/dist/esm/definitions.js
var Weekday;
var init_definitions = __esm({
  "node_modules/@capacitor/local-notifications/dist/esm/definitions.js"() {
    (function(Weekday2) {
      Weekday2[Weekday2["Sunday"] = 1] = "Sunday";
      Weekday2[Weekday2["Monday"] = 2] = "Monday";
      Weekday2[Weekday2["Tuesday"] = 3] = "Tuesday";
      Weekday2[Weekday2["Wednesday"] = 4] = "Wednesday";
      Weekday2[Weekday2["Thursday"] = 5] = "Thursday";
      Weekday2[Weekday2["Friday"] = 6] = "Friday";
      Weekday2[Weekday2["Saturday"] = 7] = "Saturday";
    })(Weekday || (Weekday = {}));
  }
});

// node_modules/@capacitor/local-notifications/dist/esm/web.js
var web_exports = {};
__export(web_exports, {
  LocalNotificationsWeb: () => LocalNotificationsWeb
});
var LocalNotificationsWeb;
var init_web = __esm({
  "node_modules/@capacitor/local-notifications/dist/esm/web.js"() {
    init_dist();
    LocalNotificationsWeb = class extends WebPlugin {
      constructor() {
        super(...arguments);
        this.pending = [];
        this.deliveredNotifications = [];
        this.hasNotificationSupport = () => {
          if (!("Notification" in window) || !Notification.requestPermission) {
            return false;
          }
          if (Notification.permission !== "granted") {
            try {
              new Notification("");
            } catch (e) {
              if (e instanceof Error && e.name === "TypeError") {
                return false;
              }
            }
          }
          return true;
        };
      }
      async getDeliveredNotifications() {
        const deliveredSchemas = [];
        for (const notification of this.deliveredNotifications) {
          const deliveredSchema = {
            title: notification.title,
            id: parseInt(notification.tag),
            body: notification.body
          };
          deliveredSchemas.push(deliveredSchema);
        }
        return {
          notifications: deliveredSchemas
        };
      }
      async removeDeliveredNotifications(delivered) {
        for (const toRemove of delivered.notifications) {
          const found = this.deliveredNotifications.find((n) => n.tag === String(toRemove.id));
          found === null || found === void 0 ? void 0 : found.close();
          this.deliveredNotifications = this.deliveredNotifications.filter(() => !found);
        }
      }
      async removeDeliveredNotificationsById(options) {
        for (const id of options.ids) {
          const found = this.deliveredNotifications.find((n) => n.tag === String(id));
          found === null || found === void 0 ? void 0 : found.close();
          this.deliveredNotifications = this.deliveredNotifications.filter((n) => n !== found);
        }
      }
      async removeAllDeliveredNotifications() {
        for (const notification of this.deliveredNotifications) {
          notification.close();
        }
        this.deliveredNotifications = [];
      }
      async getByIds(options) {
        const ids = options.ids.map((id) => String(id));
        const scheduled = this.pending.filter((n) => ids.includes(String(n.id)));
        const delivered = this.deliveredNotifications.filter((n) => ids.includes(n.tag)).map((n) => this.deliveredToSchema(n));
        return { notifications: [...scheduled, ...delivered] };
      }
      async getAll(options) {
        const scheduled = [...this.pending];
        const delivered = this.deliveredNotifications.map((n) => this.deliveredToSchema(n));
        if ((options === null || options === void 0 ? void 0 : options.state) === "SCHEDULED") {
          return { notifications: scheduled };
        }
        if ((options === null || options === void 0 ? void 0 : options.state) === "TRIGGERED") {
          return { notifications: delivered };
        }
        return { notifications: [...scheduled, ...delivered] };
      }
      deliveredToSchema(notification) {
        return {
          title: notification.title,
          id: parseInt(notification.tag),
          body: notification.body
        };
      }
      async createChannel() {
        throw this.unimplemented("Not implemented on web.");
      }
      async deleteChannel() {
        throw this.unimplemented("Not implemented on web.");
      }
      async listChannels() {
        throw this.unimplemented("Not implemented on web.");
      }
      async schedule(options) {
        if (!this.hasNotificationSupport()) {
          throw this.unavailable("Notifications not supported in this browser.");
        }
        for (const notification of options.notifications) {
          this.sendNotification(notification);
        }
        return {
          notifications: options.notifications.map((notification) => ({
            id: notification.id
          }))
        };
      }
      async update(options) {
        if (!this.hasNotificationSupport()) {
          throw this.unavailable("Notifications not supported in this browser.");
        }
        const updated = [];
        for (const notification of options.notifications) {
          const index = this.pending.findIndex((n) => n.id === notification.id);
          if (index === -1) {
            continue;
          }
          this.pending.splice(index, 1);
          this.sendNotification(notification);
          updated.push(notification);
        }
        return {
          notifications: updated.map((notification) => ({ id: notification.id }))
        };
      }
      async getPending() {
        return {
          notifications: this.pending
        };
      }
      async cancelAll() {
        this.pending = [];
      }
      async registerActionTypes() {
        throw this.unimplemented("Not implemented on web.");
      }
      async cancel(pending) {
        this.pending = this.pending.filter((notification) => !pending.notifications.find((n) => n.id === notification.id));
      }
      async areEnabled() {
        const { display } = await this.checkPermissions();
        return {
          value: display === "granted"
        };
      }
      async changeExactNotificationSetting() {
        throw this.unimplemented("Not implemented on web.");
      }
      async checkExactNotificationSetting() {
        throw this.unimplemented("Not implemented on web.");
      }
      async requestPermissions() {
        if (!this.hasNotificationSupport()) {
          throw this.unavailable("Notifications not supported in this browser.");
        }
        const display = this.transformNotificationPermission(await Notification.requestPermission());
        return { display };
      }
      async checkPermissions() {
        if (!this.hasNotificationSupport()) {
          throw this.unavailable("Notifications not supported in this browser.");
        }
        const display = this.transformNotificationPermission(Notification.permission);
        return { display };
      }
      transformNotificationPermission(permission) {
        switch (permission) {
          case "granted":
            return "granted";
          case "denied":
            return "denied";
          default:
            return "prompt";
        }
      }
      sendPending() {
        var _a;
        const toRemove = [];
        const now = (/* @__PURE__ */ new Date()).getTime();
        for (const notification of this.pending) {
          if (((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) && notification.schedule.at.getTime() <= now) {
            this.buildNotification(notification);
            toRemove.push(notification);
          }
        }
        this.pending = this.pending.filter((notification) => !toRemove.find((n) => n === notification));
      }
      sendNotification(notification) {
        var _a;
        if ((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) {
          const diff = notification.schedule.at.getTime() - (/* @__PURE__ */ new Date()).getTime();
          this.pending.push(notification);
          setTimeout(() => {
            this.sendPending();
          }, diff);
          return;
        }
        this.buildNotification(notification);
      }
      buildNotification(notification) {
        const localNotification = new Notification(notification.title, {
          body: notification.body,
          tag: String(notification.id)
        });
        localNotification.addEventListener("click", this.onClick.bind(this, notification), false);
        localNotification.addEventListener("show", this.onShow.bind(this, notification), false);
        localNotification.addEventListener("close", () => {
          this.deliveredNotifications = this.deliveredNotifications.filter(() => !this);
        }, false);
        this.deliveredNotifications.push(localNotification);
        return localNotification;
      }
      onClick(notification) {
        const data = {
          actionId: "tap",
          notification
        };
        this.notifyListeners("localNotificationActionPerformed", data);
      }
      onShow(notification) {
        this.notifyListeners("localNotificationReceived", notification);
      }
    };
  }
});

// node_modules/@capacitor/local-notifications/dist/esm/index.js
var LocalNotifications;
var init_esm = __esm({
  "node_modules/@capacitor/local-notifications/dist/esm/index.js"() {
    init_dist();
    init_definitions();
    LocalNotifications = registerPlugin("LocalNotifications", {
      web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.LocalNotificationsWeb())
    });
  }
});

// www/script.js
var require_script = __commonJS({
  "www/script.js"() {
    init_esm();
    var mydayUserNameKey = "myday_user_name";
    function setupUserName() {
      let savedName = (localStorage.getItem(mydayUserNameKey) || "").trim();
      if (!savedName) {
        savedName = (prompt("Welcome to MyDay! What is your name?") || "").trim();
        if (savedName) localStorage.setItem(mydayUserNameKey, savedName);
      }
      let welcomeHeading = document.getElementById("welcomeName");
      if (welcomeHeading && savedName) {
        welcomeHeading.textContent = `Welcome, ${savedName}! \u{1F49C}`;
      }
      const welcome = document.getElementById("welcomeName");
      const nameDisplay = document.getElementById("userNameDisplay");
      if (welcome) welcome.textContent = savedName ? `Welcome, ${savedName}! \u{1F49C}` : "Welcome to MyDay! \u{1F49C}";
      if (nameDisplay) nameDisplay.textContent = savedName ? `Hi, ${savedName} \u{1F337}` : "Your little daily space \u{1F49C}";
    }
    setupUserName();
    var tasks = JSON.parse(localStorage.getItem("myday_tasks")) || [];
    var studies = JSON.parse(localStorage.getItem("myday_studies")) || [];
    var expenses = JSON.parse(localStorage.getItem("myday_expenses")) || [];
    var reminders = JSON.parse(localStorage.getItem("myday_reminders")) || [];
    var habits = JSON.parse(localStorage.getItem("myday_habits")) || [];
    function saveData() {
      localStorage.setItem("myday_tasks", JSON.stringify(tasks));
      localStorage.setItem("myday_studies", JSON.stringify(studies));
      localStorage.setItem("myday_expenses", JSON.stringify(expenses));
      localStorage.setItem("myday_reminders", JSON.stringify(reminders));
      localStorage.setItem("myday_habits", JSON.stringify(habits));
      updateDashboard();
    }
    function showSection(sectionId) {
      document.querySelectorAll(".section").forEach((section) => {
        section.classList.add("hidden");
      });
      document.getElementById(sectionId).classList.remove("hidden");
    }
    function renderTasks() {
      let list = document.getElementById("taskList");
      list.innerHTML = "";
      tasks.forEach((task, index) => {
        let li = document.createElement("li");
        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = typeof task === "string" ? false : task.completed;
        let span = document.createElement("span");
        span.textContent = typeof task === "string" ? task : task.text;
        checkbox.onchange = () => {
          if (typeof tasks[index] === "string") {
            tasks[index] = {
              text: tasks[index],
              completed: checkbox.checked
            };
          } else {
            tasks[index].completed = checkbox.checked;
          }
          saveData();
          renderTasks();
        };
        let del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = () => {
          tasks.splice(index, 1);
          saveData();
          renderTasks();
        };
        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(del);
        list.appendChild(li);
      });
    }
    function addTask() {
      let input = document.getElementById("taskInput");
      if (input.value.trim() === "") return;
      tasks.push({
        text: input.value.trim(),
        completed: false
      });
      saveData();
      renderTasks();
      input.value = "";
    }
    function renderStudies() {
      let list = document.getElementById("studyList");
      list.innerHTML = "";
      studies.forEach((study, index) => {
        let li = document.createElement("li");
        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = study.completed || false;
        let span = document.createElement("span");
        span.textContent = study.subject + " - " + study.time;
        checkbox.onchange = () => {
          study.completed = checkbox.checked;
          saveData();
          renderStudies();
        };
        let del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = () => {
          studies.splice(index, 1);
          saveData();
          renderStudies();
        };
        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(del);
        list.appendChild(li);
      });
    }
    function addStudy() {
      let subject = document.getElementById("subjectInput");
      let time = document.getElementById("studyTime");
      if (subject.value.trim() === "") return;
      studies.push({
        subject: subject.value.trim(),
        time: time.value || "Time not selected"
      });
      saveData();
      renderStudies();
      subject.value = "";
      time.value = "";
    }
    function renderExpenses() {
      let list = document.getElementById("expenseList");
      list.innerHTML = "";
      let total = 0;
      expenses.forEach((expense, index) => {
        total += expense.amount;
        let li = document.createElement("li");
        li.textContent = expense.name + " - \u20B9" + expense.amount;
        let del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = () => {
          expenses.splice(index, 1);
          saveData();
          renderExpenses();
        };
        li.appendChild(del);
        list.appendChild(li);
      });
      document.getElementById("totalExpense").textContent = total;
    }
    function addExpense() {
      let name = document.getElementById("expenseName");
      let amount = document.getElementById("expenseAmount");
      if (name.value.trim() === "" || amount.value === "" || !Number.isFinite(Number(amount.value)) || Number(amount.value) <= 0) return;
      expenses.push({
        name: name.value.trim(),
        amount: Number(amount.value)
      });
      saveData();
      renderExpenses();
      name.value = "";
      amount.value = "";
    }
    function renderReminders() {
      let list = document.getElementById("reminderList");
      list.innerHTML = "";
      reminders.forEach((reminder, index) => {
        let li = document.createElement("li");
        li.textContent = reminder.name + " - " + new Date(reminder.date).toLocaleString();
        let del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = async () => {
          try {
            if (reminder.notificationId && LocalNotifications) {
              await LocalNotifications.cancel({
                notifications: [{ id: reminder.notificationId }]
              });
            }
            reminders.splice(index, 1);
            saveData();
            renderReminders();
          } catch (error) {
            console.error("Cancel error:", error);
            alert("Could not cancel notification.");
          }
        };
        li.appendChild(del);
        list.appendChild(li);
      });
    }
    async function addReminder() {
      const input = document.getElementById("reminderInput");
      const date = document.getElementById("reminderDate");
      if (!input.value.trim() || !date.value) {
        alert("Please enter a reminder name and date/time.");
        return;
      }
      const reminderTime = new Date(date.value);
      if (!Number.isFinite(reminderTime.getTime()) || reminderTime <= /* @__PURE__ */ new Date()) {
        alert("Please choose a future date and time.");
        return;
      }
      try {
        const permission = await LocalNotifications.requestPermissions();
        if (permission.display !== "granted") {
          alert("Please allow notifications for MyDay.");
          return;
        }
        const notificationId = Date.now() % 2147483647;
        await LocalNotifications.schedule({
          notifications: [{
            title: "MyDay Reminder \u{1F49C}",
            body: input.value.trim(),
            id: notificationId,
            schedule: {
              at: reminderTime,
              allowWhileIdle: true
            }
          }]
        });
        reminders.push({
          name: input.value.trim(),
          date: date.value,
          notificationId
        });
        saveData();
        renderReminders();
        input.value = "";
        date.value = "";
        alert("Reminder and notification scheduled! \u{1F49C}");
      } catch (error) {
        console.error("Reminder error:", error);
        alert("Could not schedule reminder. Please try again.");
      }
    }
    function renderHabits() {
      let list = document.getElementById("habitList");
      list.innerHTML = "";
      habits.forEach((habit, index) => {
        let li = document.createElement("li");
        let check = document.createElement("input");
        check.type = "checkbox";
        check.checked = habit.completed;
        check.onchange = () => {
          habits[index].completed = check.checked;
          saveData();
        };
        li.appendChild(check);
        li.append(" " + habit.name);
        let del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = () => {
          habits.splice(index, 1);
          saveData();
          renderHabits();
        };
        li.appendChild(del);
        list.appendChild(li);
      });
    }
    function addHabit() {
      let input = document.getElementById("habitInput");
      if (input.value.trim() === "") return;
      habits.push({
        name: input.value.trim(),
        completed: false
      });
      saveData();
      renderHabits();
      input.value = "";
    }
    renderTasks();
    renderStudies();
    renderExpenses();
    renderReminders();
    renderHabits();
    var diaries = JSON.parse(localStorage.getItem("myday_diaries")) || [];
    document.getElementById("diaryPhoto").addEventListener("change", function() {
      const file = this.files[0];
      const preview = document.getElementById("diaryPhotoPreview");
      preview.innerHTML = "";
      if (file) {
        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        img.style.width = "150px";
        img.style.marginTop = "10px";
        img.style.borderRadius = "12px";
        preview.appendChild(img);
      }
    });
    function saveDiaryData() {
      localStorage.setItem("myday_diaries", JSON.stringify(diaries));
    }
    function renderDiaries() {
      let container = document.getElementById("diaryEntries");
      let search = document.getElementById("diarySearch").value.toLowerCase();
      container.innerHTML = "";
      diaries.forEach((entry, index) => {
        let content = (entry.title + " " + entry.text + " " + entry.mood).toLowerCase();
        if (!content.includes(search)) return;
        let card = document.createElement("div");
        card.style.background = "#fff0f5";
        card.style.padding = "18px";
        card.style.borderRadius = "12px";
        card.style.border = "1px dashed #d99ab5";
        let heading = document.createElement("h3");
        heading.textContent = "\u{1F338} " + entry.title;
        let date = document.createElement("p");
        date.textContent = "\u{1F4C5} " + entry.date;
        let mood = document.createElement("p");
        mood.textContent = "Mood: " + entry.mood;
        let text = document.createElement("p");
        text.textContent = entry.text;
        text.style.whiteSpace = "pre-wrap";
        text.style.margin = "12px 0";
        if (entry.photo) {
          let photo = document.createElement("img");
          photo.src = entry.photo;
          photo.style.width = "100%";
          photo.style.maxWidth = "300px";
          photo.style.borderRadius = "12px";
          photo.style.margin = "10px 0";
          card.appendChild(photo);
        }
        let edit = document.createElement("button");
        edit.textContent = "Edit \u270F\uFE0F";
        edit.onclick = function() {
          let newTitle = prompt("Edit your title", entry.title);
          if (newTitle === null) return;
          let newText = prompt("Edit your diary", entry.text);
          if (newText === null) return;
          if (!newTitle.trim() || !newText.trim()) return;
          entry.title = newTitle.trim();
          entry.text = newText.trim();
          saveDiaryData();
          renderDiaries();
        };
        let del = document.createElement("button");
        del.textContent = "Delete \u{1F5D1}\uFE0F";
        del.style.marginLeft = "8px";
        del.onclick = function() {
          if (confirm("Delete this diary entry?")) {
            diaries.splice(index, 1);
            saveDiaryData();
            renderDiaries();
          }
        };
        card.appendChild(heading);
        card.appendChild(date);
        card.appendChild(mood);
        card.appendChild(text);
        card.appendChild(edit);
        card.appendChild(del);
        container.appendChild(card);
      });
    }
    renderDiaries();
    function updateDashboard() {
      const today = /* @__PURE__ */ new Date();
      document.getElementById("expenseCount").textContent = expenses.length;
      const totalSpent = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
      document.getElementById("expenseAmountTotal").textContent = "\u20B9" + totalSpent;
      document.getElementById("todayDate").textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      });
      document.getElementById("totalTasks").textContent = tasks.length;
      document.getElementById("totalStudies").textContent = studies.length;
      document.getElementById("totalReminders").textContent = reminders.length;
      document.getElementById("totalHabits").textContent = habits.length;
      const completedTasks = tasks.filter((task) => task.completed).length;
      const total = tasks.length;
      const progress = total === 0 ? 0 : Math.round(completedTasks / total * 100);
      document.getElementById("progressText").textContent = progress + "% Completed";
      document.getElementById("progressBar").style.width = progress + "%";
    }
    var calendarDate = document.getElementById("calendarDate");
    var calendarMessage = document.getElementById("calendarMessage");
    var calendarPlanBox = document.getElementById("calendarPlanBox");
    var calendarPlanInput = document.getElementById("calendarPlanInput");
    var selectedPlanDate = document.getElementById("selectedPlanDate");
    var savedCalendarPlan = document.getElementById("savedCalendarPlan");
    var calendarPlans = JSON.parse(localStorage.getItem("myday_calendarPlans")) || [];
    calendarDate.value = localStorage.getItem("myday_calendarDate") || "";
    calendarDate.addEventListener("change", function() {
      localStorage.setItem("myday_calendarDate", calendarDate.value);
      if (calendarDate.value) {
        openCalendarPlan();
      }
      renderCalendarPlan();
    });
    function openCalendarPlan() {
      if (!calendarDate.value) {
        alert("Please select a date first!");
        return;
      }
      selectedPlanDate.textContent = "Plan for " + calendarDate.value;
      let existing = calendarPlans.find(
        (plan) => plan.date === calendarDate.value
      );
      calendarPlanInput.value = existing ? existing.text : "";
      calendarPlanBox.classList.remove("hidden");
    }
    function renderCalendarPlan() {
      if (!calendarDate.value) {
        calendarMessage.textContent = "Select a date to plan your day.";
        savedCalendarPlan.innerHTML = "";
        return;
      }
      let existing = calendarPlans.find(
        (plan) => plan.date === calendarDate.value
      );
      calendarMessage.textContent = "Select a date to plan your day.";
      savedCalendarPlan.innerHTML = "";
      if (existing) {
        let p = document.createElement("p");
        p.textContent = existing.text;
        savedCalendarPlan.appendChild(p);
      }
    }
    renderCalendarPlan();
    renderDiaries();
    updateDashboard();
    function applyTheme() {
      let theme = localStorage.getItem("myday_theme") || "light";
      document.documentElement.setAttribute("data-theme", theme);
      let button = document.getElementById("themeButton");
      if (button) {
        button.textContent = theme === "dark" ? "\u2600\uFE0F Light Mode" : "\u{1F319} Dark Mode";
      }
    }
    function toggleTheme() {
      let currentTheme = localStorage.getItem("myday_theme") || "light";
      let newTheme = currentTheme === "light" ? "dark" : "light";
      localStorage.setItem("myday_theme", newTheme);
      applyTheme();
    }
    applyTheme();
    window.showSection = showSection;
    window.addTask = addTask;
    window.addStudy = addStudy;
    window.addExpense = addExpense;
    window.addReminder = addReminder;
    window.toggleTheme = toggleTheme;
    window.addHabit = addHabit;
    window.saveDiaryData = saveDiaryData;
    window.renderCalendarPlan = renderCalendarPlan;
  }
});
export default require_script();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
