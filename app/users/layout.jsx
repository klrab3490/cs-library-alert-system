"use client";

import { MdOutlineManageSearch, MdOutlineBookmarkBorder, MdOutlineMenuBook } from "react-icons/md";
import AreaShell from "@components/AreaShell";
import { useCurrentUser, useShelf } from "@lib/library";

const Count = ({ n }) => (n ? <span className="tab-count">{n}</span> : null);

const UserLayout = ({ children }) => {
    const { user } = useCurrentUser();
    const wishlist = useShelf("Wishlist", user?.uid);
    const borrowed = useShelf("Cart", user?.uid);

    const tabs = [
        { href: "/users", label: "Catalogue", icon: <MdOutlineManageSearch size={18} aria-hidden="true" /> },
        { href: "/users/wishlist", label: <>Wishlist <Count n={wishlist.ids.length} /></>, icon: <MdOutlineBookmarkBorder size={18} aria-hidden="true" /> },
        { href: "/users/cart", label: <>Borrowed <Count n={borrowed.ids.length} /></>, icon: <MdOutlineMenuBook size={18} aria-hidden="true" /> },
    ];

    return <AreaShell role="User" tabs={tabs}>{children}</AreaShell>;
};

export default UserLayout;
