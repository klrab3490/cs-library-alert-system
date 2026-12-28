import BrowseCatalogue from "./BrowseCatalogue";

export const metadata = {
    title: "Browse the collection",
    description:
        "Browse books in the Computer Science department library by subject, type of book, author, edition and price. Log in to borrow a copy or save it to your wishlist.",
    alternates: { canonical: "/browse" },
};

export default function BrowsePage() {
    return <BrowseCatalogue />;
}
