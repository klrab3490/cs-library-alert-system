"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { collection, deleteDoc, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import starter from "@lib/book-data.json";
import { db } from "@lib/firebase.config";
import { errorMessage, spineColor, useCollection } from "@lib/library";
import { Copies, Empty, PageHeader, Spinner, useToast } from "@components/ui";

const PAGE = 15;

const BooksPage = () => {
    const toast = useToast();
    const { items, loading } = useCollection("Books");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(0);

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items
            .filter((b) => !q || `${b.book} ${b.author}`.toLowerCase().includes(q))
            .sort((a, b) => String(a.book).localeCompare(String(b.book)));
    }, [items, query]);

    const pages = Math.max(1, Math.ceil(rows.length / PAGE));
    const current = Math.min(page, pages - 1);
    const visible = rows.slice(current * PAGE, current * PAGE + PAGE);

    const [importing, setImporting] = useState(false);

    // Loads the department's book list into an empty catalogue.
    const importStarter = async () => {
        if (!window.confirm(`Import ${starter.length} titles from the department book list?`)) return;
        setImporting(true);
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
            setImporting(false);
        }
    };

    const remove = async (book) => {
        if (!window.confirm(`Delete “${book.book}” from the catalogue? This can't be undone.`)) return;
        try {
            await deleteDoc(doc(db, "Books", book.id));
            toast(`Deleted “${book.book}”`);
        } catch (err) {
            toast(errorMessage(err), "error");
        }
    };

    return (
        <>
            <PageHeader title="Books" aside={<Link href="/admin/books/addbook" className="btn btn-primary">Add a book</Link>}>
                {loading ? "Loading…" : `${items.length} titles in the catalogue.`}
            </PageHeader>

            <div className="search">
                <FiSearch size={18} aria-hidden="true" />
                <label htmlFor="q" className="sr-only">Search by title or author</label>
                <input id="q" className="input" type="search" placeholder="Search by title or author" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} />
            </div>

            {loading ? (
                <Spinner />
            ) : rows.length === 0 ? (
                <Empty title={query ? `Nothing matches “${query}”` : "The catalogue is empty"}>
                    {query ? "Try a shorter search." : (
                        <>
                            Import the department’s book list to get started, or add books one at a time.
                            <div className="flex flex-wrap justify-center gap-3">
                                <button type="button" className="btn btn-primary" onClick={importStarter} disabled={importing}>
                                    {importing ? "Importing…" : `Import ${starter.length} titles`}
                                </button>
                                <Link href="/admin/books/addbook" className="btn btn-secondary">Add a book</Link>
                            </div>
                        </>
                    )}
                </Empty>
            ) : (
                <>
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Author</th>
                                    <th>Availability</th>
                                    <th className="num">Price</th>
                                    <th className="actions"><span className="sr-only">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((b) => (
                                    <tr key={b.id}>
                                        <td><span className="title-cell"><i style={{ background: spineColor(b.book || b.id) }} />{b.book}</span></td>
                                        <td>{b.author}</td>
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
                                {current * PAGE + 1}–{Math.min(rows.length, (current + 1) * PAGE)} of {rows.length}
                            </span>
                            <div>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPage(current - 1)} disabled={current === 0}>Previous</button>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPage(current + 1)} disabled={current >= pages - 1}>Next</button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </>
    );
};

export default BooksPage;
