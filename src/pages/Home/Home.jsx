import { Link } from "react-router-dom";
import "./Home.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { archiveCategories } from "../../data/archiveRegistry";

import aircraftIcon from "../../assets/icons/jet.svg";
import groundIcon from "../../assets/icons/tank.svg";
import helicopterIcon from "../../assets/icons/helicopter.svg";
import navalIcon from "../../assets/icons/ship.svg";
import generalIcon from "../../assets/icons/article.svg";
import weaponryIcon from "../../assets/icons/rocket.svg";

export default function Home() {

    const categoryIcons = {
        aircraft: aircraftIcon,
        ground: groundIcon,
        helicopter: helicopterIcon,
        naval: navalIcon,
        general: generalIcon,
        weaponry: weaponryIcon,
    };

    const navigate = useNavigate();
    const [search, setSearch] = useState("");

    function handleSearch(event) {
        event.preventDefault();

        navigate(`/browse?q=${encodeURIComponent(search)}`);
    }
    return (
        <section className="archive-home">
            <div className="archive-intro">
                <h1>WAR THUNDER FORUM ARCHIVE</h1>
                <p>
                    Preserving the discussions, research and history
                    of the War Thunder community. (anyone can contribute to the archive, just contact me (see the about page))
                </p>
            </div>

            <form className="archive-search" onSubmit={handleSearch}>
                <span>⌕</span>

                <input
                    type="search"
                    placeholder="Search archived discussions..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />

                <button type="submit">Search</button>
            </form>

            <section className="archive-categories">
                <h2>Browse Categories</h2>
                <div className="category-grid">
                    {archiveCategories.map((category) => (
                        <Link
                            to={`/browse/${category.id}`}
                            className="category-card"
                            key={category.id}
                        >
                            <div className="category-icon">
                                <img src={categoryIcons[category.id]} alt="" />
                            </div>

                            <div>
                                <h3>{category.title}</h3>
                                <p>{category.description}</p>
                            </div>

                            <span className="category-arrow">→</span>
                        </Link>
                    ))}
                </div>
            </section>

            <footer className="archive-footer">
                Armenlozone Archive © 2026
            </footer>
        </section>
    );
}