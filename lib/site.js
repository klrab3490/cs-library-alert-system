// The public address of the site, for canonical URLs, the sitemap and social cards.
// Set NEXT_PUBLIC_SITE_URL to override, for example on a custom domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://cs-library-alert-system.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "CS Library";
export const SITE_DESCRIPTION =
    "Search the Computer Science department library, see how many copies are on the shelf, borrow a book or save it to your wishlist.";
