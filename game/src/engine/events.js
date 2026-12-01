// events.js — EMBERFALL's tiny event bus: sim systems emit named facts
// ('gather', 'craft', 'stoke', 'death'...) and the journal, sounds,
// achievements and toasts subscribe. It is stored on state.events so the
// pre-written systems that expect a guarded state.events find a real one.
export function createEvents() {
  const handlers = new Map();
  return {
    on(name, fn) {
      if (!handlers.has(name)) handlers.set(name, []);
      handlers.get(name).push(fn);
      return () => this.off(name, fn);
    },
    off(name, fn) {
      const list = handlers.get(name);
      if (!list) return;
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
    },
    emit(name, detail) {
      const list = handlers.get(name);
      if (!list) return;
      for (const fn of [...list]) { try { fn(detail || {}); } catch { /* a listener must not kill the sim */ } }
    },
  };
}
