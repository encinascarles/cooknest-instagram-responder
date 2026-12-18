// Every text the bot sends to Instagram users lives in this file, so they can be
// reviewed and edited in one place. Rules: 1-2 sentences, at most 1-2 emojis,
// Cooky 🐥 at most once, no ⚠️, no "por aquí no", no em dashes, Spanish says
// "recetario" (never "libro de recetas"). Quick reply titles: 20 chars max.

const LANGUAGES = ["es", "ca", "en"];
const DEFAULT_LANGUAGE = "es";

const TUTORIAL_URL = "https://cooknest.app/tutorial";
const APP_URL = "https://cooknest.app";
// Instagram share tutorial (the in-app tutorial clips with captions), one per language
const TUTORIAL_VIDEO_PATHS = {
  es: "/media/tutorial-instagram-es.mp4",
  ca: "/media/tutorial-instagram-ca.mp4",
  en: "/media/tutorial-instagram-en.mp4",
};

// Quick reply payloads arrive back as "<KEY>|<lang>" in message.quick_reply.payload
const QUICK_REPLY_KEYS = ["WORKS", "NO_ICON", "NO_APP"];

const QUICK_REPLY_TITLES = {
  es: { WORKS: "Ya me sale ✅", NO_ICON: "No me sale CookNest", NO_APP: "No tengo la app" },
  ca: { WORKS: "Ja em surt ✅", NO_ICON: "No em surt CookNest", NO_APP: "No tinc l'app" },
  en: { WORKS: "Got it ✅", NO_ICON: "Can't find CookNest", NO_APP: "I don't have the app" },
};

const GREETINGS = {
  es: (name) => (name ? `¡Hola, ${name}!` : "¡Hola!"),
  ca: (name) => (name ? `Hola, ${name}!` : "Hola!"),
  en: (name) => (name ? `Hi ${name}!` : "Hi!"),
};

// Level 1: first reel (or first since this version). Sent right after the tutorial
// video, with the three quick replies attached.
const LEVEL1 = {
  es: [
    (hi) => `${hi} Parece que querías guardar esta receta en tu recetario 🐥 En el vídeo te enseño cómo hacerlo desde el reel en un momento, ¿te sale?`,
    (hi) => `${hi} Esta receta ha llegado a nuestro chat y no a tu recetario, nos pasa a todos. En el vídeo lo ves: Compartir y luego CookNest, ¿te sale?`,
    (hi) => `${hi} Para que esta receta se quede en tu recetario, compártela desde el reel con la app CookNest 🐥 Te dejo un vídeo cortito de cómo se hace, ¿te sale?`,
    (hi) => `${hi} Qué buena pinta tiene esta receta. Se guarda en tu recetario compartiéndola con CookNest, te lo enseño en el vídeo, ¿te sale?`,
  ],
  ca: [
    (hi) => `${hi} Sembla que volies guardar aquesta recepta al teu receptari 🐥 Al vídeo t'ensenyo com fer-ho des del reel en un moment, et surt?`,
    (hi) => `${hi} Aquesta recepta ha arribat al nostre xat i no al teu receptari, ens passa a tots. Al vídeo ho veus: Comparteix i després CookNest, et surt?`,
    (hi) => `${hi} Perquè aquesta recepta es quedi al teu receptari, comparteix-la des del reel amb l'app CookNest 🐥 Et deixo un vídeo curtet de com es fa, et surt?`,
    (hi) => `${hi} Quina bona pinta té aquesta recepta. Es guarda al teu receptari compartint-la amb CookNest, t'ho ensenyo al vídeo, et surt?`,
  ],
  en: [
    (hi) => `${hi} Looks like you wanted to save this recipe to CookNest 🐥 The video shows how to do it from the reel in a few seconds, does it work for you?`,
    (hi) => `${hi} This recipe landed in our chat instead of your CookNest recipes, it happens to all of us. The video shows how: Share, then CookNest. Does it work?`,
    (hi) => `${hi} To keep this recipe in CookNest, share it from the reel to the CookNest app 🐥 Here is a short video showing how, does it work for you?`,
    (hi) => `${hi} This recipe looks great. You save it to CookNest by sharing it to the app, the video shows how. Does it work for you?`,
  ],
};

