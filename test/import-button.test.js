// "Import to CookNest" button (IMPORT_BUTTON): replies to a shared reel carry a button to
// cooknest.app/save?url=<reel>, which opens the app and imports it.
const test = require("node:test");
const assert = require("node:assert/strict");
const messages = require("../src/messages");
const { toInstagramMessage } = require("../src/sender");
const { recipeLinkOf } = require("../src/detect");
const { InstagramAPI } = require("../src/instagram-api");
const { makeHarness } = require("./helpers");

const CARLES = "807294632236014";
const OTHER = "555000111";
const REEL = "https://www.instagram.com/reel/DgYbY2eOlgO/";
const SAVE = "https://cooknest.app/save?url=https%3A%2F%2Fwww.instagram.com%2Freel%2FDgYbY2eOlgO%2F";

const emojis = (text) => text.match(/\p{Extended_Pictographic}/gu) || [];

function importTexts() {
  const texts = [];
  for (const lang of messages.LANGUAGES) {
    messages.LEVEL1_IMPORT[lang].forEach((template, i) => {
      texts.push({ id: `level1_import.${lang}.${i}.name`, lang, text: template(messages.GREETINGS[lang]("Marta")) });
      texts.push({ id: `level1_import.${lang}.${i}`, lang, text: template(messages.GREETINGS[lang](null)) });
    });
    messages.LEVEL2_IMPORT[lang].forEach((text, i) => texts.push({ id: `level2_import.${lang}.${i}`, lang, text }));
  }
  return texts;
}

// --- texts ---

test("import texts: one per plain variant, so the rotation index is shared", () => {
  for (const lang of messages.LANGUAGES) {
    assert.equal(messages.LEVEL1_IMPORT[lang].length, messages.LEVEL1[lang].length, lang);
    assert.equal(messages.LEVEL2_IMPORT[lang].length, messages.LEVEL2[lang].length, lang);
  }
});

test("import texts: tone rules, recetario, they talk about the button, fit a button template", () => {
  const button = { es: /botón/, ca: /botó/, en: /button/ };
  for (const { id, lang, text } of importTexts()) {
    assert.ok(!text.includes("⚠"), id);
    assert.ok(!/por aqu[ií] no/i.test(text), id);
    assert.ok(!text.includes("—") && !text.includes("–"), id);
    assert.ok(emojis(text).length <= 2, id);
    assert.ok((text.match(/🐥/gu) || []).length <= 1, id);
    assert.ok(!/libro de recetas|llibre de receptes/i.test(text), id);
    assert.match(text, button[lang], id);
    assert.ok(Buffer.byteLength(text, "utf8") <= 640, id);
  }
});

test("button titles fit Instagram's 20 characters", () => {
  for (const lang of messages.LANGUAGES) {
    assert.ok(Array.from(messages.IMPORT_BUTTON_TITLES[lang]).length <= 20, lang);
  }
  assert.equal(messages.IMPORT_BUTTON_TITLES.es, "Importar a CookNest");
});

test("importLinkOf: cooknest.app/save with the link encoded as the apps do (RFC 3986)", () => {
  assert.equal(messages.importLinkOf(REEL), SAVE);
  assert.equal(
    messages.importLinkOf("https://www.tiktok.com/@a/video/1?x=(1)!"),
    "https://cooknest.app/save?url=https%3A%2F%2Fwww.tiktok.com%2F%40a%2Fvideo%2F1%3Fx%3D%281%29%21"
  );
});

test("level 1 with a link: video, then the import text with the button and the quick replies", () => {
  const built = messages.buildMessages("level1", { lang: "ca", variant: 0, firstName: "Carles", publicBaseUrl: "https://bot.test", importUrl: SAVE });
  assert.equal(built.length, 2);
  assert.deepEqual(built[0], { video: "https://bot.test/media/tutorial-instagram-ca.mp4" });
  assert.equal(built[1].text, messages.LEVEL1_IMPORT.ca[0]("Hola, Carles!"));
  assert.deepEqual(built[1].button, { title: "Importa a CookNest", url: SAVE });
  assert.deepEqual(built[1].quickReplies.map((q) => q.payload), ["WORKS|ca", "NO_ICON|ca", "NO_APP|ca"]);
});

