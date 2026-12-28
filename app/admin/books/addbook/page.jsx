"use client";

import { useRouter } from "next/navigation";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@lib/firebase.config";
import BookForm from "@components/BookForm";
import { PageHeader, useToast } from "@components/ui";

const AddBookPage = () => {
    const router = useRouter();
    const toast = useToast();

    const add = async (data) => {
        await addDoc(collection(db, "Books"), { ...data, borrowedby: [], timeStamp: serverTimestamp() });
        toast(`Added “${data.book}”`);
        router.push("/admin/books");
    };

    return (
        <>
            <PageHeader title="Add a book">Add a title to the catalogue. Students can borrow it as soon as it’s saved.</PageHeader>
            <BookForm submitLabel="Add book" busyLabel="Adding…" onSubmit={add} />
        </>
    );
};

export default AddBookPage;
