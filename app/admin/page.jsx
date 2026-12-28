"use client";

import Link from "next/link";
import { useCollection, spineColor } from "@lib/library";
import { Copies, Empty, PageHeader, Spinner, Stat } from "@components/ui";

const Overview = () => {
    const books = useCollection("Books");
    const users = useCollection("Users");

    if (books.loading || users.loading) return <Spinner />;

    const num = (v) => Number(v) || 0;
    const copies = books.items.reduce((s, b) => s + Math.max(num(b.total), num(b.available)), 0);
    const onShelf = books.items.reduce((s, b) => s + num(b.available), 0);
    const students = users.items.filter((u) => u.usertype !== "Admin").length;

    const out = books.items
        .map((b) => ({ ...b, out: Math.max(0, num(b.total) - num(b.available)) }))
        .filter((b) => b.out > 0)
        .sort((a, b) => b.out - a.out)
        .slice(0, 8);

    return (
        <>
            <PageHeader
                title="Overview"
                aside={<Link href="/admin/books/addbook" className="btn btn-primary">Add a book</Link>}
            >
                The state of the department collection right now.
            </PageHeader>

            <div className="stats" style={{ "--cols": 4 }}>
                <Stat value={books.items.length} label="Titles" href="/admin/books" />
                <Stat value={onShelf} label="Copies on the shelf" />
                <Stat value={copies - onShelf} label="Copies borrowed" />
                <Stat value={students} label="Students" href="/admin/users" />
            </div>

            <h2 className="section-title">Borrowed right now</h2>
            {out.length === 0 ? (
                <Empty title="Every copy is on the shelf">Borrowed books will appear here.</Empty>
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Author</th>
                                <th>Availability</th>
                                <th className="num">Out</th>
                            </tr>
                        </thead>
                        <tbody>
                            {out.map((b) => (
                                <tr key={b.id}>
                                    <td><span className="title-cell"><i style={{ background: spineColor(b.book || b.id) }} />{b.book}</span></td>
                                    <td>{b.author}</td>
                                    <td><Copies available={b.available} total={b.total} /></td>
                                    <td className="num">{b.out}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
};

export default Overview;
