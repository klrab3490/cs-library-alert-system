// Saves subject, type of book, edition and cover from lib/book-data.json onto the
// matching books in Firestore. Signs in as a librarian, because only
// librarians may edit books under firestore.rules.
//
// Usage (from the project root):
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=... node --env-file=.env scripts/sync-book-subjects.mjs
//   Add --dry-run to see what would change without writing anything.

import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, getFirestore, writeBatch } from "firebase/firestore";
import starter from "../lib/book-data.json" with { type: "json" };

const dryRun = process.argv.includes("--dry-run");
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD for a librarian account.");
    process.exit(1);
}

const app = initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});
const auth = getAuth(app);
const db = getFirestore(app);

// Same matching as lib/catalogue.js: title and author, then title alone if unique.
const displayTitle = (t) => String(t || "Untitled").replace(/[\s.:]+$/, "");
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const key = (b) => `${norm(displayTitle(b.book))}|${norm(b.author)}`;
const byTitleAuthor = new Map(starter.map((b) => [key(b), b]));
const byTitle = new Map();
for (const b of starter) {
    const t = norm(displayTitle(b.book));
    byTitle.set(t, byTitle.has(t) ? null : b);
}
const match = (b) => byTitleAuthor.get(key(b)) || byTitle.get(norm(displayTitle(b.book))) || null;

const { user } = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
const profile = await getDoc(doc(db, "Users", user.uid));
if (profile.data()?.usertype !== "Admin") {
    console.error(`${ADMIN_EMAIL} is not a librarian account, so it can't edit books.`);
    await signOut(auth);
    process.exit(1);
}

const snap = await getDocs(collection(db, "Books"));
const updates = [];
const unmatched = [];
for (const d of snap.docs) {
    const book = d.data();
    const m = match(book);
    if (!m) { unmatched.push(book.book); continue; }
    const change = {};
    if (book.subject !== m.subject) change.subject = m.subject;
    if (book.category !== m.category) change.category = m.category;
    if (m.edition && book.edition !== m.edition) change.edition = m.edition;
    if (m.cover && book.cover !== m.cover) change.cover = m.cover;
    if (Object.keys(change).length) updates.push({ id: d.id, title: book.book, change });
}

console.log(`${snap.size} books in Firestore, ${updates.length} to update, ${unmatched.length} not in the department list.`);
for (const t of unmatched) console.log(`  not matched: ${t}`);

if (dryRun) {
    for (const u of updates.slice(0, 10)) console.log(`  would set ${JSON.stringify(u.change)} on ${u.title}`);
    console.log("Dry run: nothing was written.");
} else {
    // Firestore batches hold at most 500 writes.
    for (let i = 0; i < updates.length; i += 400) {
        const batch = writeBatch(db);
        for (const u of updates.slice(i, i + 400)) batch.update(doc(db, "Books", u.id), u.change);
        await batch.commit();
    }
    console.log(`Updated ${updates.length} books.`);
}

await signOut(auth);
process.exit(0);