// Level 2: the next reel within 30 days. One short line, rotated per person.
const LEVEL2 = {
  es: [
    "Esta también se guarda sola: toca Compartir en el reel y elige CookNest 🐥",
    "¡Buena elección! Compártela con CookNest desde el reel y la tendrás en tu recetario.",
    "Esta receta irá directa a tu recetario si la compartes con CookNest en lugar de enviárnosla.",
    "Si no ves CookNest al compartir, desliza la fila de apps hasta «Más» y actívala 🐥",
  ],
  ca: [
    "Aquesta també es guarda sola: toca Comparteix al reel i tria CookNest 🐥",
    "Bona tria! Comparteix-la amb CookNest des del reel i la tindràs al teu receptari.",
    "Aquesta recepta anirà directa al teu receptari si la comparteixes amb CookNest en lloc d'enviar-nos-la.",
    "Si no veus CookNest en compartir, llisca la fila d'apps fins a «Més» i activa-la 🐥",
  ],
  en: [
    "This one saves itself too: tap Share on the reel and pick CookNest 🐥",
    "Great pick! Share it to CookNest from the reel and it will be with your recipes.",
    "This recipe goes straight to CookNest if you share it to the app instead of sending it to us.",
    "If CookNest doesn't show up when sharing, scroll the app row to \"More\" and turn it on 🐥",
  ],
};

// "Import to CookNest" (IMPORT_BUTTON): the same replies when we know the link of the reel,
// with a button that imports it. Same number of variants as LEVEL1/LEVEL2 (the rotation index is
// shared). The button template text has no length problem (Instagram allows 640 characters).
const IMPORT_BUTTON_TITLES = { es: "Importar a CookNest", ca: "Importa a CookNest", en: "Import to CookNest" };

const LEVEL1_IMPORT = {
  es: [
    (hi) => `${hi} Por esta vez, toca el botón y la receta va directa a tu recetario 🐥 La próxima, desde el reel: Compartir y luego CookNest, como en el vídeo. ¿Te sale?`,
    (hi) => `${hi} Esta receta ha llegado a nuestro chat y no a tu recetario, nos pasa a todos. Toca el botón y ya la tienes. Para la próxima, Compartir y luego CookNest, como en el vídeo. ¿Te sale?`,
    (hi) => `${hi} Para esta receta, toca el botón y la tendrás en tu recetario 🐥 Las siguientes, compártelas desde el reel con la app CookNest, te lo enseño en el vídeo. ¿Te sale?`,
    (hi) => `${hi} Qué buena pinta tiene esta receta. Toca el botón y se guarda en tu recetario; la próxima, desde el reel con Compartir y CookNest, como en el vídeo. ¿Te sale?`,
  ],
  ca: [
    (hi) => `${hi} Per aquesta vegada, toca el botó i la recepta va directa al teu receptari 🐥 La propera, des del reel: Comparteix i després CookNest, com al vídeo. Et surt?`,
    (hi) => `${hi} Aquesta recepta ha arribat al nostre xat i no al teu receptari, ens passa a tots. Toca el botó i ja la tens. La propera, Comparteix i després CookNest, com al vídeo. Et surt?`,
    (hi) => `${hi} Per a aquesta recepta, toca el botó i la tindràs al teu receptari 🐥 Les següents, comparteix-les des del reel amb l'app CookNest, t'ho ensenyo al vídeo. Et surt?`,
    (hi) => `${hi} Quina bona pinta té aquesta recepta. Toca el botó i es guarda al teu receptari; la propera, des del reel amb Comparteix i CookNest, com al vídeo. Et surt?`,
  ],
  en: [
    (hi) => `${hi} Just this once, tap the button and the recipe goes straight to CookNest 🐥 Next time, from the reel: Share, then CookNest, as in the video. Does it work for you?`,
    (hi) => `${hi} This recipe landed in our chat instead of your CookNest recipes, it happens to all of us. Tap the button and it's saved. Next time, Share, then CookNest, as in the video. Does it work?`,
    (hi) => `${hi} For this recipe, tap the button and it will be in CookNest 🐥 Share the next ones from the reel to the CookNest app, the video shows how. Does it work for you?`,
    (hi) => `${hi} This recipe looks great. Tap the button and it's saved to CookNest; next time, from the reel with Share and CookNest, as in the video. Does it work for you?`,
  ],
};

