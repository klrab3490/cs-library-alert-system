"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { History, LogOut, ReceiptText, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/shadcn/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";

const subscribeNothing = () => () => {};
const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

// Option/Alt + Shift + letter, so the shortcuts don't clash with the browser's own.
const ITEMS = [
    { label: "Profile", href: "/account/profile", code: "KeyP", icon: User },
    { label: "Billing", href: "/account/billing", code: "KeyB", icon: ReceiptText },
    { label: "History", href: "/account/history", code: "KeyH", icon: History },
];
const LOGOUT_CODE = "KeyL";

export function initials(name = "") {
    const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
    if (parts.length === 0) return "?";
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

const keys = (code, mac) => {
    const letter = code.replace("Key", "");
    return mac ? `⌥⇧${letter}` : `Alt+Shift+${letter}`;
};

const UserMenu = ({ name, email, role, onLogout }) => {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const mac = useSyncExternalStore(subscribeNothing, isMacPlatform, () => true);

    // The shortcuts work whether or not the menu is open.
    useEffect(() => {
        const onKey = (e) => {
            if (!e.altKey || !e.shiftKey || e.metaKey || e.ctrlKey) return;
            if (e.code === LOGOUT_CODE) {
                e.preventDefault();
                setOpen(false);
                onLogout();
                return;
            }
            const item = ITEMS.find((i) => i.code === e.code);
            if (item) {
                e.preventDefault();
                setOpen(false);
                router.push(item.href);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [router, onLogout]);

    const letters = initials(name || email);

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
                <button type="button" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" aria-label={`Account menu for ${name}`}>
                    <Avatar className="size-9">
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">{letters}</AvatarFallback>
                    </Avatar>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-64">
                <DropdownMenuLabel className="flex items-center gap-3 py-2 font-normal">
                    <Avatar className="size-10">
                        <AvatarFallback className="bg-primary text-primary-foreground font-semibold">{letters}</AvatarFallback>
                    </Avatar>
                    <div className="grid min-w-0 leading-tight">
                        <span className="truncate font-semibold">{name}</span>
                        <span className="truncate text-xs text-muted-foreground">{email}</span>
                        <span className="mt-0.5 text-xs text-muted-foreground">{role}</span>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    {ITEMS.map(({ label, href, code, icon: Icon }) => (
                        <DropdownMenuItem key={href} asChild>
                            <Link href={href}>
                                <Icon /> {label}
                                <DropdownMenuShortcut>{keys(code, mac)}</DropdownMenuShortcut>
                            </Link>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onLogout}>
                    <LogOut /> Log out
                    <DropdownMenuShortcut>{keys(LOGOUT_CODE, mac)}</DropdownMenuShortcut>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default UserMenu;