test("level 2 with a link: the short import line with the button", () => {
  const built = messages.buildMessages("level2", { lang: "es", variant: 2, importUrl: SAVE });
  assert.deepEqual(built, [{ text: messages.LEVEL2_IMPORT.es[2], button: { title: "Importar a CookNest", url: SAVE } }]);
});

test("without a link, and for the quick reply answers, the messages are exactly as before", () => {
  const plain = messages.buildMessages("level1", { lang: "es", variant: 1, firstName: "Ana", publicBaseUrl: "https://bot.test" });
  assert.equal(plain[1].text, messages.LEVEL1.es[1]("¡Hola, Ana!"));
  assert.equal(plain[1].button, undefined);
  assert.deepEqual(messages.buildMessages("level2", { lang: "en", variant: 3, importUrl: null }), [{ text: messages.LEVEL2.en[3] }]);
  assert.deepEqual(messages.buildMessages("NO_APP", { lang: "es", variant: 0, importUrl: SAVE }), [{ text: messages.ANSWERS.NO_APP.es[0] }]);
});

// --- Instagram shape ---

test("a message with a button is a button template; quick replies stay on it", () => {
  const [, message] = messages.buildMessages("level1", { lang: "es", variant: 0, firstName: null, publicBaseUrl: "https://bot.test", importUrl: SAVE });
  const ig = toInstagramMessage(message);
  assert.deepEqual(ig.attachment, {
    type: "template",
    payload: {
      template_type: "button",
      text: message.text,
      buttons: [{ type: "web_url", url: SAVE, title: "Importar a CookNest" }],
    },
  });
  assert.equal(ig.text, undefined);
  assert.equal(ig.quick_replies.length, 3);
  assert.deepEqual(toInstagramMessage({ text: "Hola" }), { text: "Hola" });
});

// --- links ---

test("recipeLinkOf: the first recipe link of a text, as https", () => {
  assert.equal(recipeLinkOf("mira 😍 https://www.instagram.com/reel/ABC123/?igsh=xyz"), "https://www.instagram.com/reel/ABC123/?igsh=xyz");
  assert.equal(recipeLinkOf("instagram.com/p/ABC123"), "https://instagram.com/p/ABC123");
  assert.equal(recipeLinkOf("https://example.com/x https://vm.tiktok.com/ZMabc/"), "https://vm.tiktok.com/ZMabc/");
  assert.equal(recipeLinkOf("https://www.instagram.com/cooknest.app/"), null);
  assert.equal(recipeLinkOf(""), null);
});

test("getShareLink reads the permalink from Graph `shares`, null without one", async () => {
  const calls = [];
  const api = (data) =>
    new InstagramAPI({
      http: { get: async (url, options) => (calls.push({ url, options }), { data }) },
      tokens: () => ({ getInstagramToken: async () => ({ access_token: "T" }) }),
      notifier: {},
      logger: { log() {}, error() {} },
    });
  assert.equal(await api({ shares: { data: [{ link: REEL }] }, id: "m" }).getShareLink("mid/1"), REEL);
  assert.match(calls[0].url, /\/mid%2F1$/);
  assert.equal(calls[0].options.params.fields, "shares");
  assert.equal(await api({ id: "m" }).getShareLink("m"), null);
  assert.equal(await api({ shares: { data: [] } }).getShareLink("m"), null);
});

// --- responder ---

test("IMPORT_BUTTON=test: the test user's reply carries the button, everyone else's is unchanged", async () => {
  const h = await makeHarness({ testUserIds: [CARLES], importButton: "test", shareLinks: () => REEL });
  await h.reel(CARLES);
  await h.reel(OTHER);
  await h.time.runAll();

  const carles = h.sentTo(CARLES);
  assert.equal(carles.length, 2);
  assert.ok(carles[0].message.video);
  assert.deepEqual(carles[1].message.button, { title: "Importar a CookNest", url: SAVE });
  assert.ok(messages.LEVEL1_IMPORT.es.some((t) => carles[1].message.text === t("¡Hola!")));

  const other = h.sentTo(OTHER);
  assert.equal(other.length, 2);
  assert.equal(other[1].message.button, undefined);
  assert.ok(messages.LEVEL1.es.some((t) => other[1].message.text === t("¡Hola!")));
  // Only the test user's reel was looked up
  assert.deepEqual(h.shareLookups, ["mid.user.1"]);
});

