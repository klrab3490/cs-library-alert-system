"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentUser } from "@lib/library";
import { areaColor } from "@lib/catalogue";

// Real titles from the department collection, for the shelf illustration.
const SHELF = [
    { title: "Operating System Concepts", subject: "OS", h: 92 },
    { title: "Computer Networks", subject: "NET", h: 78 },
    { title: "Introduction to Algorithms", subject: "ALG", h: 100 },
    { title: "Database System Concepts", subject: "DB", h: 86 },
    { title: "Compilers", subject: "PLC", h: 70 },
    { title: "8051 Microcontroller", subject: "MCU", h: 82 },
    { title: "Software Engineering", subject: "SE", h: 74 },
    { title: "Discrete Mathematics", subject: "TOC", h: 90 },
    { title: "Computer Architecture", subject: "ARC", h: 80, lean: true },
];

const Home = () => {
    const router = useRouter();
    const { user, profile, loading } = useCurrentUser();

    // Signed-in people go straight to their own area.
    useEffect(() => {
        if (!loading && user) router.replace(profile?.usertype === "Admin" ? "/admin" : "/catalogue");
    }, [loading, user, profile, router]);

    return (
        <div className="shell">
            <section className="hero">
                <div>
                    <h1 className="hero-title">Check the shelf before you walk over.</h1>
                    <p className="hero-copy">
                        Search the Computer Science department library, see how many copies are in right now,
                        and borrow one or save it to your wishlist for later.
                    </p>
                    <div className="hero-actions">
                        <Link href="/register" className="btn btn-primary btn-lg">Create account</Link>
                        <Link href="/browse" className="btn btn-secondary btn-lg">Browse the collection</Link>
                    </div>
                </div>

                <div className="shelf" aria-hidden="true">
                    {SHELF.map((b, i) => (
                        <div
                            key={b.title}
                            className={b.lean ? "spine spine-lean" : "spine"}
                            style={{
                                height: `${b.h}%`,
                                background: areaColor(b),
                                animationDelay: `${i * 60}ms`,
                                maxWidth: b.lean ? 44 : 56,
                            }}
                        >
                            <span>{b.title}</span>
                            <b>{b.subject}</b>
                        </div>
                    ))}
                </div>
            </section>

            <section className="how" aria-label="What you can do">
                <div>
                    <h2>Search the catalogue</h2>
                    <p>Search by title or author, or browse by subject, and see how many copies are on the shelf.</p>
                </div>
                <div>
                    <h2>Borrow a copy</h2>
                    <p>Borrow a book that’s in and it shows up under Borrowed until you return it.</p>
                </div>
                <div>
                    <h2>Keep a wishlist</h2>
                    <p>Save books for later, even ones that are all out, and borrow them from your wishlist when they’re back.</p>
                </div>
            </section>
        </div>
    );
};

export default Home;
