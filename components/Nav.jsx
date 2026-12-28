"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@lib/firebase.config";
import { useCurrentUser } from "@lib/library";

const Nav = () => {
    const router = useRouter();
    const { user, profile, loading } = useCurrentUser();

    const logout = async () => {
        await signOut(auth);
        router.push("/");
    };

    const home = profile?.usertype === "Admin" ? "/admin" : user ? "/users" : "/";

    return (
        <header className="site-header">
            <div className="shell site-header-inner">
                <Link href={home} className="brand">
                    <Image src="/assets/images/aces.svg" width={64} height={32} alt="" priority />
                    <span>
                        CS Library
                        <small>Department of Computer Science</small>
                    </span>
                </Link>

                <div className="header-actions">
                    {loading ? null : user ? (
                        <>
                            <div className="who">
                                <strong>{profile?.name || user.displayName || user.email}</strong>
                                <span>{profile?.usertype === "Admin" ? "Librarian" : "Student"}</span>
                            </div>
                            <button type="button" onClick={logout} className="btn btn-secondary btn-sm">
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
                            <Link href="/register" className="btn btn-primary btn-sm">Create account</Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Nav;
