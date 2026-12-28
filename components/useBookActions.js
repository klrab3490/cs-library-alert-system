"use client";

import { useState } from "react";
import {
    addToWishlist,
    borrowBook,
    errorMessage,
    logHistory,
    removeFromWishlist,
    returnBook,
    useCurrentUser,
    useShelf,
} from "@lib/library";
import { useToast } from "@components/ui";

// The signed-in student's borrowed and wishlist ids, plus the actions on them.
export default function useBookActions() {
    const toast = useToast();
    const { user } = useCurrentUser();
    const uid = user?.uid;
    const borrowed = useShelf("Cart", uid);
    const wishlist = useShelf("Wishlist", uid);
    const [pending, setPending] = useState(null);

    const act = (bookId, fn, done, log) => async () => {
        if (!uid) return;
        setPending(bookId);
        try {
            await fn(uid, bookId);
            if (log) logHistory(uid, log.type, log.book);
            toast(done);
        } catch (err) {
            toast(errorMessage(err), "error");
        } finally {
            setPending(null);
        }
    };

    return {
        uid,
        borrowedIds: borrowed.ids,
        wishlistIds: wishlist.ids,
        loading: borrowed.loading || wishlist.loading,
        pending,
        borrow: (book) => act(book.id, borrowBook, `Borrowed “${book.book}”`, { type: "borrow", book })(),
        giveBack: (book) => act(book.id, returnBook, `Returned “${book.book}”`, { type: "return", book })(),
        save: (book) => act(book.id, addToWishlist, `Saved “${book.book}” to your wishlist`)(),
        unsave: (book) => act(book.id, removeFromWishlist, `Removed “${book.book}” from your wishlist`)(),
        borrowFromWishlist: (book) =>
            act(book.id, async (u, id) => {
                await borrowBook(u, id);
                await removeFromWishlist(u, id);
            }, `Borrowed “${book.book}”`, { type: "borrow", book })(),
    };
}
