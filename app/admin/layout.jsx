"use client";

import { MdOutlineSpaceDashboard, MdOutlineLibraryBooks, MdOutlinePeopleAlt } from "react-icons/md";
import AreaShell from "@components/AreaShell";

const tabs = [
    { href: "/admin", label: "Overview", icon: <MdOutlineSpaceDashboard size={18} aria-hidden="true" /> },
    { href: "/admin/books", label: "Books", icon: <MdOutlineLibraryBooks size={18} aria-hidden="true" /> },
    { href: "/admin/users", label: "People", icon: <MdOutlinePeopleAlt size={18} aria-hidden="true" /> },
];

const AdminLayout = ({ children }) => (
    <AreaShell role="Admin" tabs={tabs}>{children}</AreaShell>
);

export default AdminLayout;
