"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "@lib/firebase.config";
import { errorMessage, useCollection, useCurrentUser } from "@lib/library";
import { Empty, PageHeader, Spinner, useToast } from "@components/ui";

const PeoplePage = () => {
    const toast = useToast();
    const { user } = useCurrentUser();
    const { items, loading } = useCollection("Users");
    const [query, setQuery] = useState("");

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items
            .filter((u) => !q || `${u.name} ${u.email}`.toLowerCase().includes(q))
            .sort((a, b) => (a.usertype === b.usertype ? String(a.name).localeCompare(String(b.name)) : a.usertype === "Admin" ? -1 : 1));
    }, [items, query]);

    const remove = async (person) => {
        if (!window.confirm(`Remove ${person.name || person.email}? They'll lose access to the library app.`)) return;
        try {
            await deleteDoc(doc(db, "Users", person.id));
            toast(`Removed ${person.name || person.email}`);
        } catch (err) {
            toast(errorMessage(err), "error");
        }
    };

    return (
        <>
            <PageHeader title="People" aside={<Link href="/admin/users/addusers" className="btn btn-primary">Add a person</Link>}>
                {loading ? "Loading…" : `${items.length} accounts: students and librarians.`}
            </PageHeader>

            <div className="search">
                <FiSearch size={18} aria-hidden="true" />
                <label htmlFor="q" className="sr-only">Search by name or email</label>
                <input id="q" className="input" type="search" placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>

            {loading ? (
                <Spinner />
            ) : rows.length === 0 ? (
                <Empty title={query ? `Nobody matches “${query}”` : "No accounts yet"} />
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th className="actions"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.name || "–"}</td>
                                    <td>{p.email}</td>
                                    <td>
                                        <span className={p.usertype === "Admin" ? "role role-admin" : "role"}>
                                            {p.usertype === "Admin" ? "Librarian" : "Student"}
                                        </span>
                                    </td>
                                    <td className="actions">
                                        {p.id === user?.uid ? (
                                            <span className="field-hint">You</span>
                                        ) : (
                                            <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(p)}>Remove</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
};

export default PeoplePage;
