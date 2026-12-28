"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
    arrayRemove,
    arrayUnion,
    collection,
    doc,
    onSnapshot,
    runTransaction,
    setDoc,
} from "firebase/firestore";
import { auth, db } from "@lib/firebase.config";
import { withMapping } from "@lib/catalogue";

/* ---------- hooks ---------- */

// Signed-in Firebase user plus their Users/{uid} profile ({ name, email, usertype }).
export function useCurrentUser() {
    const [state, setState] = useState({ user: null, profile: null, loading: true });

    useEffect(() => {
        let unsubProfile = () => {};
        const unsubAuth = onAuthStateChanged(auth, (user) => {
            unsubProfile();
            if (!user) {
                setState({ user: null, profile: null, loading: false });
                return;
            }
            unsubProfile = onSnapshot(
                doc(db, "Users", user.uid),
                (snap) => setState({ user, profile: snap.exists() ? snap.data() : null, loading: false }),
                () => setState({ user, profile: null, loading: false })
            );
        });
        return () => {
            unsubProfile();
            unsubAuth();
        };
    }, []);

    return state;
}

// Live list of every document in a collection, as [{ id, ...data }].
export function useCollection(name) {
    const [state, setState] = useState({ items: [], loading: true, error: null });

    useEffect(() => {
        return onSnapshot(
            collection(db, name),
            (snap) => {
                let items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
                if (name === "Books") items = items.map(withMapping);
                setState({ items, loading: false, error: null });
            },
            (error) => setState({ items: [], loading: false, error })
        );
    }, [name]);

    return state;
}

// Book ids stored on Cart/{uid} or Wishlist/{uid}.
export function useShelf(name, uid) {
    // Tagged with the uid it belongs to, so a stale list never shows for another user.
    const [state, setState] = useState({ key: null, ids: [] });
    const key = uid ? `${name}/${uid}` : null;

    useEffect(() => {
        if (!key) return;
        return onSnapshot(
            doc(db, name, uid),
            (snap) => setState({ key, ids: (snap.exists() && snap.data().books) || [] }),
            () => setState({ key, ids: [] })
        );
    }, [name, uid, key]);

    if (!key) return { ids: [], loading: false };
    return state.key === key ? { ids: state.ids, loading: false } : { ids: [], loading: true };
}

// Borrow and return events on History/{uid}, newest first.
export function useHistory(uid) {
    const [state, setState] = useState({ key: null, events: [] });

    useEffect(() => {
        if (!uid) return;
        return onSnapshot(
            doc(db, "History", uid),
            (snap) => setState({ key: uid, events: (snap.exists() && snap.data().events) || [] }),
            () => setState({ key: uid, events: [] })
        );
    }, [uid]);

    if (!uid) return { events: [], loading: false };
    if (state.key !== uid) return { events: [], loading: true };
    return { events: [...state.events].sort((a, b) => b.at - a.at), loading: false };
}

/* ---------- actions ---------- */

// Records a borrow or return. Best effort: a failure here never undoes the loan.
export async function logHistory(uid, type, book) {
    try {
        await setDoc(
            doc(db, "History", uid),
            { events: arrayUnion({ type, bookId: book.id, title: book.book || "", author: book.author || "", at: Date.now() }) },
            { merge: true }
        );
    } catch {
        // Ignored: history is a convenience, the Cart document is the source of truth.
    }
}

export async function borrowBook(uid, bookId) {
    await runTransaction(db, async (tx) => {
        const bookRef = doc(db, "Books", bookId);
        const cartRef = doc(db, "Cart", uid);
        const [bookSnap, cartSnap] = await Promise.all([tx.get(bookRef), tx.get(cartRef)]);

        if (!bookSnap.exists()) throw new Error("This book is no longer in the catalogue.");
        const cart = (cartSnap.exists() && cartSnap.data().books) || [];
        if (cart.includes(bookId)) throw new Error("You already have this book.");
        const available = Number(bookSnap.data().available) || 0;
        if (available <= 0) throw new Error("No copies are on the shelf right now. Save it to your wishlist instead.");

        tx.update(bookRef, { available: available - 1, borrowedby: arrayUnion(uid) });
        tx.set(cartRef, { books: arrayUnion(bookId) }, { merge: true });
    });
}

export async function returnBook(uid, bookId) {
    await runTransaction(db, async (tx) => {
        const bookRef = doc(db, "Books", bookId);
        const cartRef = doc(db, "Cart", uid);
        const bookSnap = await tx.get(bookRef);

        if (bookSnap.exists()) {
            const { available = 0, total } = bookSnap.data();
            const next = Number(available) + 1;
            tx.update(bookRef, {
                available: total ? Math.min(next, Number(total)) : next,
                borrowedby: arrayRemove(uid),
            });
        }
        tx.set(cartRef, { books: arrayRemove(bookId) }, { merge: true });
    });
}

export async function addToWishlist(uid, bookId) {
    await setDoc(doc(db, "Wishlist", uid), { books: arrayUnion(bookId) }, { merge: true });
}

export async function removeFromWishlist(uid, bookId) {
    await setDoc(doc(db, "Wishlist", uid), { books: arrayRemove(bookId) }, { merge: true });
}

/* ---------- helpers ---------- */

export function errorMessage(error) {
    const code = error?.code || "";
    const map = {
        "auth/invalid-email": "That email address isn't valid.",
        "auth/user-not-found": "No account uses that email. Create one first.",
        "auth/wrong-password": "That password is incorrect.",
        "auth/invalid-credential": "The email or password is incorrect.",
        "auth/invalid-login-credentials": "The email or password is incorrect.",
        "auth/email-already-in-use": "An account already uses that email. Log in instead.",
        "auth/weak-password": "Use a password with at least 6 characters.",
        "auth/popup-closed-by-user": "The Google window was closed before you signed in.",
        "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
        "permission-denied": "You don't have permission to do that.",
    };
    return map[code] || error?.message || "Something went wrong. Try again.";
}