const LEVEL2_IMPORT = {
  es: [
    "Por esta vez, toca el botón y ya la tienes en tu recetario. La próxima, Compartir en el reel y elige CookNest 🐥",
    "¡Buena elección! Toca el botón y se guarda en tu recetario; la próxima, compártela con CookNest desde el reel.",
    "Esta también la tienes a un toque: pulsa el botón. Y si la compartes con CookNest desde el reel, va directa a tu recetario.",
    "Toca el botón y la guardas en tu recetario 🐥 Si no ves CookNest al compartir, desliza la fila de apps hasta «Más» y actívala.",
  ],
  ca: [
    "Per aquesta vegada, toca el botó i ja la tens al teu receptari. La propera, Comparteix al reel i tria CookNest 🐥",
    "Bona tria! Toca el botó i es guarda al teu receptari; la propera, comparteix-la amb CookNest des del reel.",
    "Aquesta també la tens a un toc: prem el botó. I si la comparteixes amb CookNest des del reel, va directa al teu receptari.",
    "Toca el botó i la guardes al teu receptari 🐥 Si no veus CookNest en compartir, llisca la fila d'apps fins a «Més» i activa-la.",
  ],
  en: [
    "Just this once, tap the button and it's in CookNest. Next time, tap Share on the reel and pick CookNest 🐥",
    "Great pick! Tap the button and it's saved to CookNest; next time, share it to CookNest from the reel.",
    "This one is one tap away too: press the button. And if you share it to CookNest from the reel, it goes straight in.",
    "Tap the button to save it to CookNest 🐥 If CookNest doesn't show up when sharing, scroll the app row to \"More\" and turn it on.",
  ],
};

// cooknest.app/save?url=<recipe link>: the apps open it (universal link / App Link) and import the
// link; without the app, the web page does (monorepo apps/web/lib/saveLink.ts, saveLinkOf).
const SAVE_LINK_BASE = "https://cooknest.app/save";

