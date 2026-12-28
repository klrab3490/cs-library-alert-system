// Subjects, categories and the filtering/sorting shared by the student
// catalogue and the librarian's book list.

import starter from "@lib/book-data.json";

// Five broad areas; each one gives its subjects a spine colour.
export const AREAS = [
    { id: "programming", name: "Programming", color: "#3949a8" },
    { id: "theory", name: "Theory", color: "#8a3e6e" },
    { id: "systems", name: "Systems", color: "#1f6f8b" },
    { id: "data", name: "Data & AI", color: "#a3601a" },
    { id: "practice", name: "Practice & general", color: "#56606b" },
];

// `code` is the short label printed on the spine sticker.
export const SUBJECTS = [
    { code: "PRG", name: "Programming", area: "programming" },
    { code: "PLC", name: "Languages & compilers", area: "programming" },
    { code: "ALG", name: "Algorithms & data structures", area: "theory" },
    { code: "TOC", name: "Theory of computation", area: "theory" },
    { code: "ARC", name: "Computer architecture", area: "systems" },
    { code: "MCU", name: "Microprocessors & embedded", area: "systems" },
    { code: "OS", name: "Operating & distributed systems", area: "systems" },
    { code: "NET", name: "Networks", area: "systems" },
    { code: "SEC", name: "Security & cryptography", area: "systems" },
    { code: "DB", name: "Databases & retrieval", area: "data" },
    { code: "AI", name: "AI, ML & data mining", area: "data" },
    { code: "GFX", name: "Graphics & image processing", area: "data" },
    { code: "SE", name: "Software engineering", area: "practice" },
    { code: "WEB", name: "Web & internet", area: "practice" },
    { code: "GEN", name: "General & computer basics", area: "practice" },
];

export const CATEGORIES = ["Textbook", "Reference", "Self-study guide", "Problems & practice"];

const UNSORTED = { code: "—", name: "Not yet sorted", area: null };

export function subjectOf(book) {
    return SUBJECTS.find((s) => s.code === book?.subject) || UNSORTED;
}

export function areaColor(book) {
    const area = AREAS.find((a) => a.id === subjectOf(book).area);
    return area ? area.color : "#9aa3ad";
}

// Titles in the department list often end in " ." or "..".
export function displayTitle(title) {
    return String(title || "Untitled").replace(/[\s.:]+$/, "");
}

/* ---------- subject mapping from the department list ---------- */

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export const starterKey = (b) => `${norm(displayTitle(b.book))}|${norm(b.author)}`;
const BY_TITLE_AUTHOR = new Map(starter.map((b) => [starterKey(b), b]));
const BY_TITLE = new Map();
for (const b of starter) {
    const t = norm(displayTitle(b.book));
    // A title shared by two different books is ambiguous, so it can't be matched on title alone.
    BY_TITLE.set(t, BY_TITLE.has(t) ? null : b);
}

// Finds the department-list entry for a book: title and author first, then title alone.
export function starterMatch(book) {
    return BY_TITLE_AUTHOR.get(starterKey(book)) || BY_TITLE.get(norm(displayTitle(book.book))) || null;
}

// Books saved before subjects existed get theirs from the department list.
// `inferred` marks them so the librarian can save the mapping for good.
export function withMapping(book) {
    if (book.subject && book.cover) return book;
    const match = starterMatch(book);
    if (!match) return book;
    if (book.subject) return match.cover ? { ...book, cover: match.cover } : book;
    return {
        ...book,
        subject: match.subject,
        category: book.category || match.category,
        edition: book.edition ?? match.edition,
        cover: book.cover ?? match.cover,
        inferred: true,
    };
}

export function ordinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const SORTS = [
    { id: "title", label: "Title A–Z" },
    { id: "author", label: "Author A–Z" },
    { id: "available", label: "Most copies on the shelf" },
    { id: "recent", label: "Recently added" },
    { id: "price", label: "Price, low to high" },
];

export const EMPTY_FILTERS = {
    query: "",
    subjects: [],
    categories: [],
    editions: [],
    author: "",
    onlyIn: false,
    minPrice: "",
    maxPrice: "",
    sort: "title",
};

// Number of filters in use, not counting the search box or the sort order.
export function activeCount(f) {
    return (
        f.subjects.length +
        f.categories.length +
        f.editions.length +
        (f.author.trim() ? 1 : 0) +
        (f.onlyIn ? 1 : 0) +
        (f.minPrice !== "" || f.maxPrice !== "" ? 1 : 0)
    );
}

const num = (v) => Number(v) || 0;
const editionKey = (b) => (b.edition ? String(b.edition) : "none");
const time = (b) => b.timeStamp?.seconds ?? 0;

const SORTERS = {
    title: (a, b) => displayTitle(a.book).localeCompare(displayTitle(b.book)),
    author: (a, b) => String(a.author || "~").localeCompare(String(b.author || "~")),
    available: (a, b) => num(b.available) - num(a.available),
    recent: (a, b) => time(b) - time(a),
    price: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
};

// Every filter except `skip`, so facet counts show what a click would add.
function matches(book, f, skip) {
    const q = f.query.trim().toLowerCase();
    if (q && !`${book.book} ${book.author}`.toLowerCase().includes(q)) return false;
    if (skip !== "subjects" && f.subjects.length && !f.subjects.includes(book.subject || "—")) return false;
    if (skip !== "categories" && f.categories.length && !f.categories.includes(book.category || "Textbook")) return false;
    if (skip !== "editions" && f.editions.length && !f.editions.includes(editionKey(book))) return false;
    if (f.author.trim() && !String(book.author || "").toLowerCase().includes(f.author.trim().toLowerCase())) return false;
    if (f.onlyIn && num(book.available) <= 0) return false;
    if (f.minPrice !== "" && !(book.price >= Number(f.minPrice))) return false;
    if (f.maxPrice !== "" && !(book.price <= Number(f.maxPrice))) return false;
    return true;
}

export function filterBooks(books, f) {
    const sorter = SORTERS[f.sort] || SORTERS.title;
    return books.filter((b) => matches(b, f)).sort((a, b) => sorter(a, b) || SORTERS.title(a, b));
}

// Counts for each option of a facet, given the other filters.
export function facetCounts(books, f) {
    const tally = (skip, key) => {
        const out = {};
        for (const b of books) if (matches(b, f, skip)) out[key(b)] = (out[key(b)] || 0) + 1;
        return out;
    };
    return {
        subjects: tally("subjects", (b) => b.subject || "—"),
        categories: tally("categories", (b) => b.category || "Textbook"),
        editions: tally("editions", editionKey),
    };
}

// Edition options present in the collection, newest last.
export function editionOptions(books) {
    const set = new Set(books.map(editionKey));
    const nums = [...set].filter((k) => k !== "none").map(Number).sort((a, b) => a - b);
    return [
        ...(set.has("none") ? [{ key: "none", label: "Not stated" }] : []),
        ...nums.map((n) => ({ key: String(n), label: `${ordinal(n)} edition` })),
    ];
}
