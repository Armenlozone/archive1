import { useMemo, useState } from "react";
import { Link, useSearchParams, useParams } from "react-router-dom";
import {
    archiveCategories,
    archiveNations,
    archivePages,
} from "../../data/archiveRegistry";
import "./ArchiveBrowser.css";

import usaFlag from "../../assets/icons/flags/usa.svg";
import germanyFlag from "../../assets/icons/flags/germany.svg";
import ussrFlag from "../../assets/icons/flags/ussr.svg";
import britainFlag from "../../assets/icons/flags/britain.svg";
import japanFlag from "../../assets/icons/flags/japan.svg";
import chinaFlag from "../../assets/icons/flags/china.svg";
import italyFlag from "../../assets/icons/flags/italy.svg";
import franceFlag from "../../assets/icons/flags/france.svg";
import swedenFlag from "../../assets/icons/flags/sweden.svg";
import pakistanFlag from "../../assets/icons/flags/pakistan.svg";

const nationFlags = {
    USA: usaFlag,
    Germany: germanyFlag,
    USSR: ussrFlag,
    Britain: britainFlag,
    Japan: japanFlag,
    China: chinaFlag,
    Italy: italyFlag,
    France: franceFlag,
    Sweden: swedenFlag,
    Pakistan: pakistanFlag,
};

export default function ArchiveBrowser() {
    const { category: routeCategory } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const [nationDropdownOpen, setNationDropdownOpen] = useState(false);
    const query = searchParams.get("q") || "";
    const selectedNation = searchParams.get("nation") || "";
    const selectedCategory =
        routeCategory || searchParams.get("category") || "";

    const filteredPages = useMemo(() => {
        const search = query.trim().toLowerCase();

        return archivePages.filter((page) => {
            const category = archiveCategories.find(
                (item) => item.id === page.category
            );

            const matchesCategory =
                !selectedCategory || page.category === selectedCategory;

            const matchesNation =
                !selectedNation ||
                (page.nations || []).some(
                    (nation) =>
                        nation.toLowerCase() === selectedNation.toLowerCase()
                );

            const searchableText = [
                page.title,
                page.description,
                page.id,
                category?.title,
                ...(page.nations || []),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !search || searchableText.includes(search);

            return (
                matchesCategory &&
                matchesNation &&
                matchesSearch
            );
        });
    }, [query, selectedCategory, selectedNation]);

    function updateSearch(value) {
        const next = new URLSearchParams(searchParams);

        if (value) {
            next.set("q", value);
        } else {
            next.delete("q");
        }

        setSearchParams(next);
    }

    function updateNation(value) {
        const next = new URLSearchParams(searchParams);

        if (value) {
            next.set("nation", value);
        } else {
            next.delete("nation");
        }

        setSearchParams(next);
    }

    const categoryTitle = archiveCategories.find(
        (item) => item.id === selectedCategory
    )?.title;

    return (
        <section className="archive-browser">
            <div className="browser-heading">
                <div>
                    <Link to="/" className="browser-back">
                        ← Archive Home
                    </Link>

                    <h1>
                        {categoryTitle || "Browse Archive"}
                    </h1>

                    <p>
                        Browse preserved discussions by subject and nation.
                    </p>
                </div>
            </div>

            <div className="browser-filters">
                <input
                    type="search"
                    value={query}
                    onChange={(event) => updateSearch(event.target.value)}
                    placeholder="Search discussions..."
                    aria-label="Search archived discussions"
                />

                <div className="nation-dropdown">

                    <button
                        type="button"
                        className="nation-dropdown-button"
                        onClick={() => setNationDropdownOpen(!nationDropdownOpen)}
                        aria-expanded={nationDropdownOpen}
                    >
                        {selectedNation && nationFlags[selectedNation] && (
                            <img src={nationFlags[selectedNation]} alt="" />
                        )}

                        <span>{selectedNation || "All Nations"}</span>

                        <span className="dropdown-arrow">
                            {nationDropdownOpen ? "▲" : "▼"}
                        </span>
                    </button>

                    {nationDropdownOpen && (
                        <div className="nation-dropdown-menu">

                            <button
                                type="button"
                                onClick={() => {
                                    updateNation("");
                                    setNationDropdownOpen(false);
                                }}
                            >
                                All Nations
                            </button>

                            {archiveNations.map((nation) => (
                                <button
                                    type="button"
                                    key={nation}
                                    className={selectedNation === nation ? "selected" : ""}
                                    onClick={() => {
                                        updateNation(nation);
                                        setNationDropdownOpen(false);
                                    }}
                                >
                                    {nationFlags[nation] && (
                                        <img src={nationFlags[nation]} alt="" />
                                    )}

                                    <span>{nation}</span>
                                </button>
                            ))}

                        </div>
                    )}

                </div>
            </div>

            <div className="browser-results-header">
                <h2>Discussions</h2>
                <span>{filteredPages.length} results</span>
            </div>

            <div className="discussion-list">
                {filteredPages.length > 0 ? (
                    filteredPages.map((page) => {
                        const category = archiveCategories.find(
                            (item) => item.id === page.category
                        );

                        return (
                            <Link
                                to={`/page/${page.id}`}
                                className="discussion-row"
                                key={page.id}
                            >
                                <div className="discussion-icon">▤</div>

                                <div className="discussion-info">
                                    <h3>{page.title}</h3>

                                    <p>
                                        {page.description ||
                                            "Archived forum discussion."}
                                    </p>

                                    <div className="discussion-tags">
                                        <span>{category?.title || page.category}</span>

                                        {(page.nations || []).map((nation) => (
                                            <span key={nation}>{nation}</span>
                                        ))}
                                    </div>
                                </div>

                                <div className="discussion-meta">
                                    <span>{page.date || "Date unknown"}</span>
                                    <span>View discussion →</span>
                                </div>
                            </Link>
                        );
                    })
                ) : (
                    <div className="browser-empty">
                        <h3>No discussions found</h3>
                        <p>
                            Try changing your search or removing some filters.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}