test("IMPORT_BUTTON=off (default): no lookups and the same messages as before", async () => {
  for (const importButton of ["off", undefined, "bogus"]) {
    const h = await makeHarness({ testUserIds: [CARLES], importButton, shareLinks: () => REEL });
    await h.reel(CARLES);
    await h.time.runAll();
    assert.equal(h.sentTo(CARLES)[1].message.button, undefined, String(importButton));
    assert.deepEqual(h.shareLookups, []);
  }
});

test("IMPORT_BUTTON=live: everyone, level 2 too", async () => {
  const h = await makeHarness({ importButton: "live", shareLinks: () => REEL });
  await h.reel(OTHER);
  await h.time.runAll();
  await h.wait(3 * 60 * 60 * 1000); // past the 1 h cooldown, same 30-day cycle: level 2
  await h.reel(OTHER);
  await h.time.runAll();
  const replies = h.repliesTo(OTHER);
  assert.deepEqual(replies.map((d) => d.action.kind), ["level1", "level2"]);
  const last = h.sentTo(OTHER).at(-1).message;
  assert.ok(messages.LEVEL2_IMPORT.es.includes(last.text));
  assert.equal(last.button.url, SAVE);
  assert.equal(replies[1].action.importUrl, SAVE);
});

test("a share Instagram gives no link for, or a failed lookup: the reply goes without the button", async () => {
  for (const shareLinks of [() => null, () => "https://evil.test/reel/x", () => Promise.reject(new Error("Graph down"))]) {
    const h = await makeHarness({ importButton: "live", shareLinks });
    await h.reel(OTHER);
    await h.time.runAll();
    const sent = h.sentTo(OTHER);
    assert.equal(sent.length, 2);
    assert.equal(sent[1].message.button, undefined);
    assert.ok(messages.LEVEL1.es.some((t) => sent[1].message.text === t("¡Hola!")));
  }
});

test("a pasted reel link is used as it is, without asking Graph", async () => {
  const h = await makeHarness({ importButton: "live", shareLinks: () => "https://www.instagram.com/reel/OTHER/" });
  await h.link(OTHER, "https://www.instagram.com/reel/DgYbY2eOlgO/");
  await h.time.runAll();
  assert.equal(h.sentTo(OTHER)[1].message.button.url, SAVE);
  assert.deepEqual(h.shareLookups, []);
});

test("silences stay silences: no lookup when the engine does not reply", async () => {
  const h = await makeHarness({ importButton: "live", shareLinks: () => REEL });
  await h.reel(OTHER);
  await h.time.runAll();
  await h.wait(30 * 1000);
  await h.reel(OTHER); // burst
  await h.time.runAll();
  assert.equal(h.repliesTo(OTHER).length, 1);
  assert.deepEqual(h.shareLookups, ["mid.user.1"]);
});

test("shadow mode: nobody outside TEST_USER_IDS is looked up, even with IMPORT_BUTTON=live", async () => {
  const h = await makeHarness({ replyMode: "shadow", testUserIds: [CARLES], importButton: "live", shareLinks: () => REEL });
  await h.reel(OTHER);
  await h.reel(CARLES);
  await h.time.runAll();
  assert.equal(h.sentTo(OTHER).length, 0);
  assert.equal(h.sentTo(CARLES)[1].message.button.url, SAVE);
  assert.deepEqual(h.shareLookups, ["mid.user.2"]);
});

test("the button never changes a decision: same kinds, reasons and state with it on and off", async () => {
  const script = async (h) => {
    await h.reel(OTHER);
    await h.time.runAll();
    await h.wait(20 * 1000);
    await h.reel(OTHER);
    await h.time.runAll();
    await h.wait(2 * 60 * 60 * 1000);
    await h.link(OTHER, "https://www.instagram.com/p/XYZ/");
    await h.time.runAll();
    await h.wait(2 * 60 * 60 * 1000);
    await h.reel(OTHER);
    await h.time.runAll();
    return h.decisions.map((d) => ({ type: d.action.type, kind: d.action.kind, reason: d.action.reason, update: d.action.update, sent: d.sent }));
  };
  const off = await script(await makeHarness({ importButton: "off" }));
  const on = await script(await makeHarness({ importButton: "live", shareLinks: () => REEL }));
  assert.deepEqual(on, off);
  assert.deepEqual(off.map((d) => d.kind || d.reason), ["level1", "burst", "level2", "level3"]);
});
