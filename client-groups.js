/* Core Media: group videos by client, using the client name written in each title. */
(function () {
  "use strict";
  // Same client typed in more than one language.
  const ALIASES = { arkid: "اركيد" };

  // Titles that people (doctors, teachers) or medical centres go by.
  const PERSON = /^(?:(?:أ\.?\s?)?د|أ|م|دكتور|دكتورة|مستر|مس|أستاذ|أستاذة|مركز|عيادة)[.\s]/u;

  // Splits a video name into its client and its own title.
  // Standard form: "د. محمد شوقي | عنوان الفيديو". Older lectures put the name last,
  // and "د محمد شوقي14" is a client + number with no title yet.
  const parse = (name) => {
    const text = String(name || "").replace(/\s+/g, " ").trim();
    const parts = text.split("|").map((part) => part.trim()).filter(Boolean);
    let client = text.replace(/[\s\d\u0660-\u0669]+$/u, "") || text;
    if (parts.length > 1) {
      // A name is short: "كور ميديا | دكتور وعايز عيادتك تظهر؟" ends with a title, not a doctor.
      const last = parts[parts.length - 1];
      const nameIsLast = !PERSON.test(parts[0]) && PERSON.test(last) && !/[؟?]/.test(last) && last.split(" ").length <= 4;
      client = nameIsLast ? parts.pop() : parts.shift();
    }
    return {
      client: ALIASES[client.toLowerCase()] || client,
      title: text.includes("|") && parts.length ? parts.join(" · ") : "",
    };
  };
  const clientOf = (name) => parse(name).client;

  // Ignore spacing, dots, common Arabic spelling variants and how a person is addressed
  // ("أ. محمود قابيل" and "مستر محمود قابيل" are the same client).
  const HONORIFIC = /^(?:د|أ|م|دكتور|دكتورة|مستر|مس|أستاذ|أستاذة)[.\s]+/u;
  const keyOf = (name) => String(name || "").trim().toLowerCase().replace(HONORIFIC, "")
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

  window.cmClients = Object.freeze({ parse, clientOf, keyOf, group });
})();
