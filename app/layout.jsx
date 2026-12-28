import Footer from "@components/Footer";
import Nav from "@components/Nav";
import { ToastProvider } from "@components/ui";
import { ThemeProvider } from "@components/ThemeProvider";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@lib/site";
import "@styles/global.css";

export const metadata = {
    metadataBase: new URL(SITE_URL),
    title: { default: `${SITE_NAME} · Department of Computer Science`, template: `%s · ${SITE_NAME}` },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    keywords: ["computer science library", "department library", "borrow books", "CS textbooks", "library catalogue"],
    alternates: { canonical: "/" },
    openGraph: {
        type: "website",
        siteName: SITE_NAME,
        title: SITE_NAME,
        description: SITE_DESCRIPTION,
        url: "/",
        locale: "en_IN",
    },
    twitter: { card: "summary", title: SITE_NAME, description: SITE_DESCRIPTION },
    robots: { index: true, follow: true },
};

export const viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#171d24" },
    ],
};

const RootLayout = ({ children }) => (
    // Browser extensions often add attributes to <html> before React hydrates.
    <html lang="en" suppressHydrationWarning>
        <body>
            <ThemeProvider>
                <ToastProvider>
                    <Nav />
                    <main>{children}</main>
                    <Footer />
                </ToastProvider>
            </ThemeProvider>
        </body>
    </html>
);

export default RootLayout;
