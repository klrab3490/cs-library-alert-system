"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentUser } from "@lib/library";
import { Spinner } from "@components/ui";

// Signed-in area: checks the role, then shows the section tabs and the page.
const AreaShell = ({ role, tabs, children }) => {
    const router = useRouter();
    const pathname = usePathname();
    const { user, profile, loading } = useCurrentUser();
    const userRole = profile?.usertype;

    useEffect(() => {
        if (loading) return;
        if (!user) router.replace("/login");
        else if (role === "Admin" && userRole !== "Admin") router.replace("/catalogue");
        else if (role === "User" && userRole === "Admin") router.replace("/admin");
    }, [loading, user, userRole, role, router]);

    const allowed = user && (role === "Admin" ? userRole === "Admin" : userRole !== "Admin");
    if (loading || !allowed) return <Spinner />;

    const isActive = (href) =>
        href === tabs[0].href ? pathname === href : pathname === href || pathname.startsWith(href + "/");

    return (
        <>
            <nav className="tabs" aria-label="Sections">
                <div className="shell">
                    <ul>
                        {tabs.map((t) => (
                            <li key={t.href}>
                                <Link href={t.href} className="tab" aria-current={isActive(t.href) ? "page" : undefined}>
                                    {t.icon}
                                    {t.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </nav>
            <div className="shell page">{children}</div>
        </>
    );
};

export default AreaShell;
