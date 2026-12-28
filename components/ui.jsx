"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { spineColor } from "@lib/library";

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

/* ---------- Book row (index card with a spine edge) ---------- */

export function BookRow({ book, children }) {
    return (
        <li className="book-row" style={{ "--spine": spineColor(book.book || book.id) }}>
            <div className="book-row-main">
                <h3 className="book-title">{book.book || "Untitled"}</h3>
                <p className="book-author">{book.author || "Unknown author"}</p>
                <Copies available={book.available} total={book.total} />
            </div>
            {children && <div className="book-row-actions">{children}</div>}
        </li>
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
