// The live channel between the show screen, the audience phones and the lights desk.
// A free public MQTT broker over secure WebSockets (no account). ntfy.sh used to do this, but it now
// refuses messages sent from web pages. Needs mqtt.js loaded first (window.mqtt).
//
//   Bus.sub(topic, (text) => ...)          receive messages (a retained one arrives right away)
//   Bus.pub(topic, text, { retain })        send; retain keeps the last one for whoever connects later
//   Bus.onStatus((connected) => ...)
//
// Topics are long random names, like the old ntfy topics: anyone who knows one can read or write it.
(() => {
  const BROKER = window.MB_BROKER || "wss://broker.hivemq.com:8884/mqtt";
  const subs = new Map();      // topic -> [callbacks]
  const statusCbs = [];
  let client = null, connected = false;
  let lastMsg = Date.now(), lastKick = 0;
  const watched = new Map();   // topic -> ms of silence after which we reconnect

  function setStatus(c) { connected = c; statusCbs.forEach((f) => { try { f(c); } catch {} }); }

  function ensure() {
    if (client || !window.mqtt) return client;
    client = window.mqtt.connect(BROKER, {
      clientId: "mb-" + Math.random().toString(36).slice(2, 12),
      clean: true, keepalive: 30, reconnectPeriod: 2000, connectTimeout: 10000,
    });
    client.on("connect", () => {
      setStatus(true);
      // (Re)subscribe everything; retained messages are delivered again on each subscribe.
      for (const t of subs.keys()) client.subscribe(t, { qos: 1 });
    });
    client.on("close", () => setStatus(false));
    client.on("offline", () => setStatus(false));
    client.on("error", () => {});
    client.on("message", (topic, payload) => {
      lastMsg = Date.now();
      const text = payload.toString();
      (subs.get(topic) || []).forEach((f) => { try { f(text); } catch {} });
    });
    return client;
  }

  // Phones drop the connection when the screen locks or the app is switched, sometimes without noticing.
  // Start a fresh connection (subscriptions are kept and re-sent) when that's likely.
  function kick(force) {
    if (!client || Date.now() - lastKick < 5000) return;
    if (!force && connected) return;
    lastKick = Date.now(); lastMsg = Date.now();
    const old = client; client = null; connected = false;
    try { old.end(true); } catch {}
    ensure();
  }
  const wake = () => { if (document.visibilityState === "visible") kick(false); };
  document.addEventListener("visibilitychange", wake);
  addEventListener("pageshow", wake);
  addEventListener("online", () => kick(true));
  setInterval(() => {
    if (document.visibilityState !== "visible" || !watched.size) return;
    const limit = Math.min(...watched.values());
    if (Date.now() - lastMsg > limit) kick(true);
  }, 3000);

  window.Bus = {
    sub(topic, cb) {
      const list = subs.get(topic) || [];
      list.push(cb); subs.set(topic, list);
      const c = ensure();
      if (c && connected && list.length === 1) c.subscribe(topic, { qos: 1 });
      return () => { const l = subs.get(topic) || []; const i = l.indexOf(cb); if (i >= 0) l.splice(i, 1); };
    },
    pub(topic, text, opts = {}) {
      const c = ensure();
      return new Promise((resolve, reject) => {
        if (!c) return reject(new Error("no mqtt"));
        // Queued while reconnecting; QoS 1 waits for the broker's acknowledgement.
        c.publish(topic, text, { qos: 1, retain: !!opts.retain }, (err) => (err ? reject(err) : resolve()));
      });
    },
    onStatus(cb) { statusCbs.push(cb); ensure(); cb(connected); },
    // The sender repeats this topic every few seconds; silence longer than ms means a dead connection.
    watch(topic, ms) { watched.set(topic, ms); },
    get connected() { return connected; },
  };
})();
