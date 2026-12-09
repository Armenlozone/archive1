import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import "./Navbar.css";

export default function Navbar({ fullWidth = false }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);

    return (
        <header className={`navbar${fullWidth ? " navbar-full-width" : ""}`}>
            <div className="navbar-title">
                <Link to="/" onClick={closeMenu}>Armenlozone Archive</Link>
                <p className="navbar-subtitle">
                    War Thunder Forum Preservation Project
                </p>
            </div>

            <button
                className="mobile-menu-button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
            >
                ☰
            </button>

            <nav className={`navbar-links ${menuOpen ? "mobile-open" : ""}`}>
                <NavLink to="/" onClick={closeMenu} end>Home</NavLink>
                <NavLink to="/browse" onClick={closeMenu}>Browse</NavLink>
                <NavLink to="/about" onClick={closeMenu}>About</NavLink>
            </nav>
        </header>
    );
}