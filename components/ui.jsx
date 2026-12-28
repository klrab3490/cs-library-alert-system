"use client";

import { Card } from "@/components/shadcn/card";
import BookCover from "@components/BookCover";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { MdBookmark, MdBookmarkBorder } from "react-icons/md";
import { areaColor, displayTitle, ordinal, subjectOf } from "@lib/catalogue";

/* ---------- Toasts ---------- */

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const id = useRef(0);

    const push = useCallback((message, tone = "ok") => {
        const key = ++id.current;
        setToasts((t) => [...t, { key, message, tone }]);
        setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 3800);
    }, []);

    return (
        <ToastContext.Provider value={push}>
            {children}
            <div className="toast-region" role="status" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.key} className={`toast ${t.tone === "error" ? "toast-error" : ""}`}>
                        {t.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => useContext(ToastContext);

/* ---------- Copies on the shelf ---------- */

// One square per copy: filled = on the shelf, hollow = borrowed.
export function Copies({ available = 0, total }) {
    const avail = Math.max(0, Number(available) || 0);
    const tot = Math.max(avail, Number(total) || avail);
    const shown = Math.min(tot, 8);
    const label =
        avail === 0 ? "None on the shelf" : `${avail} of ${tot} on the shelf`;

    return (
        <span className={avail === 0 ? "copies copies-none" : "copies"} title={label}>
            <span className="copies-pips" aria-hidden="true">
                {Array.from({ length: shown }, (_, i) => (
                    <span key={i} className={i < Math.min(avail, shown) ? "pip pip-in" : "pip"} />
                ))}
                {tot > shown && <span className="copies-more">+{tot - shown}</span>}
            </span>
            <span className={avail === 0 ? "copies-label copies-out" : "copies-label"}>{label}</span>
        </span>
    );
}

/* ---------- Book row: a spine with its subject sticker ---------- */

// The coloured spine shows the subject's area; the sticker carries the subject code.
export function Spine({ book, small }) {
    const subject = subjectOf(book);
    return (
        <span className={small ? "spine-tag spine-tag-sm" : "spine-tag"} style={{ "--spine": areaColor(book) }} title={subject.name}>
            <span aria-hidden="true">{subject.code}</span>
        </span>
    );
}

export function BookMeta({ book }) {
    const subject = subjectOf(book);
    return (
        <p className="book-meta">
            <span className="book-author">{book.author || "Unknown author"}</span>
            <span className="book-facts">
                <span>{subject.name}</span>
                {book.category && book.category !== "Textbook" && <span>{book.category}</span>}
                {book.edition ? <span>{ordinal(book.edition)} edition</span> : null}
            </span>
        </p>
    );
}

const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

// A book as a card: subject band, title, price, copies on the shelf, then the actions.
export function BookRow({ book, note, children, showStock = true }) {
    const subject = subjectOf(book);
    return (
        <li className="book-card-item">
            <Card className="book-card h-full gap-0 overflow-hidden py-0" style={{ "--spine": areaColor(book) }}>
                <div className="book-card-cover">
                    <BookCover book={book} />
                    <span className="book-card-band">
                        <span className="book-card-code" title={subject.name}>{subject.code}</span>
                    </span>
                </div>
                <div className="book-card-body">
                    <h3 className="book-title" title={displayTitle(book.book)}>{displayTitle(book.book)}</h3>
                    <p className="book-card-author">{book.author || "Unknown author"}</p>
                    <p className="book-card-facts">
                        <span>{subject.name}</span>
                        {book.category && book.category !== "Textbook" && <span>{book.category}</span>}
                        {book.edition ? <span>{ordinal(book.edition)} edition</span> : null}
                    </p>
                </div>
                <div className="book-card-stock">
                    <span className="book-card-price">{book.price ? rupees(book.price) : <span className="book-card-noprice">Price not listed</span>}</span>
                    {showStock ? (
                        <Copies available={book.available} total={book.total} />
                    ) : (
                        <span className="book-card-held">{Number(book.total) || 1} {Number(book.total) === 1 ? "copy" : "copies"} in the library</span>
                    )}
                    {note && <span className="book-note">{note}</span>}
                </div>
                {children && <div className="book-card-actions">{children}</div>}
            </Card>
        </li>
    );
}

/* ---------- Wishlist toggle ---------- */

export function SaveButton({ saved, busy, onSave, onUnsave }) {
    return (
        <button
            type="button"
            className={saved ? "icon-btn icon-btn-on" : "icon-btn"}
            onClick={saved ? onUnsave : onSave}
            disabled={busy}
            aria-pressed={saved}
            aria-label={saved ? "Saved to your wishlist" : "Save to wishlist"}
            title={saved ? "Remove from wishlist" : "Save to wishlist"}
        >
            {saved ? <MdBookmark size={20} /> : <MdBookmarkBorder size={20} />}
        </button>
    );
}

/* ---------- Misc ---------- */

export function Spinner({ label = "Loading" }) {
    return (
        <div className="spinner-wrap" role="status">
            <span className="spinner" aria-hidden="true" />
            <span className="sr-only">{label}</span>
        </div>
    );
}

export function Empty({ title, children }) {
    return (
        <div className="empty">
            <p className="empty-title">{title}</p>
            {children && <div className="empty-body">{children}</div>}
        </div>
    );
}

export function PageHeader({ title, children, aside }) {
    return (
        <header className="page-header">
            <div>
                <h1 className="page-title">{title}</h1>
                {children && <p className="page-lede">{children}</p>}
            </div>
            {aside && <div className="page-aside">{aside}</div>}
        </header>
    );
}

export function Stat({ value, label, href }) {
    const body = (
        <>
            <span className="stat-value">{value ?? "–"}</span>
            <span className="stat-label">{label}</span>
        </>
    );
    return href ? (
        <a href={href} className="stat stat-link">{body}</a>
    ) : (
        <div className="stat">{body}</div>
    );
}

export function Field({ label, hint, children, id }) {
    return (
        <div className="field">
            <label htmlFor={id} className="field-label">{label}</label>
            {children}
            {hint && <p className="field-hint">{hint}</p>}
        </div>
    );
}
