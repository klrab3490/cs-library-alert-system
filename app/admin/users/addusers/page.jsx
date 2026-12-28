"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getApps, initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, signOut } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db, firebaseConfig } from "@lib/firebase.config";
import { errorMessage } from "@lib/library";
import { Field, PageHeader, useToast } from "@components/ui";

// A second Firebase app, so creating an account doesn't sign the librarian out.
const secondaryAuth = () => {
    const app = getApps().find((a) => a.name === "account-creator") || initializeApp(firebaseConfig, "account-creator");
    return getAuth(app);
};

const AddPersonPage = () => {
    const router = useRouter();
    const toast = useToast();
    const [form, setForm] = useState({ name: "", email: "", password: "", usertype: "User" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            const creator = secondaryAuth();
            const { user } = await createUserWithEmailAndPassword(creator, form.email.trim(), form.password);
            await setDoc(doc(db, "Users", user.uid), {
                name: form.name.trim(),
                email: form.email.trim(),
                usertype: form.usertype,
                timeStamp: serverTimestamp(),
            });
            await signOut(creator);
            toast(`Added ${form.name.trim() || form.email.trim()}`);
            router.push("/admin/users");
        } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
        }
    };

    return (
        <>
            <PageHeader title="Add a person">Create an account for a student or another librarian. Share the password with them directly.</PageHeader>

            <form className="panel form-grid form-grid-2 narrow" onSubmit={handleSubmit}>
                <div className="span-2">
                    <Field label="Full name" id="name">
                        <input id="name" className="input" required value={form.name} onChange={set("name")} />
                    </Field>
                </div>
                <Field label="Email" id="email">
                    <input id="email" className="input" type="email" required value={form.email} onChange={set("email")} />
                </Field>
                <Field label="Temporary password" id="password" hint="At least 6 characters.">
                    <input id="password" className="input" type="text" autoComplete="off" minLength={6} required value={form.password} onChange={set("password")} />
                </Field>
                <div className="span-2">
                    <Field label="Role" id="usertype" hint="Librarians can manage books and people.">
                        <select id="usertype" className="select" value={form.usertype} onChange={set("usertype")}>
                            <option value="User">Student</option>
                            <option value="Admin">Librarian</option>
                        </select>
                    </Field>
                </div>
                {error && <p className="form-error span-2" role="alert">{error}</p>}
                <div className="form-actions span-2">
                    <Link href="/admin/users" className="btn btn-ghost">Cancel</Link>
                    <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Adding…" : "Add person"}</button>
                </div>
            </form>
        </>
    );
};

export default AddPersonPage;
