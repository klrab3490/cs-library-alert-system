import Link from "next/link";
import { FaGithub } from "react-icons/fa6";
import { MdOutlineOpenInNew } from "react-icons/md";
import { AUTHOR, SITE_NAME } from "@lib/site";

const Footer = () => (
    <footer className="site-footer">
        <div className="shell site-footer-inner">
            <p className="site-footer-about">
                <span><strong>{SITE_NAME}</strong>, Department of Computer Science</span>
                <Link href="/browse">Browse the collection</Link>
            </p>
            <p className="site-footer-credit">
                <span>Built by {AUTHOR.name}</span>
                <a href={AUTHOR.github} target="_blank" rel="noopener noreferrer" className="site-footer-ext">
                    <FaGithub size={15} aria-hidden="true" /> GitHub
                </a>
                {AUTHOR.portfolio && (
                    <a href={AUTHOR.portfolio} target="_blank" rel="noopener noreferrer" className="site-footer-ext">
                        Portfolio <MdOutlineOpenInNew size={14} aria-hidden="true" />
                    </a>
                )}
            </p>
        </div>
    </footer>
);

export default Footer;
