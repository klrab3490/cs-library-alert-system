"use client";

import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";
import {
    AREAS,
    CATEGORIES,
    EMPTY_FILTERS,
    SORTS,
    SUBJECTS,
    activeCount,
    editionOptions,
    facetCounts,
    filterBooks,
    ordinal,
} from "@lib/catalogue";

// Filter state plus the filtered, sorted results for a list of books.
export function useCatalogueFilters(books) {
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const results = useMemo(() => filterBooks(books, filters), [books, filters]);
    const counts = useMemo(() => facetCounts(books, filters), [books, filters]);
    const editions = useMemo(() => editionOptions(books), [books]);
    const hasUnsorted = useMemo(() => books.some((b) => !b.subject), [books]);

    const set = (patch) => setFilters((f) => ({ ...f, ...patch }));
    const toggle = (key, value) =>
        setFilters((f) => ({
            ...f,
            [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
        }));
    const clear = () => setFilters((f) => ({ ...EMPTY_FILTERS, query: f.query, sort: f.sort }));

    return { filters, set, toggle, clear, results, counts, editions, hasUnsorted, active: activeCount(filters) };
}

/* ---------- search box ---------- */

export function SearchBox({ value, onChange, label = "Search by title or author", autoFocus }) {
    return (
        <div className="search">
            <FiSearch size={18} aria-hidden="true" />
            <label htmlFor="q" className="sr-only">{label}</label>
            <input
                id="q"
                className="input"
                type="search"
                placeholder={label}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                autoFocus={autoFocus}
            />
        </div>
    );
}

/* ---------- sidebar ---------- */

function Option({ checked, onChange, count, children, swatch }) {
    const empty = !count && !checked;
    return (
        <label className={empty ? "opt opt-empty" : "opt"}>
            <input type="checkbox" checked={checked} onChange={onChange} />
            {swatch && <i className="opt-swatch" style={{ background: swatch }} aria-hidden="true" />}
            <span className="opt-label">{children}</span>
            <span className="opt-count">{count || 0}</span>
        </label>
    );
}

function Group({ title, children, defaultOpen = true, badge }) {
    return (
        <details className="fgroup" open={defaultOpen}>
            <summary>
                {title}
                {badge ? <span className="fgroup-badge">{badge}</span> : null}
            </summary>
            <div className="fgroup-body">{children}</div>
        </details>
    );
}

export function FilterPanel({ state, open, onClose, showPrice = true }) {
    const { filters: f, set, toggle, clear, counts, editions, hasUnsorted, active } = state;

    // The panel is a sheet on small screens: close it with Escape.
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    return (
        <>
            {open && <div className="filters-scrim" onClick={onClose} aria-hidden="true" />}
            <aside className={open ? "filters filters-open" : "filters"} aria-label="Filters">
                <div className="filters-head">
                    <h2>Filters</h2>
                    {active > 0 && (
                        <button type="button" className="link-btn" onClick={clear}>Clear all</button>
                    )}
                    <button type="button" className="icon-btn filters-close" onClick={onClose} aria-label="Close filters">
                        <FiX size={20} />
                    </button>
                </div>

                <label className="switch">
                    <input type="checkbox" checked={f.onlyIn} onChange={(e) => set({ onlyIn: e.target.checked })} />
                    <span className="switch-track" aria-hidden="true" />
                    Only books on the shelf
                </label>

                <Group title="Subject" badge={f.subjects.length}>
                    {AREAS.map((area) => (
                        <div key={area.id} className="area">
                            <p className="area-name">{area.name}</p>
                            {SUBJECTS.filter((s) => s.area === area.id).map((s) => (
                                <Option
                                    key={s.code}
                                    swatch={area.color}
                                    checked={f.subjects.includes(s.code)}
                                    onChange={() => toggle("subjects", s.code)}
                                    count={counts.subjects[s.code]}
                                >
                                    {s.name}
                                </Option>
                            ))}
                        </div>
                    ))}
                    {hasUnsorted && (
                        <Option checked={f.subjects.includes("—")} onChange={() => toggle("subjects", "—")} count={counts.subjects["—"]} swatch="#9aa3ad">
                            Not yet sorted
                        </Option>
                    )}
                </Group>

                <Group title="Type of book" badge={f.categories.length}>
                    {CATEGORIES.map((c) => (
                        <Option key={c} checked={f.categories.includes(c)} onChange={() => toggle("categories", c)} count={counts.categories[c]}>
                            {c}
                        </Option>
                    ))}
                </Group>

                <Group title="Author" defaultOpen={!!f.author} badge={f.author.trim() ? 1 : 0}>
                    <label htmlFor="f-author" className="sr-only">Author name</label>
                    <input
                        id="f-author"
                        className="input input-sm"
                        placeholder="Surname, e.g. Stallings"
                        value={f.author}
                        onChange={(e) => set({ author: e.target.value })}
                    />
                </Group>

                <Group title="Edition" defaultOpen={f.editions.length > 0} badge={f.editions.length}>
                    {editions.map((e) => (
                        <Option key={e.key} checked={f.editions.includes(e.key)} onChange={() => toggle("editions", e.key)} count={counts.editions[e.key]}>
                            {e.label}
                        </Option>
                    ))}
                </Group>

                {showPrice && (
                    <Group title="Price (₹)" defaultOpen={f.minPrice !== "" || f.maxPrice !== ""} badge={f.minPrice !== "" || f.maxPrice !== "" ? 1 : 0}>
                        <div className="price-range">
                            <label className="sr-only" htmlFor="f-min">Lowest price</label>
                            <input id="f-min" className="input input-sm" type="number" min="0" inputMode="numeric" placeholder="From" value={f.minPrice} onChange={(e) => set({ minPrice: e.target.value })} />
                            <span aria-hidden="true">to</span>
                            <label className="sr-only" htmlFor="f-max">Highest price</label>
                            <input id="f-max" className="input input-sm" type="number" min="0" inputMode="numeric" placeholder="Any" value={f.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} />
                        </div>
                    </Group>
                )}

                <button type="button" className="btn btn-primary btn-block filters-done" onClick={onClose}>
                    Show {state.results.length} {state.results.length === 1 ? "book" : "books"}
                </button>
            </aside>
        </>
    );
}

/* ---------- results bar: count, chips you can remove, sort ---------- */

export function ResultsBar({ state, onOpenFilters }) {
    const { filters: f, set, toggle, results, active } = state;

    const chips = [
        ...(f.onlyIn ? [{ key: "in", label: "On the shelf", remove: () => set({ onlyIn: false }) }] : []),
        ...f.subjects.map((code) => ({
            key: `s-${code}`,
            label: SUBJECTS.find((s) => s.code === code)?.name || "Not yet sorted",
            remove: () => toggle("subjects", code),
        })),
        ...f.categories.map((c) => ({ key: `c-${c}`, label: c, remove: () => toggle("categories", c) })),
        ...(f.author.trim() ? [{ key: "a", label: `Author: ${f.author.trim()}`, remove: () => set({ author: "" }) }] : []),
        ...f.editions.map((e) => ({
            key: `e-${e}`,
            label: e === "none" ? "Edition not stated" : `${ordinal(Number(e))} edition`,
            remove: () => toggle("editions", e),
        })),
        ...(f.minPrice !== "" || f.maxPrice !== ""
            ? [{ key: "p", label: `₹${f.minPrice || 0} to ${f.maxPrice ? `₹${f.maxPrice}` : "any"}`, remove: () => set({ minPrice: "", maxPrice: "" }) }]
            : []),
    ];

    return (
        <div className="results-bar">
            <div className="results-bar-row">
                <button type="button" className="btn btn-secondary btn-sm filters-toggle" onClick={onOpenFilters}>
                    <FiSliders size={16} aria-hidden="true" />
                    Filters{active ? ` (${active})` : ""}
                </button>
                <p className="results-count" aria-live="polite">
                    <strong>{results.length}</strong> {results.length === 1 ? "book" : "books"}
                </p>
                <label className="sort">
                    <span>Sort by</span>
                    <select className="select select-sm" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
                        {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                </label>
            </div>
            {chips.length > 0 && (
                <ul className="chips" aria-label="Filters in use">
                    {chips.map((c) => (
                        <li key={c.key}>
                            <button type="button" className="fchip" onClick={c.remove} aria-label={`Remove filter: ${c.label}`}>
                                {c.label}
                                <FiX size={14} aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
