import Nav from "@components/Nav";
import { ToastProvider } from "@components/ui";
import "@styles/global.css";

export const metadata = {
    title: "CS Library",
    description: "Search the Computer Science department library, borrow books and keep a wishlist.",
};

const RootLayout = ({ children }) => (
    <html lang="en">
        <body>
            <ToastProvider>
                <Nav />
                <main>{children}</main>
            </ToastProvider>
        </body>
    </html>
);

export default RootLayout;
