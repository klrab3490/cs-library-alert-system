"use client";

import Link from "next/link";
import { useCollection } from "@lib/library";
import { AREAS, SUBJECTS, displayTitle } from "@lib/catalogue";
import { Copies, Empty, PageHeader, Spine, Spinner, Stat } from "@components/ui";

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

    const bySubject = SUBJECTS.map((s) => {
        const list = books.items.filter((b) => b.subject === s.code);
        const total = list.reduce((n, b) => n + Math.max(num(b.total), num(b.available)), 0);
        const shelf = list.reduce((n, b) => n + num(b.available), 0);
        return { ...s, color: AREAS.find((a) => a.id === s.area).color, titles: list.length, total, out: total - shelf };
    }).filter((s) => s.titles > 0);
    const most = Math.max(1, ...bySubject.map((s) => s.total));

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
                                    <td><span className="title-cell"><Spine book={b} small />{displayTitle(b.book)}</span></td>
                                    <td>{b.author}</td>
                                    <td><Copies available={b.available} total={b.total} /></td>
                                    <td className="num">{b.out}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {bySubject.length > 0 && (
                <>
                    <h2 className="section-title section-gap">Copies by subject</h2>
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Subject</th>
                                    <th className="num">Titles</th>
                                    <th>Copies <span className="legend"><i className="legend-in" /> on the shelf <i className="legend-out" /> borrowed</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {bySubject.map((s) => (
                                    <tr key={s.code}>
                                        <td><span className="subject-cell"><i style={{ background: s.color }} />{s.name}</span></td>
                                        <td className="num">{s.titles}</td>
                                        <td>
                                            <span className="bar" title={`${s.total - s.out} on the shelf, ${s.out} borrowed`}>
                                                <span className="bar-track" style={{ width: `${(s.total / most) * 100}%` }}>
                                                    <span className="bar-out" style={{ width: `${(s.out / s.total) * 100}%` }} />
                                                </span>
                                                <span className="bar-label">{s.total - s.out} of {s.total}</span>
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </>
    );
};

export default Overview;
