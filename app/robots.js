import { SITE_URL } from "@lib/site";

// Public pages can be indexed; signed-in areas are private to each person.
export default function robots() {
    return {
        rules: [
            {
                userAgent: "*",
                allow: ["/", "/browse", "/login", "/register"],
                disallow: ["/admin", "/catalogue", "/wishlist", "/borrowed", "/account", "/users"],
            },
        ],
        sitemap: `${SITE_URL}/sitemap.xml`,
        host: SITE_URL,
    };
}
