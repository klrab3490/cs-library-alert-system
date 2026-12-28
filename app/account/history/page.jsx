"use client";

import { useCurrentUser, useHistory } from "@lib/library";
import { displayTitle } from "@lib/catalogue";
import { Empty, PageHeader, Spinner } from "@components/ui";

const when = (at) =>
    new Date(at).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const HistoryPage = () => {
    const { user } = useCurrentUser();
    const { events, loading } = useHistory(user?.uid);

    return (
        <>
            <PageHeader title="History">Every book you’ve borrowed and returned, newest first.</PageHeader>

            {loading ? (
                <Spinner />
            ) : events.length === 0 ? (
                <Empty title="Nothing here yet">Books you borrow and return from now on will appear here.</Empty>
            ) : (
                <ol className="history">
                    {events.map((e) => (
                        <li key={`${e.at}-${e.bookId}-${e.type}`} className="history-item">
                            <span className={`history-type history-${e.type}`}>{e.type === "borrow" ? "Borrowed" : "Returned"}</span>
                            <span className="history-book">
                                <strong>{displayTitle(e.title)}</strong>
                                {e.author && <span>{e.author}</span>}
                            </span>
                            <time dateTime={new Date(e.at).toISOString()}>{when(e.at)}</time>
                        </li>
                    ))}
                </ol>
            )}
        </>
    );
};

export default HistoryPage;
