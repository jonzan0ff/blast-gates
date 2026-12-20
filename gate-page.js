// Extra script for every gate's web page. Loaded by
// web_server: js_include. Works on the ESPHome version 2 page, which otherwise
// sorts rows by name and leaves a button's State cell blank.
//   - Vacuum is the first row, then Open Angle and Closed Angle, then the four
//     nudge buttons, then everything else in the page's usual order.
//   - The four nudge buttons show the angle the gate is at in their State cell:
//     Open Angle while open, Closed Angle while closed, 90 while the
//     middle-position lock is on.
// If an ESPHome update changes the page and this stops working, the page still
// works as before; it just loses these two extras.
(function () {
  const NUDGE = ["Angle +1°", "Angle +5°", "Angle -1°", "Angle -5°"];
  const FIRST = ["Vacuum", "Open Angle", "Closed Angle", ...NUDGE];

  function table() {
    const app = document.querySelector("esp-app");
    return app && app.shadowRoot && app.shadowRoot.querySelector("esp-entity-table");
  }

  function apply() {
    const t = table();
    if (!t || !t.entities || !t.entities.length) return;
    const e = t.entities;
    const by = (n) => e.find((x) => x.name === n);
    const gate = by("Gate"), lock = by("Lock Servo in Middle Position");
    const open = by("Open Angle"), closed = by("Closed Angle");
    let angle = "";
    if (lock && lock.value === true) angle = "90 °";
    else if (gate && open && closed) angle = (gate.value === true ? open : closed).state;
    let changed = false;
    for (const n of NUDGE) {
      const b = by(n);
      if (b && b.state !== angle) { b.state = angle; changed = true; }
    }
    const rank = (x) => { const i = FIRST.indexOf(x.name); return i < 0 ? FIRST.length : i; };
    const sorted = e.slice().sort((a, c) => rank(a) - rank(c) || (a.name < c.name ? -1 : a.name > c.name ? 1 : 0));
    if (sorted.some((x, i) => x !== e[i])) { e.splice(0, e.length, ...sorted); changed = true; }
    if (changed) t.requestUpdate();
  }

  let hooked = false;
  function hook() {
    if (!hooked && window.source) {
      // After the page's own handler has applied the event.
      window.source.addEventListener("state", () => setTimeout(apply, 0));
      hooked = true;
    }
    apply();
  }
  setInterval(hook, 1000);
  hook();
})();