// RFC 3986, as the apps and the web encode it: everything but the unreserved characters
function encodeSaveParam(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

/** The save link that imports `url` into CookNest. */
function importLinkOf(url) {
  return `${SAVE_LINK_BASE}?url=${encodeSaveParam(url)}`;
}

// Answers to the quick replies
const ANSWERS = {
  WORKS: {
    es: [
      "¡Genial! Ya tienes tu recetario en marcha 🐥",
      "¡Qué bien! A partir de ahora cada receta que compartas irá directa a tu recetario.",
      "¡Perfecto! Que lo disfrutes cocinando.",
    ],
    ca: [
      "Genial! Ja tens el teu receptari en marxa 🐥",
      "Que bé! A partir d'ara cada recepta que comparteixis anirà directa al teu receptari.",
      "Perfecte! Que ho gaudeixis cuinant.",
    ],
    en: [
      "Great! Your CookNest recipes are on their way 🐥",
      "Nice! From now on every recipe you share goes straight to CookNest.",
      "Perfect! Enjoy cooking.",
    ],
  },
  NO_ICON: {
    es: [
      `A veces CookNest se esconde: en Compartir, desliza la fila de apps hasta «Más» y activa CookNest o márcala como favorita. Aquí lo tienes paso a paso, y si sigue sin salir, escríbenos por aquí: ${TUTORIAL_URL}`,
      `Nos pasa a todos 🐥 Toca Compartir, desliza la fila de apps hasta el final, entra en «Más» y activa CookNest. Paso a paso aquí, y si no te sale, escríbenos por aquí: ${TUTORIAL_URL}`,
      `Es un momento: en Compartir, desliza las apps hasta «Más» y añade CookNest a favoritas para tenerla siempre a mano. Te lo enseño aquí, y si no te sale, escríbenos por aquí: ${TUTORIAL_URL}`,
    ],
    ca: [
      `De vegades CookNest s'amaga: a Comparteix, llisca la fila d'apps fins a «Més» i activa CookNest o marca-la com a preferida. Aquí ho tens pas a pas, i si encara no et surt, escriu-nos per aquí: ${TUTORIAL_URL}`,
      `Ens passa a tots 🐥 Toca Comparteix, llisca la fila d'apps fins al final, entra a «Més» i activa CookNest. Pas a pas aquí, i si no et surt, escriu-nos per aquí: ${TUTORIAL_URL}`,
      `És un moment: a Comparteix, llisca les apps fins a «Més» i afegeix CookNest a preferides per tenir-la sempre a mà. T'ho ensenyo aquí, i si no et surt, escriu-nos per aquí: ${TUTORIAL_URL}`,
    ],
    en: [
      `Sometimes CookNest hides: in Share, scroll the app row to "More" and turn on CookNest or add it to your favorites. Step by step here, and if it still doesn't show up, message us here: ${TUTORIAL_URL}`,
      `It happens to all of us 🐥 Tap Share, scroll the app row to the end, open "More" and turn on CookNest. Step by step here, and if it doesn't work, message us here: ${TUTORIAL_URL}`,
      `It takes a second: in Share, scroll the apps to "More" and add CookNest to your favorites so it is always at hand. I show you here, and if it doesn't work, message us here: ${TUTORIAL_URL}`,
    ],
  },
  NO_APP: {
    es: [
      `CookNest guarda en tu recetario las recetas que ves en Instagram o TikTok, con sus ingredientes y pasos. Si te apetece probarla: ${APP_URL}`,
      `Con CookNest los reels de recetas se convierten en recetas de verdad, todas juntas en tu recetario. Está aquí, sin compromiso: ${APP_URL}`,
      `CookNest es la app para no perder más recetas entre capturas y guardados: todas en tu recetario, listas para cocinar. La tienes aquí: ${APP_URL}`,
    ],
    ca: [
      `CookNest guarda al teu receptari les receptes que veus a Instagram o TikTok, amb els ingredients i els passos. Si et ve de gust provar-la: ${APP_URL}`,
      `Amb CookNest els reels de receptes es converteixen en receptes de veritat, totes juntes al teu receptari. La tens aquí, sense compromís: ${APP_URL}`,
      `CookNest és l'app per no perdre més receptes entre captures i desats: totes al teu receptari, a punt per cuinar. La tens aquí: ${APP_URL}`,
    ],
    en: [
      `CookNest saves the recipes you see on Instagram or TikTok, with their ingredients and steps, all in one place. If you'd like to try it: ${APP_URL}`,
      `With CookNest, recipe reels become real recipes you can cook from, all together. Here it is, no pressure: ${APP_URL}`,
      `CookNest is the app to stop losing recipes among screenshots and saved posts. You can get it here: ${APP_URL}`,
    ],
  },
};

function normalizeLanguage(lang) {
  return LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE;
}

function variantCount(kind, lang) {
  return getVariants(kind, normalizeLanguage(lang)).length;
}

function getVariants(kind, lang) {
  if (kind === "level1") return LEVEL1[lang];
  if (kind === "level2") return LEVEL2[lang];
  if (ANSWERS[kind]) return ANSWERS[kind][lang];
  throw new Error(`Unknown message kind: ${kind}`);
}

function quickReplies(lang) {
  const titles = QUICK_REPLY_TITLES[normalizeLanguage(lang)];
  return QUICK_REPLY_KEYS.map((key) => ({
    title: titles[key],
    payload: `${key}|${normalizeLanguage(lang)}`,
  }));
}

function importButton(lang, importUrl) {
  return { title: IMPORT_BUTTON_TITLES[lang], url: importUrl };
}

/**
 * Builds the Instagram messages for one reply, in sending order.
 * @param {string} kind level1 | level2 | WORKS | NO_ICON | NO_APP
 * @param {{lang?: string, variant?: number, firstName?: string|null, publicBaseUrl?: string,
 *   importUrl?: string|null}} options importUrl: the save link of the reel; level 1 and 2 then
 *   say "tap the button" and carry an "Import to CookNest" button to it
 * @returns {Array<{text?: string, quickReplies?: Array<{title:string,payload:string}>, video?: string,
 *   button?: {title: string, url: string}}>}
 */
function buildMessages(kind, { lang, variant = 0, firstName = null, publicBaseUrl = "", importUrl = null } = {}) {
  const language = normalizeLanguage(lang);
  const withButton = Boolean(importUrl) && (kind === "level1" || kind === "level2");
  const variants = withButton ? (kind === "level1" ? LEVEL1_IMPORT : LEVEL2_IMPORT)[language] : getVariants(kind, language);
  const template = variants[variant % variants.length];

  if (kind === "level1") {
    const messages = [];
    if (publicBaseUrl) {
      messages.push({ video: publicBaseUrl.replace(/\/+$/, "") + TUTORIAL_VIDEO_PATHS[language] });
    }
    const message = { text: template(GREETINGS[language](firstName)), quickReplies: quickReplies(language) };
    if (withButton) message.button = importButton(language, importUrl);
    messages.push(message);
    return messages;
  }
  if (withButton) return [{ text: template, button: importButton(language, importUrl) }];
  return [{ text: template }];
}

/**
 * Parses a quick reply payload ("NO_ICON|ca").
 * @returns {{key: string, lang: string}|null}
 */
function parseQuickReplyPayload(payload) {
  if (typeof payload !== "string") return null;
  const [key, lang] = payload.split("|");
  if (!QUICK_REPLY_KEYS.includes(key)) return null;
  return { key, lang: normalizeLanguage(lang) };
}

module.exports = {
  LANGUAGES,
  DEFAULT_LANGUAGE,
  TUTORIAL_URL,
  APP_URL,
  TUTORIAL_VIDEO_PATHS,
  QUICK_REPLY_KEYS,
  QUICK_REPLY_TITLES,
  GREETINGS,
  LEVEL1,
  LEVEL2,
  LEVEL1_IMPORT,
  LEVEL2_IMPORT,
  IMPORT_BUTTON_TITLES,
  SAVE_LINK_BASE,
  ANSWERS,
  buildMessages,
  importLinkOf,
  quickReplies,
  parseQuickReplyPayload,
  variantCount,
  normalizeLanguage,
};
