/* Core Media: group videos by client, using the client name written in each title. */
(function () {
  "use strict";
  // Same client typed in more than one language.
  const ALIASES = { arkid: "اركيد" };

  // "حل أسئلة ... | د. أحمد السنباوي" names the client last; "د محمد شوقي14" is client + number.
  const clientOf = (title) => {
    const text = String(title || "").trim();
    const parts = text.split("|").map((part) => part.trim()).filter(Boolean);
    const name = parts.length > 1 ? parts[parts.length - 1] : text.replace(/[\s\d\u0660-\u0669]+$/u, "");
    const label = name.replace(/\s+/g, " ").trim() || text;
    return ALIASES[label.toLowerCase()] || label;
  };

  // Ignore spacing, dots and common Arabic spelling variants when matching names.
  const keyOf = (name) => String(name || "").toLowerCase()
    .replace(/[\s.\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

  // Returns clients in order of first appearance, each with its own items kept together.
  const group = (items, titleOf) => {
    const clients = new Map();
    for (const item of items) {
      const label = clientOf(titleOf(item));
      const key = keyOf(label);
      if (!clients.has(key)) clients.set(key, { key, label, items: [] });
      const client = clients.get(key);
      // "د محمد شوقي" reads better than "د محمدشوقي".
      if (label.split(" ").length > client.label.split(" ").length) client.label = label;
      client.items.push(item);
    }
    return [...clients.values()];
  };

  window.cmClients = Object.freeze({ clientOf, keyOf, group });
})();
