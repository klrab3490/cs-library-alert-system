"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { browserSessionPersistence, setPersistence, signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { FcGoogle } from "react-icons/fc";
import { auth, db, provider } from "@lib/firebase.config";
import { errorMessage } from "@lib/library";
import { Field } from "@components/ui";

const LoginPage = () => {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    // Sends the person to their area; Google users without a profile get a student one.
    const routeUser = async (user) => {
        const ref = doc(db, "Users", user.uid);
        const snap = await getDoc(ref);
        let role = snap.exists() ? snap.data().usertype : null;
        if (!snap.exists()) {
            await setDoc(ref, {
                name: user.displayName || user.email,
                email: user.email,
                usertype: "User",
                timeStamp: serverTimestamp(),
            });
            role = "User";
        }
        router.push(role === "Admin" ? "/admin" : "/catalogue");
    };

    const run = async (signIn) => {
        setError("");
        setBusy(true);
        try {
            await setPersistence(auth, browserSessionPersistence);
            const { user } = await signIn();
            await routeUser(user);
        } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
        }
    };

    const handleLogin = (e) => {
        e.preventDefault();
        run(() => signInWithEmailAndPassword(auth, email.trim(), password));
    };

    return (
        <div className="shell auth">
            <div className="auth-card">
                <h1 className="auth-title">Log in</h1>
                <p className="auth-sub">Use your college Google account or your email and password.</p>

                <div className="panel">
                    <button type="button" className="btn btn-secondary btn-lg btn-block" onClick={() => run(() => signInWithPopup(auth, provider))} disabled={busy}>
                        <FcGoogle size={20} aria-hidden="true" />
                        Continue with Google
                    </button>

                    <div className="divider">or</div>

                    <form className="form-grid" onSubmit={handleLogin} noValidate>
                        <Field label="Email" id="email">
                            <input id="email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                        </Field>
                        <Field label="Password" id="password">
                            <input id="password" className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                        </Field>
                        {error && <p className="form-error" role="alert">{error}</p>}
                        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy || !email || !password}>
                            {busy ? "Logging in…" : "Log in"}
                        </button>
                    </form>
                </div>

                <p className="auth-foot">
                    New here? <Link href="/register">Create an account</Link>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
