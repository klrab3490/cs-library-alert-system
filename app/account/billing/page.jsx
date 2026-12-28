"use client";

import { useCollection, useCurrentUser, useShelf } from "@lib/library";
import { displayTitle } from "@lib/catalogue";
import { Empty, PageHeader, Spinner } from "@components/ui";

const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const BillingPage = () => {
    const { user } = useCurrentUser();
    const borrowed = useShelf("Cart", user?.uid);
    const { items: books, loading } = useCollection("Books");
    const out = books.filter((b) => borrowed.ids.includes(b.id));
    const value = out.reduce((sum, b) => sum + (Number(b.price) || 0), 0);

    return (
        <>
            <PageHeader title="Billing">Borrowing from the department library is free.</PageHeader>

            <div className="balance">
                <div>
                    <p className="balance-label">Amount due</p>
                    <p className="balance-value">{rupees(0)}</p>
                </div>
                <p className="balance-note">You have nothing to pay.</p>
            </div>

            <h2 className="section-title">Books you have out</h2>
            <p className="page-lede">The list price of each book is shown for reference.</p>

            {loading || borrowed.loading ? (
                <Spinner />
            ) : out.length === 0 ? (
                <Empty title="No books out">Books you borrow will be listed here.</Empty>
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead><tr><th>Book</th><th className="num">List price</th></tr></thead>
                        <tbody>
                            {out.map((b) => (
                                <tr key={b.id}>
                                    <td>{displayTitle(b.book)}<small className="cell-sub">{b.author}</small></td>
                                    <td className="num">{b.price ? rupees(b.price) : "–"}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot><tr><td>Total list price</td><td className="num">{rupees(value)}</td></tr></tfoot>
                    </table>
                </div>
            )}
        </>
    );
};

export default BillingPage;
