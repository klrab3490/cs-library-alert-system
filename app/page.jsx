"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentUser, spineColor } from "@lib/library";

// Real titles from the department collection, for the shelf illustration.
const SHELF = [
    { title: "Operating System Concepts", h: 92 },
    { title: "Computer Networks", h: 78 },
    { title: "Introduction to Algorithms", h: 100 },
    { title: "Database System Concepts", h: 86 },
    { title: "Compilers", h: 70 },
    { title: "8051 Microcontroller", h: 82 },
    { title: "Digital Design", h: 74 },
    { title: "Discrete Mathematics", h: 90 },
    { title: "Computer Architecture", h: 80, lean: true },
];

const Home = () => {
    const router = useRouter();
    const { user, profile, loading } = useCurrentUser();

    // Signed-in people go straight to their own area.
    useEffect(() => {
        if (!loading && user) router.replace(profile?.usertype === "Admin" ? "/admin" : "/users");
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
                        <Link href="/login" className="btn btn-secondary btn-lg">Log in</Link>
                    </div>
                </div>

                <div className="shelf" aria-hidden="true">
                    {SHELF.map((b, i) => (
                        <div
                            key={b.title}
                            className={b.lean ? "spine spine-lean" : "spine"}
                            style={{
                                height: `${b.h}%`,
                                background: spineColor(b.title),
                                animationDelay: `${i * 60}ms`,
                                maxWidth: b.lean ? 44 : 56,
                            }}
                        >
                            <span>{b.title}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="how" aria-label="What you can do">
                <div>
                    <h2>Search the catalogue</h2>
                    <p>Find any book in the department collection by title and see how many copies are in.</p>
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
