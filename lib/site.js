// The public address of the site, for canonical URLs, the sitemap and social cards.
// Set NEXT_PUBLIC_SITE_URL to override, for example on a custom domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://cs-library-alert-system.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "CS Library";
export const SITE_DESCRIPTION =
    "Search the Computer Science department library, see how many copies are on the shelf, borrow a book or save it to your wishlist.";

// The maker's links, shown in the footer.
export const AUTHOR = {
    name: "Rahul A B",
    github: "https://github.com/klrab3490",
    // Comes from NEXT_PUBLIC_PORTFOLIO_URL, so a custom domain only needs the variable changed.
    portfolio: process.env.NEXT_PUBLIC_PORTFOLIO_URL || "https://rahulab.vercel.app",
};
