import { SITE_URL } from "@lib/site";

export default function sitemap() {
    const lastModified = new Date();
    return [
        { url: `${SITE_URL}/`, lastModified, changeFrequency: "monthly", priority: 1 },
        { url: `${SITE_URL}/browse`, lastModified, changeFrequency: "weekly", priority: 0.9 },
        { url: `${SITE_URL}/register`, lastModified, changeFrequency: "yearly", priority: 0.5 },
        { url: `${SITE_URL}/login`, lastModified, changeFrequency: "yearly", priority: 0.4 },
    ];
}
