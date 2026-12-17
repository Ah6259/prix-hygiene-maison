// Page ARABE à sa propre adresse (règle commune § 8 point 9, « une adresse par langue », 21/11/2026) : https://hygiene.clicvia.com/ar/
// Fabriquée à partir de index.html (français) et des textes arabes de app.js (T.ar) : ÉCRITE en arabe dès le serveur (Google la lit),
// lang="ar" dir="rtl", titre / description / canonical / og en arabe, hreflang fr / ar / x-default, <base href="/"> (mêmes fichiers).
// Ne jamais modifier ar/index.html à la main : modifier index.html ou app.js puis `node tools/construire_ar.mjs`.
// `node tools/construire_ar.mjs --verifier` : code 1 si ar/index.html n'est pas à jour (robot tests).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ADRESSE = "https://hygiene.clicvia.com/";
const TITRE_AR = "أسعار مواد التنظيف والنظافة في تونس — Hygiène & Maison";
const DESC_AR = "قارن مجانًا أسعار مواد التنظيف والنظافة في كارفور وجيان، واطلبها مع التوصيل إلى كامل تونس عبر Tutto Clean.";
const OG_TITRE_AR = "Hygiène & Maison — أسعار مواد التنظيف والنظافة في تونس";
const OG_DESC_AR = "غسيل، جافال، أوانٍ، ورق، حفاظات، صابون، شامبو… أسعار المساحات الكبرى، والطلب مع التوصيل إلى كامل تونس.";

const html = readFileSync(join(RACINE, "index.html"), "utf8");
const js = readFileSync(join(RACINE, "app.js"), "utf8");
const bloc = js.match(/var T = (\{[\s\S]*?\n  \});\n/);
if (!bloc) { console.log("ÉCHEC : dictionnaire T introuvable dans app.js"); process.exit(1); }
const T = Function(`"use strict"; return (${bloc[1]});`)();
const AR = T.ar, manque = [];
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

let h = html;
h = h.replace('<html lang="fr" dir="ltr" translate="no" data-langue-fixe="fr" class="ds">', '<html lang="ar" dir="rtl" translate="no" data-langue-fixe="ar" class="ds">');
// clicvia-ds (§ 91, 17/12/2026) : la page arabe précharge la police arabe du module ; sélecteur de langue commun (.ds-langues) inversé
h = h.replace('<link rel="preload" href="assets/clicvia-ds/fonts/figtree-latin.woff2" as="font"', '<link rel="preload" href="assets/clicvia-ds/fonts/noto-kufi-arabic.woff2" as="font"');
h = h.replace('<a href="/" hreflang="fr" lang="fr" aria-current="page">FR</a><a href="/ar/" hreflang="ar" lang="ar" id="btn-langue">عربي</a>',
  '<a href="/" hreflang="fr" lang="fr" id="btn-langue">FR</a><a href="/ar/" hreflang="ar" lang="ar" aria-current="page">عربي</a>');
h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">');
h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(TITRE_AR)}</title>`);
h = h.replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(DESC_AR)}"`);
h = h.replace('<link rel="canonical" href="https://hygiene.clicvia.com/">', `<link rel="canonical" href="${ADRESSE}ar/">`);
h = h.replace('<meta http-equiv="content-language" content="fr">', '<meta http-equiv="content-language" content="ar">');
// LANGUES.LIENS (10/12/2026) : lien lisible sans script vers la page française (adresse absolue « / » = https://hygiene.clicvia.com/, quelle que soit la <base>)
h = h.replace('<p class="autre-langue conteneur"><a href="ar/" hreflang="ar" rel="alternate">Cette page en arabe</a></p>',
  '<p class="autre-langue conteneur"><a href="/" hreflang="fr" rel="alternate">هذه الصفحة بالفرنسية</a></p>');
