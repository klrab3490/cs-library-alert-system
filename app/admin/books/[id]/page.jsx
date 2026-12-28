"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@lib/firebase.config";
import BookForm from "@components/BookForm";
import { Empty, PageHeader, Spinner, useToast } from "@components/ui";

const EditBookPage = () => {
    const { id } = useParams();
    const router = useRouter();
    const toast = useToast();
    const [book, setBook] = useState(undefined);

    useEffect(() => {
        getDoc(doc(db, "Books", id))
            .then((snap) => setBook(snap.exists() ? snap.data() : null))
            .catch(() => setBook(null));
    }, [id]);

    const save = async (data) => {
        await updateDoc(doc(db, "Books", id), { ...data, timeStamp: serverTimestamp() });
        toast(`Saved changes to “${data.book}”`);
        router.push("/admin/books");
    };

    if (book === undefined) return <Spinner />;
    if (book === null)
        return (
            <Empty title="This book isn't in the catalogue">
                It may have been deleted.
                <div><Link href="/admin/books" className="btn btn-primary">Back to books</Link></div>
            </Empty>
        );

    return (
        <>
            <PageHeader title="Edit book">{book.book}</PageHeader>
            <BookForm initial={book} submitLabel="Save changes" busyLabel="Saving…" onSubmit={save} />
        </>
    );
};

export default EditBookPage;
