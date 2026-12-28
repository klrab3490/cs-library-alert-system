"use client";

import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@lib/firebase.config";
import { errorMessage, useCurrentUser } from "@lib/library";
import { initials } from "@components/UserMenu";
import { Field, PageHeader, useToast } from "@components/ui";

const formatDate = (ts) =>
    ts?.toDate ? ts.toDate().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "Not recorded";

const ProfilePage = () => {
    const toast = useToast();
    const { user, profile } = useCurrentUser();
    const current = profile?.name || user?.displayName || "";
    const [draft, setDraft] = useState(null);
    const [busy, setBusy] = useState(false);
    const name = draft ?? current;
    const changed = name.trim() && name.trim() !== current;

    const save = async (e) => {
        e.preventDefault();
        if (!changed) return;
        setBusy(true);
        try {
            await updateDoc(doc(db, "Users", user.uid), { name: name.trim() });
            setDraft(null);
            toast("Name updated");
        } catch (err) {
            toast(errorMessage(err), "error");
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <PageHeader title="Profile">Your name is shown to librarians when you borrow a book.</PageHeader>

            <div className="panel">
                <div className="profile-head">
                    <span className="avatar avatar-xl" aria-hidden="true">{initials(current || user?.email)}</span>
                    <div>
                        <p className="profile-name">{current || "No name yet"}</p>
                        <p className="profile-sub">{profile?.usertype === "Admin" ? "Librarian" : "Student"}</p>
                    </div>
                </div>

                <form className="form-grid" onSubmit={save}>
                    <Field label="Name" id="profile-name">
                        <input id="profile-name" className="input" value={name} onChange={(e) => setDraft(e.target.value)} autoComplete="name" required />
                    </Field>
                    <Field label="Email" id="profile-email" hint="Your email is your login, so it can't be changed here.">
                        <input id="profile-email" className="input" value={profile?.email || user?.email || ""} readOnly />
                    </Field>
                    <dl className="facts">
                        <div><dt>Member since</dt><dd>{formatDate(profile?.timeStamp)}</dd></div>
                    </dl>
                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary" disabled={!changed || busy}>
                            {busy ? "Saving…" : "Save name"}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default ProfilePage;
