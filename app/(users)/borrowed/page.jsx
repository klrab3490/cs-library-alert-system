"use client";

import Link from "next/link";
import { useCollection } from "@lib/library";
import useBookActions from "@components/useBookActions";
import { BookRow, Empty, PageHeader, Spinner } from "@components/ui";

const BorrowedPage = () => {
    const { items: books, loading } = useCollection("Books");
    const actions = useBookActions();
    const list = books.filter((b) => actions.borrowedIds.includes(b.id));

    return (
        <>
            <PageHeader title="Borrowed">Books you have out right now. Return a book here once you’ve handed it back.</PageHeader>

            {loading || actions.loading ? (
                <Spinner />
            ) : list.length === 0 ? (
                <Empty title="You haven't borrowed any books">
                    Find a book with a copy on the shelf and borrow it from the catalogue.
                    <div><Link href="/catalogue" className="btn btn-primary">Browse the catalogue</Link></div>
                </Empty>
            ) : (
                <ul className="book-list">
                    {list.map((book) => (
                        <BookRow key={book.id} book={book}>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => actions.giveBack(book)} disabled={actions.pending === book.id}>
                                Return
                            </button>
                        </BookRow>
                    ))}
                </ul>
            )}
        </>
    );
};

export default BorrowedPage;
