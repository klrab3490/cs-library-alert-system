"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@components/ui";

const EMPTY = { book: "", author: "", total: 1, available: 1, price: "" };

// Shared by "Add a book" and "Edit book". Numbers are saved as numbers.
const BookForm = ({ initial = EMPTY, submitLabel, busyLabel, onSubmit }) => {
    const [form, setForm] = useState({ ...EMPTY, ...initial });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const total = parseInt(form.total, 10);
        const available = parseInt(form.available, 10);
        const price = form.price === "" ? null : Number(form.price);

        if (!form.book.trim()) return setError("Enter the book's title.");
        if (!Number.isInteger(total) || total < 0) return setError("Total copies must be 0 or more.");
        if (!Number.isInteger(available) || available < 0) return setError("Copies on the shelf must be 0 or more.");
        if (available > total) return setError("Copies on the shelf can't be more than the total.");
        if (price !== null && (Number.isNaN(price) || price < 0)) return setError("Price must be a positive number.");

        setError("");
        setBusy(true);
        try {
            await onSubmit({ book: form.book.trim(), author: form.author.trim(), total, available, ...(price !== null && { price }) });
        } catch (err) {
            setError(err?.message || "The book couldn't be saved. Try again.");
            setBusy(false);
        }
    };

    return (
        <form className="panel form-grid form-grid-2 narrow" onSubmit={handleSubmit}>
            <div className="span-2">
                <Field label="Title" id="book">
                    <input id="book" className="input" required value={form.book} onChange={set("book")} />
                </Field>
            </div>
            <div className="span-2">
                <Field label="Author" id="author" hint="Surname first, as on the spine label. For example: Mazidi, Muhammad Ali">
                    <input id="author" className="input" value={form.author} onChange={set("author")} />
                </Field>
            </div>
            <Field label="Total copies" id="total">
                <input id="total" className="input" type="number" min="0" step="1" inputMode="numeric" required value={form.total} onChange={set("total")} />
            </Field>
            <Field label="Copies on the shelf" id="available">
                <input id="available" className="input" type="number" min="0" step="1" inputMode="numeric" required value={form.available} onChange={set("available")} />
            </Field>
            <Field label="Price (₹)" id="price" hint="Optional.">
                <input id="price" className="input" type="number" min="0" step="1" inputMode="decimal" value={form.price ?? ""} onChange={set("price")} />
            </Field>
            {error && <p className="form-error span-2" role="alert">{error}</p>}
            <div className="form-actions span-2">
                <Link href="/admin/books" className="btn btn-ghost">Cancel</Link>
                <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? busyLabel : submitLabel}</button>
            </div>
        </form>
    );
};

export default BookForm;
