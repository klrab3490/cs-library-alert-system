"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@lib/firebase.config";
import { useCurrentUser } from "@lib/library";
import UserMenu from "@components/UserMenu";
import { ModeToggle } from "@components/ModeToggle";

const Nav = () => {
    const router = useRouter();
    const { user, profile, loading } = useCurrentUser();

    const logout = useCallback(async () => {
        await signOut(auth);
        router.push("/");
    }, [router]);

    const home = profile?.usertype === "Admin" ? "/admin" : user ? "/catalogue" : "/";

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
                    <ModeToggle />
                    {loading ? null : user ? (
                        <UserMenu
                            name={profile?.name || user.displayName || user.email}
                            email={profile?.email || user.email}
                            role={profile?.usertype === "Admin" ? "Librarian" : "Student"}
                            onLogout={logout}
                        />
                    ) : (
                        <>
                            <Link href="/browse" className="btn btn-ghost btn-sm nav-browse">Browse</Link>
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
