// Looks up a cover for each book in lib/book-data.json on Open Library and
// stores its cover id as `cover`. Books already holding a cover are skipped,
// so it is safe to run again. Usage: node scripts/fetch-covers.mjs [--force]

import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../lib/book-data.json", import.meta.url);
const force = process.argv.includes("--force");
const books = JSON.parse(await readFile(FILE, "utf8"));

// Open Library ids that exist but show a blank cover.
const BLANK = new Set([14325593]);

const clean = (t) => String(t).replace(/[\s.:]+$/, "").replace(/\b\d+(st|nd|rd|th)\s+ed(ition)?\b.*$/i, "").trim();
const surname = (a) => String(a || "").split(",")[0].trim();
const words = (s) => new Set(String(s).toLowerCase().match(/[a-z0-9]+/g) || []);

// Share of the shelf title's words that the Open Library title also has.
const overlap = (a, b) => {
    const A = words(a), B = words(b);
    let n = 0;
    for (const w of A) if (B.has(w)) n++;
    return A.size ? n / A.size : 0;
};

async function search(params) {
    const url = `https://openlibrary.org/search.json?${new URLSearchParams({ ...params, fields: "cover_i,title", limit: "5" })}`;
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const res = await fetch(url, { headers: { "User-Agent": "cs-library-cover-lookup/1.0" } });
            if (res.ok) return (await res.json()).docs || [];
        } catch {}
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
    return [];
}

let found = 0, missing = [];
for (const b of books) {
    if (b.cover && !force) { found++; continue; }
    const title = clean(b.book);
    let docs = await search({ title, author: surname(b.author) });
    if (!docs.some((d) => d.cover_i)) docs = await search({ title });
    let best = docs.filter((d) => d.cover_i && !BLANK.has(d.cover_i) && overlap(title, d.title) >= 0.6)[0];
    // Long subtitles often differ: try the main title, but only together with the author.
    const main = title.split(/[:(]|\s-\s|- /)[0].trim();
    if (!best && main !== title && words(main).size >= 2) {
        const byAuthor = await search({ title: main, author: surname(b.author) });
        best = byAuthor.filter((d) => d.cover_i && !BLANK.has(d.cover_i) && overlap(main, d.title) >= 0.8)[0];
    }
    if (best) { b.cover = best.cover_i; found++; } else { delete b.cover; missing.push(title); }
    process.stdout.write(best ? "." : "x");
    await new Promise((r) => setTimeout(r, 350));
}

await writeFile(FILE, JSON.stringify(books, null, 2) + "\n");
console.log(`\n${found} of ${books.length} books have a cover. ${missing.length} without:`);
for (const t of missing) console.log(`  ${t}`);
