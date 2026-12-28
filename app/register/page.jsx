"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@lib/firebase.config";
import { errorMessage } from "@lib/library";
import { Field } from "@components/ui";

const RegisterPage = () => {
    const router = useRouter();
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            const { user } = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);
            await setDoc(doc(db, "Users", user.uid), {
                name: form.name.trim(),
                email: form.email.trim(),
                usertype: "User",
                timeStamp: serverTimestamp(),
            });
            router.push("/catalogue");
        } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
        }
    };

    return (
        <div className="shell auth">
            <div className="auth-card">
                <h1 className="auth-title">Create an account</h1>
                <p className="auth-sub">You can borrow books and keep a wishlist once you’re signed up.</p>

                <form className="panel form-grid" onSubmit={handleSubmit}>
                    <Field label="Full name" id="name">
                        <input id="name" className="input" autoComplete="name" required value={form.name} onChange={set("name")} />
                    </Field>
                    <Field label="Email" id="email">
                        <input id="email" className="input" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
                    </Field>
                    <Field label="Password" id="password" hint="At least 6 characters.">
                        <input id="password" className="input" type="password" autoComplete="new-password" minLength={6} required value={form.password} onChange={set("password")} />
                    </Field>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
                        {busy ? "Creating account…" : "Create account"}
                    </button>
                </form>

                <p className="auth-foot">
                    Already have an account? <Link href="/login">Log in</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
