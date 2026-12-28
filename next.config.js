/** @type {import('next').NextConfig} */

// Student pages live in app/(users), a route group, so they're served at
// /catalogue, /wishlist and /borrowed. Old /users links redirect there.
const nextConfig = {
    images: {
        // Book covers come from Open Library.
        remotePatterns: [new URL("https://covers.openlibrary.org/b/id/**")],
    },
    async redirects() {
        return [
            { source: "/users", destination: "/catalogue", permanent: false },
            { source: "/users/wishlist", destination: "/wishlist", permanent: false },
            { source: "/users/cart", destination: "/borrowed", permanent: false },
        ];
    },
};

module.exports = nextConfig;