h = h.replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(OG_TITRE_AR)}"`);
h = h.replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(OG_DESC_AR)}"`);
h = h.replace('<meta property="og:url" content="https://hygiene.clicvia.com/">', `<meta property="og:url" content="${ADRESSE}ar/">`);
h = h.replace('<meta property="og:locale" content="fr_FR">\n<meta property="og:locale:alternate" content="ar_AR">', '<meta property="og:locale" content="ar_AR">\n<meta property="og:locale:alternate" content="fr_FR">');
h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n/, "");   // la FAQ JSON-LD est en français : seulement sur la page française
// textes : data-t (texte), data-t-html (HTML), data-t-ph (placeholder)
h = h.replace(/(<[^>]*\sdata-t="([^"]+)"[^>]*>)([^<]*)(<)/g, (m, ouv, cle, txt, fin) => {
  if (typeof AR[cle] !== "string") { manque.push(cle); return m; }
  return ouv + esc(AR[cle]) + fin;
});
h = h.replace(/(<([a-z0-9]+)[^>]*\sdata-t-html="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, ouv, bal, cle, txt, fin) => {
  if (typeof AR[cle] !== "string") { manque.push(cle); return m; }
  return ouv + AR[cle] + fin;
});
h = h.replace(/(\sdata-t-ph="([^"]+)"[^>]*?\splaceholder=")[^"]*"|(\splaceholder=")[^"]*("[^>]*\sdata-t-ph="([^"]+)")/g, (m, a, cle1, b, c, cle2) => {
  const cle = cle1 || cle2;
  if (typeof AR[cle] !== "string") { manque.push(cle); return m; }
  return a ? a.replace(/placeholder="$/, "") + `placeholder="${esc(AR[cle])}"` : `${b}${esc(AR[cle])}${c}`;
});
// liens internes : ancres et accueil de la page arabe (avec <base href="/">, « #x » mènerait à la page française)
h = h.replace(/href="#([a-z0-9-]+)"/g, 'href="ar/#$1"').replace('<a class="logo" href="./"', '<a class="logo" href="ar/"');
// § 73 (16/12/2026, robot liens-sites) : lien vers un autre de nos sites = même langue que la page, écrit DANS le HTML (lu sans script) ;
// app.js garde l'adresse française dans data-href-fr pour le bouton de langue
h = h.replace(/<a href="([^"]+)" data-href-ar="([^"]+)"/g, '<a href="$2" data-href-fr="$1" data-href-ar="$2"');
h = h.replace('src="assets/qr/hygiene-fr.svg"', 'src="assets/qr/hygiene-ar.svg"').replace('href="assets/qr/hygiene-fr.png"', 'href="assets/qr/hygiene-ar.png"');
// § 73 (10/12/2026) : textes CACHÉS (aria-label, title, alt) en arabe sur la page arabe (contrôle commun controle_seo.mjs)
const CACHES_AR = [
  ['aria-label="Chercher un produit ou une marque"', 'aria-label="ابحث عن منتج أو علامة"'],
  ['aria-label="Chercher une marque"', 'aria-label="ابحث عن علامة"'],
  ['aria-label="Fermer"', 'aria-label="إغلاق"'],
  ['aria-label="Magasin"', 'aria-label="المغازة"'],
  ['aria-label="Partager le site"', 'aria-label="شارك الموقع"'],
  ['aria-label="Rayons"', 'aria-label="الأقسام"'],
  ['aria-label="Trier"', 'aria-label="الترتيب"'],
  ['aria-label="Voir mon panier"', 'aria-label="اطّلع على طلبي"'],
  ['title="Partager"', 'title="شارك"'],
  ['aria-label="Prix Hygiène &amp; Maison — accueil"', 'aria-label="الصفحة الرئيسية — Hygiène &amp; Maison"'],
  ['aria-label="Tutto Clean sur Google Maps : itinéraire"', 'aria-label="الطريق إلى Tutto Clean على خرائط Google"'],
  ['alt="Carte : Tutto Clean, 53 avenue de l\'UMA, Borj Louizir"', 'alt="خريطة: Tutto Clean، 53 شارع اتحاد المغرب العربي، برج الوزير"'],
  ['alt="QR code du site hygiene.clicvia.com"', 'alt="رمز QR لموقع hygiene.clicvia.com"'],
];
for (const [fr, ar] of CACHES_AR) { if (!h.includes(fr)) manque.push("texte caché : " + fr); h = h.split(fr).join(ar); }
const cachesFr = [...h.matchAll(/\s(?:aria-label|title|alt|placeholder)="([^"]*)"/g)].map(m => m[1]).filter(t => t && !/[\u0600-\u06FF]/.test(t));
if (cachesFr.length) manque.push("textes cachés encore en français : " + cachesFr.join(" | "));

if (manque.length) { console.log("ÉCHEC : textes arabes manquants dans app.js (T.ar) : " + [...new Set(manque)].join(", ")); process.exit(1); }

// LANGUES.LIENS (10/12/2026, test qui bloque) : sur les deux pages, content-language = <html lang>, lien <a hreflang rel="alternate">
// vers l'autre langue, titre <= 60 (70 en arabe) sans « … », description 40-155 ; plan du site avec xhtml:link fr / ar / x-default.
{
  const ko = [];
  const deco = t => t.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  for (const [lang, page, cible] of [["fr", html, "ar/"], ["ar", h, "/"]]) {
    const autre = lang === "fr" ? "ar" : "fr";
    if (!page.includes(`<html lang="${lang}"`) || !page.includes(`<meta http-equiv="content-language" content="${lang}">`)) ko.push(`${lang} : content-language`);
    if (!page.replace(/<head>[\s\S]*?<\/head>/, "").includes(`<a href="${cible}" hreflang="${autre}" rel="alternate">`)) ko.push(`${lang} : lien <a hreflang="${autre}" rel="alternate">`);
    const t = deco((page.match(/<title>([^<]*)<\/title>/) || [, ""])[1]), d = deco((page.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]);
    if (!t || t.length > (lang === "ar" ? 70 : 60) || /…|\.\.\./.test(t)) ko.push(`${lang} : titre ${t.length}`);
    if (d.length < 40 || d.length > 155) ko.push(`${lang} : description ${d.length}`);
  }
  const plan = readFileSync(join(RACINE, "sitemap.xml"), "utf8");
  if (!plan.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) ko.push("plan : xmlns:xhtml");
  for (const u of [ADRESSE, ADRESSE + "ar/"]) {
    const b = (plan.match(new RegExp(`<url><loc>${u}</loc>([\\s\\S]*?)</url>`)) || [, ""])[1];
    for (const [hl, a] of [["fr", ADRESSE], ["ar", ADRESSE + "ar/"], ["x-default", ADRESSE]])
      if (!b.includes(`<xhtml:link rel="alternate" hreflang="${hl}" href="${a}"/>`)) ko.push(`plan ${u} : ${hl}`);
  }
  // § 73 (16/12/2026, robot liens-sites) : lien vers un autre de nos sites (sauf Documents, Visa…) = même langue que la page
  for (const [lang, page] of [["fr", html], ["ar", h]])
    for (const m of page.matchAll(/<a\b[^>]*?\shref="https:\/\/((?:[a-z-]+\.)?clicvia\.com)(\/[^"]*)"/g)) {
      if (m[1] === "hygiene.clicvia.com" || /^(documents|visa|monagent|conferences|message|mosquees)\./.test(m[1]) || m[2].includes("?")) continue;
      if ((lang === "ar") !== m[2].startsWith("/ar/")) ko.push(`${lang} : lien ${m[1]}${m[2]} dans l'autre langue (§ 73)`);
    }
  if (ko.length) { console.log("ÉCHEC LANGUES.LIENS : " + ko.join(" ; ")); process.exit(1); }
  console.log("ok LANGUES.LIENS (content-language, lien vers l'autre langue, titres, descriptions, plan du site)");
}

const sortie = join(RACINE, "ar", "index.html");
if (process.argv.includes("--verifier")) {
  const ok = existsSync(sortie) && readFileSync(sortie, "utf8") === h;
  console.log(ok ? "ok ar/index.html à jour" : "ÉCHEC : ar/index.html n'est pas à jour (lancer node tools/construire_ar.mjs)");
  process.exit(ok ? 0 : 1);
}
mkdirSync(dirname(sortie), { recursive: true });
writeFileSync(sortie, h);
console.log("ar/index.html fabriqué");
