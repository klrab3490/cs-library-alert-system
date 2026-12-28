"use client";

import Image from "next/image";
import { useState } from "react";
import { areaColor, displayTitle, subjectOf } from "@lib/catalogue";

// Open Library cover ids are stored on each book as `cover`.
// default=false makes a missing cover fail, so the drawn cover shows instead.
export const coverUrl = (id, size = "M") => `https://covers.openlibrary.org/b/id/${id}-${size}.jpg?default=false`;

// The book's cover, or a drawn one in its subject colour when there's no photo.
export default function BookCover({ book, className = "" }) {
    const [failed, setFailed] = useState(false);
    const subject = subjectOf(book);
    const title = displayTitle(book.book);

    if (book.cover && !failed) {
        return (
            <Image
                src={coverUrl(book.cover)}
                alt={`Cover of ${title}`}
                width={180}
                height={270}
                unoptimized
                loading="lazy"
                className={`cover-img ${className}`}
                onError={() => setFailed(true)}
            />
        );
    }

    return (
        <span className={`cover-drawn ${className}`} style={{ "--spine": areaColor(book) }} role="img" aria-label={`${title}, no cover photo`}>
            <span className="cover-drawn-title">{title}</span>
            <span className="cover-drawn-author">{String(book.author || "").split(",")[0]}</span>
            <span className="cover-drawn-code">{subject.code}</span>
        </span>
    );
}
