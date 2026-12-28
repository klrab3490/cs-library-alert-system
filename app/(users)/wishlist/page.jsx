"use client";

import Link from "next/link";
import { useCollection } from "@lib/library";
import useBookActions from "@components/useBookActions";
import { BookRow, Empty, PageHeader, Spinner } from "@components/ui";

const WishlistPage = () => {
    const { items: books, loading } = useCollection("Books");
    const actions = useBookActions();
    const list = books.filter((b) => actions.wishlistIds.includes(b.id));

    return (
        <>
            <PageHeader title="Wishlist">Books you’ve saved for later. Borrow one here when a copy is on the shelf.</PageHeader>

            {loading || actions.loading ? (
                <Spinner />
            ) : list.length === 0 ? (
                <Empty title="Your wishlist is empty">
                    Save books from the catalogue to keep track of them.
                    <div><Link href="/catalogue" className="btn btn-primary">Browse the catalogue</Link></div>
                </Empty>
            ) : (
                <ul className="book-list">
                    {list.map((book) => {
                        const busy = actions.pending === book.id;
                        const has = actions.borrowedIds.includes(book.id);
                        const out = Number(book.available) <= 0;
                        return (
                            <BookRow key={book.id} book={book}>
                                {!has && (
                                    <button type="button" className="btn btn-primary btn-sm" onClick={() => actions.borrowFromWishlist(book)} disabled={busy || out} title={out ? "No copies on the shelf" : undefined}>
                                        Borrow
                                    </button>
                                )}
                                <button type="button" className="btn btn-ghost btn-sm" onClick={() => actions.unsave(book)} disabled={busy}>Remove</button>
                            </BookRow>
                        );
                    })}
                </ul>
            )}
        </>
    );
};

export default WishlistPage;
