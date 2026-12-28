"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { MdOutlinePerson, MdOutlineReceiptLong, MdOutlineHistory, MdArrowBack } from "react-icons/md";
import { useCurrentUser } from "@lib/library";
import { Spinner } from "@components/ui";

const LINKS = [
    { href: "/account/profile", label: "Profile", icon: MdOutlinePerson },
    { href: "/account/billing", label: "Billing", icon: MdOutlineReceiptLong },
    { href: "/account/history", label: "History", icon: MdOutlineHistory },
];

// Account pages work for students and librarians alike.
const AccountLayout = ({ children }) => {
    const router = useRouter();
    const pathname = usePathname();
    const { user, profile, loading } = useCurrentUser();

    useEffect(() => {
        if (!loading && !user) router.replace("/login");
    }, [loading, user, router]);

    if (loading || !user) return <Spinner />;
    const home = profile?.usertype === "Admin" ? "/admin" : "/catalogue";

    return (
        <div className="shell page account">
            <Link href={home} className="back-link"><MdArrowBack size={18} aria-hidden="true" /> Back to the library</Link>
            <div className="account-grid">
                <nav className="account-nav" aria-label="Account">
                    {LINKS.map(({ href, label, icon: Icon }) => (
                        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
                            <Icon size={18} aria-hidden="true" /> {label}
                        </Link>
                    ))}
                </nav>
                <div>{children}</div>
            </div>
        </div>
    );
};

export default AccountLayout;
