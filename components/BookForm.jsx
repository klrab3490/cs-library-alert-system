"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@components/ui";
import { AREAS, CATEGORIES, SUBJECTS } from "@lib/catalogue";

const EMPTY = { book: "", author: "", subject: "", category: "Textbook", edition: "", total: 1, available: 1, price: "" };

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
        const price = form.price === "" || form.price == null ? null : Number(form.price);
        const edition = form.edition === "" || form.edition == null ? null : parseInt(form.edition, 10);

        if (!form.book.trim()) return setError("Enter the book's title.");
        if (!Number.isInteger(total) || total < 0) return setError("Total copies must be 0 or more.");
        if (!Number.isInteger(available) || available < 0) return setError("Copies on the shelf must be 0 or more.");
        if (available > total) return setError("Copies on the shelf can't be more than the total.");
        if (!form.subject) return setError("Choose a subject, so students can find the book by topic.");
        if (edition !== null && (!Number.isInteger(edition) || edition < 1)) return setError("Edition must be a whole number, like 3 for a 3rd edition.");
        if (price !== null && (Number.isNaN(price) || price < 0)) return setError("Price must be a positive number.");

        setError("");
        setBusy(true);
        try {
            await onSubmit({
                book: form.book.trim(),
                author: form.author.trim(),
                subject: form.subject,
                category: form.category || "Textbook",
                edition,
                total,
                available,
                ...(price !== null && { price }),
            });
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
            <Field label="Subject" id="subject">
                <select id="subject" className="select" required value={form.subject} onChange={set("subject")}>
                    <option value="" disabled>Choose a subject</option>
                    {AREAS.map((a) => (
                        <optgroup key={a.id} label={a.name}>
                            {SUBJECTS.filter((s) => s.area === a.id).map((s) => (
                                <option key={s.code} value={s.code}>{s.name}</option>
                            ))}
                        </optgroup>
                    ))}
                </select>
            </Field>
            <Field label="Type of book" id="category">
                <select id="category" className="select" value={form.category} onChange={set("category")}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
            </Field>
            <Field label="Edition" id="edition" hint="Optional. For a 3rd edition, enter 3.">
                <input id="edition" className="input" type="number" min="1" step="1" inputMode="numeric" value={form.edition ?? ""} onChange={set("edition")} />
            </Field>
            <Field label="Price (₹)" id="price" hint="Optional.">
                <input id="price" className="input" type="number" min="0" step="1" inputMode="decimal" value={form.price ?? ""} onChange={set("price")} />
            </Field>
            <Field label="Total copies" id="total">
                <input id="total" className="input" type="number" min="0" step="1" inputMode="numeric" required value={form.total} onChange={set("total")} />
            </Field>
            <Field label="Copies on the shelf" id="available">
                <input id="available" className="input" type="number" min="0" step="1" inputMode="numeric" required value={form.available} onChange={set("available")} />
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
