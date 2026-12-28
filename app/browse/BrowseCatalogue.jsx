"use client";

import Link from "next/link";
import { useState } from "react";
import starter from "@lib/book-data.json";
import { FilterPanel, ResultsBar, SearchBox, useCatalogueFilters } from "@components/Filters";
import { BookRow, Empty } from "@components/ui";

// A public preview of the collection, built from the department book list,
// so it works without logging in. Live shelf counts need an account.
const BOOKS = starter.map((b, i) => ({ ...b, id: `starter-${i}` }));
const PREVIEW = 12;

const BrowseCatalogue = () => {
    const state = useCatalogueFilters(BOOKS);
    const { filters, set, results, active, clear } = state;
    const [panelOpen, setPanelOpen] = useState(false);
    const hidden = results.length - PREVIEW;

    return (
        <div className="shell page">
            <header className="cat-head">
                <div>
                    <h1 className="page-title">Browse the collection</h1>
                    <p className="page-lede">
                        {BOOKS.length} titles in the Computer Science department library. Log in to see how many copies are on the shelf and to borrow one.
                    </p>
                </div>
                <SearchBox value={filters.query} onChange={(query) => set({ query })} />
            </header>

            <div className="browse">
                <FilterPanel state={state} open={panelOpen} onClose={() => setPanelOpen(false)} />

                <section className="browse-results" aria-label="Books">
                    <ResultsBar state={state} onOpenFilters={() => setPanelOpen(true)} />

                    {results.length === 0 ? (
                        <Empty title={filters.query ? `Nothing matches “${filters.query}”` : "No books match these filters"}>
                            Remove a filter or try a shorter search.
                            {active > 0 && (
                                <div><button type="button" className="btn btn-secondary" onClick={clear}>Clear all filters</button></div>
                            )}
                        </Empty>
                    ) : (
                        <>
                            <ul className="book-list">
                                {results.slice(0, PREVIEW).map((book) => (
                                    <BookRow key={book.id} book={book} showStock={false}>
                                        <Link href="/login" className="btn btn-secondary btn-sm">Log in to borrow</Link>
                                    </BookRow>
                                ))}
                            </ul>
                            {hidden > 0 && (
                                <div className="browse-gate">
                                    <p>
                                        <strong>{hidden} more {hidden === 1 ? "book matches" : "books match"}.</strong> Create a free account to see them all,
                                        check what&apos;s on the shelf and borrow.
                                    </p>
                                    <div className="browse-gate-actions">
                                        <Link href="/register" className="btn btn-primary">Create account</Link>
                                        <Link href="/login" className="btn btn-secondary">Log in</Link>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>
        </div>
    );
};

export default BrowseCatalogue;
