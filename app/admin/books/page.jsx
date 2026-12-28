"use client";

import Link from "next/link";
import { useState } from "react";
import { collection, deleteDoc, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import starter from "@lib/book-data.json";
import { db } from "@lib/firebase.config";
import { errorMessage, useCollection } from "@lib/library";
import { displayTitle, ordinal, subjectOf } from "@lib/catalogue";
import { FilterPanel, ResultsBar, SearchBox, useCatalogueFilters } from "@components/Filters";
import { Copies, Empty, PageHeader, Spine, Spinner, useToast } from "@components/ui";

const PAGE = 20;

const key = (b) => `${displayTitle(b.book)}|${b.author}`.toLowerCase().replace(/\s+/g, " ").trim();
const STARTER = new Map(starter.map((b) => [key(b), b]));

// Books imported before subjects existed, which the department list can tag.
const untagged = (items) => items.filter((b) => !b.subject && STARTER.has(key(b)));

const BooksPage = () => {
    const toast = useToast();
    const { items, loading } = useCollection("Books");
    const state = useCatalogueFilters(items);
    const { filters, set, results, active, clear } = state;
    const [panelOpen, setPanelOpen] = useState(false);
    const [busy, setBusy] = useState(null);

    const filterKey = JSON.stringify(filters);
    const [pageState, setPageState] = useState({ key: filterKey, n: 0 });
    const page = pageState.key === filterKey ? pageState.n : 0;
    const setPage = (n) => setPageState({ key: filterKey, n });

    const pages = Math.max(1, Math.ceil(results.length / PAGE));
    const current = Math.min(page, pages - 1);
    const visible = results.slice(current * PAGE, current * PAGE + PAGE);
    const toTag = untagged(items);

    // Loads the department's book list into an empty catalogue.
    const importStarter = async () => {
        if (!window.confirm(`Import ${starter.length} titles from the department book list?`)) return;
        setBusy("import");
        try {
            const batch = writeBatch(db);
            for (const b of starter) {
                batch.set(doc(collection(db, "Books")), { ...b, borrowedby: [], timeStamp: serverTimestamp() });
            }
            await batch.commit();
            toast(`Imported ${starter.length} titles`);
        } catch (err) {
            toast(errorMessage(err), "error");
        } finally {
            setBusy(null);
        }
    };

    // Copies subject, type and edition from the department list onto matching books.
    const tagBooks = async () => {
        setBusy("tag");
        try {
            const batch = writeBatch(db);
            for (const b of toTag) {
                const { subject, category, edition } = STARTER.get(key(b));
                batch.update(doc(db, "Books", b.id), { subject, category, ...(edition && { edition }) });
            }
            await batch.commit();
            toast(`Sorted ${toTag.length} books by subject`);
        } catch (err) {
            toast(errorMessage(err), "error");
        } finally {
            setBusy(null);
        }
    };

    const remove = async (book) => {
        if (!window.confirm(`Delete “${displayTitle(book.book)}” from the catalogue? This can't be undone.`)) return;
        try {
            await deleteDoc(doc(db, "Books", book.id));
            toast(`Deleted “${displayTitle(book.book)}”`);
        } catch (err) {
            toast(errorMessage(err), "error");
        }
    };

    return (
        <>
            <PageHeader title="Books" aside={<Link href="/admin/books/addbook" className="btn btn-primary">Add a book</Link>}>
                {loading ? "Loading…" : `${items.length} titles in the catalogue.`}
            </PageHeader>

            {toTag.length > 0 && (
                <div className="notice">
                    <p>
                        <strong>{toTag.length} books don’t have a subject yet.</strong> Students can’t find them with the subject filters.
                        Fill in subject, type and edition from the department book list.
                    </p>
                    <button type="button" className="btn btn-primary btn-sm" onClick={tagBooks} disabled={busy === "tag"}>
                        {busy === "tag" ? "Sorting…" : `Sort ${toTag.length} books`}
                    </button>
                </div>
            )}

            {loading ? (
                <Spinner />
            ) : items.length === 0 ? (
                <Empty title="The catalogue is empty">
                    Import the department’s book list to get started, or add books one at a time.
                    <div className="flex flex-wrap justify-center gap-3">
                        <button type="button" className="btn btn-primary" onClick={importStarter} disabled={busy === "import"}>
                            {busy === "import" ? "Importing…" : `Import ${starter.length} titles`}
                        </button>
                        <Link href="/admin/books/addbook" className="btn btn-secondary">Add a book</Link>
                    </div>
                </Empty>
            ) : (
                <div className="browse">
                    <FilterPanel state={state} open={panelOpen} onClose={() => setPanelOpen(false)} />

                    <section className="browse-results" aria-label="Books">
                        <div className="search-row">
                            <SearchBox value={filters.query} onChange={(query) => set({ query })} />
                        </div>
                        <ResultsBar state={state} onOpenFilters={() => setPanelOpen(true)} />

                        {results.length === 0 ? (
                            <Empty title={filters.query ? `Nothing matches “${filters.query}”` : "No books match these filters"}>
                                {active > 0 ? (
                                    <div><button type="button" className="btn btn-secondary" onClick={clear}>Clear all filters</button></div>
                                ) : "Try a shorter search."}
                            </Empty>
                        ) : (
                            <>
                                <div className="table-wrap">
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>Title</th>
                                                <th>Subject</th>
                                                <th>Availability</th>
                                                <th className="num">Price</th>
                                                <th className="actions"><span className="sr-only">Actions</span></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visible.map((b) => (
                                                <tr key={b.id}>
                                                    <td>
                                                        <span className="title-cell">
                                                            <Spine book={b} small />
                                                            <span>
                                                                {displayTitle(b.book)}
                                                                <small>
                                                                    {b.author || "Unknown author"}
                                                                    {b.edition ? `, ${ordinal(b.edition)} edition` : ""}
                                                                </small>
                                                            </span>
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className="cell-stack">
                                                            {subjectOf(b).name}
                                                            <small>{b.category || "Textbook"}</small>
                                                        </span>
                                                    </td>
                                                    <td><Copies available={b.available} total={b.total} /></td>
                                                    <td className="num">{b.price ? `₹${b.price}` : "–"}</td>
                                                    <td className="actions">
                                                        <Link href={`/admin/books/${b.id}`} className="btn btn-ghost btn-sm">Edit</Link>
                                                        <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(b)}>Delete</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {pages > 1 && (
                                    <div className="pager">
                                        <span>
                                            {current * PAGE + 1}–{Math.min(results.length, (current + 1) * PAGE)} of {results.length}
                                        </span>
                                        <div>
                                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPage(current - 1)} disabled={current === 0}>Previous</button>
                                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPage(current + 1)} disabled={current >= pages - 1}>Next</button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>
            )}
        </>
    );
};

export default BooksPage;
