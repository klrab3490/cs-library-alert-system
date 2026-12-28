"use client";

import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { useCollection } from "@lib/library";
import useBookActions from "@components/useBookActions";
import { BookRow, Empty, PageHeader, Spinner } from "@components/ui";

const PAGE = 20;

const Catalogue = () => {
    const { items: books, loading, error } = useCollection("Books");
    const actions = useBookActions();
    const [query, setQuery] = useState("");
    const [onlyIn, setOnlyIn] = useState(false);
    const [shown, setShown] = useState(PAGE);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        return books
            .filter((b) => !q || `${b.book} ${b.author}`.toLowerCase().includes(q))
            .filter((b) => !onlyIn || Number(b.available) > 0)
            .sort((a, b) => String(a.book).localeCompare(String(b.book)));
    }, [books, query, onlyIn]);

    const onShelf = books.filter((b) => Number(b.available) > 0).length;

    return (
        <>
            <PageHeader title="Catalogue">
                {loading ? "Loading the collection…" : `${books.length} titles in the department library, ${onShelf} with a copy on the shelf.`}
            </PageHeader>

            <div className="search">
                <FiSearch size={18} aria-hidden="true" />
                <label htmlFor="q" className="sr-only">Search by title or author</label>
                <input
                    id="q"
                    className="input"
                    type="search"
                    placeholder="Search by title or author"
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }}
                    autoFocus
                />
            </div>

            <div className="result-meta">
                <span>{loading ? "" : `${results.length} ${results.length === 1 ? "book" : "books"}`}</span>
                <div className="chip-group" role="group" aria-label="Filter">
                    <button type="button" className="chip" aria-pressed={!onlyIn} onClick={() => setOnlyIn(false)}>All books</button>
                    <button type="button" className="chip" aria-pressed={onlyIn} onClick={() => setOnlyIn(true)}>On the shelf</button>
                </div>
            </div>

            {loading ? (
                <Spinner />
            ) : error ? (
                <Empty title="The catalogue couldn't be loaded">Check your connection and reload the page.</Empty>
            ) : results.length === 0 ? (
                <Empty title={query ? `Nothing matches “${query}”` : "No books on the shelf"}>
                    {query ? "Try a shorter search, or search by the author's surname." : "Switch to All books to see titles that are out."}
                </Empty>
            ) : (
                <>
                    <ul className="book-list">
                        {results.slice(0, shown).map((book) => {
                            const has = actions.borrowedIds.includes(book.id);
                            const saved = actions.wishlistIds.includes(book.id);
                            const busy = actions.pending === book.id;
                            const out = Number(book.available) <= 0;
                            return (
                                <BookRow key={book.id} book={book}>
                                    {has ? (
                                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => actions.giveBack(book)} disabled={busy}>Return</button>
                                    ) : (
                                        <button type="button" className="btn btn-primary btn-sm" onClick={() => actions.borrow(book)} disabled={busy || out} title={out ? "No copies on the shelf" : undefined}>Borrow</button>
                                    )}
                                    {saved ? (
                                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => actions.unsave(book)} disabled={busy}>Saved</button>
                                    ) : (
                                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => actions.save(book)} disabled={busy}>Save to wishlist</button>
                                    )}
                                </BookRow>
                            );
                        })}
                    </ul>
                    {shown < results.length && (
                        <div className="pager">
                            <span>Showing {shown} of {results.length}</span>
                            <button type="button" className="btn btn-secondary" onClick={() => setShown(shown + PAGE)}>Show more</button>
                        </div>
                    )}
                </>
            )}
        </>
    );
};

export default Catalogue;
