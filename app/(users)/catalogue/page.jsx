"use client";

import { useState } from "react";
import { useCollection } from "@lib/library";
import useBookActions from "@components/useBookActions";
import { FilterPanel, ResultsBar, SearchBox, useCatalogueFilters } from "@components/Filters";
import { BookRow, Empty, SaveButton, Spinner } from "@components/ui";

const PAGE = 25;

const Catalogue = () => {
    const { items: books, loading, error } = useCollection("Books");
    const actions = useBookActions();
    const state = useCatalogueFilters(books);
    const { filters, set, results, active, clear } = state;
    const [panelOpen, setPanelOpen] = useState(false);

    // "Show more" starts over whenever the filters change.
    const filterKey = JSON.stringify(filters);
    const [more, setMore] = useState({ key: filterKey, n: PAGE });
    const shown = more.key === filterKey ? more.n : PAGE;
    const setShown = (n) => setMore({ key: filterKey, n });

    const onShelf = books.filter((b) => Number(b.available) > 0).length;

    return (
        <>
            <header className="cat-head">
                <div>
                    <h1 className="page-title">Catalogue</h1>
                    <p className="page-lede">
                        {loading ? "Loading the collection…" : `${books.length} titles in the department library. ${onShelf} have a copy on the shelf right now.`}
                    </p>
                </div>
                <SearchBox value={filters.query} onChange={(query) => set({ query })} autoFocus />
            </header>

            <div className="browse">
                <FilterPanel state={state} open={panelOpen} onClose={() => setPanelOpen(false)} />

                <section className="browse-results" aria-label="Books">
                    <ResultsBar state={state} onOpenFilters={() => setPanelOpen(true)} />

                    {loading ? (
                        <Spinner />
                    ) : error ? (
                        <Empty title="The catalogue couldn't be loaded">Check your connection and reload the page.</Empty>
                    ) : results.length === 0 ? (
                        <Empty title={filters.query ? `Nothing matches “${filters.query}”` : "No books match these filters"}>
                            {filters.query && !active
                                ? "Try a shorter search, or search by the author's surname."
                                : "Remove a filter to see more books."}
                            {active > 0 && (
                                <div><button type="button" className="btn btn-secondary" onClick={clear}>Clear all filters</button></div>
                            )}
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
                                        <BookRow key={book.id} book={book} note={has ? "You have a copy" : null}>
                                            {has ? (
                                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => actions.giveBack(book)} disabled={busy}>Return</button>
                                            ) : (
                                                <button type="button" className="btn btn-primary btn-sm" onClick={() => actions.borrow(book)} disabled={busy || out} title={out ? "No copies on the shelf. Save it to your wishlist instead." : undefined}>Borrow</button>
                                            )}
                                            <SaveButton saved={saved} busy={busy} onSave={() => actions.save(book)} onUnsave={() => actions.unsave(book)} />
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
                </section>
            </div>
        </>
    );
};

export default Catalogue;
