import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { archivePages } from "../../data/archiveRegistry";
import "./PageViewer.css";

function addCursorBridge(html, pageUrl) {
    const safeBaseUrl = pageUrl
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;");
    const baseTag = `<base href="${safeBaseUrl}">`;
    const mobileStyles = `<style>
        html, body {
            -webkit-overflow-scrolling: touch !important;
        }
        @media (max-width: 700px) {
            html, body {
                width: 100% !important;
                min-width: 0 !important;
                overflow-x: hidden !important;
            }
            body {
                --topic-body-width: 100%;
                --topic-body-width-padding: 0px;
            }
            .sidebar-wrapper {
                display: none !important;
            }
            #main-outlet-wrapper {
                width: 100% !important;
                min-width: 0 !important;
                grid-template-columns: minmax(0, 1fr) !important;
                grid-template-areas: "content" !important;
                gap: 0 !important;
                padding: 0 !important;
            }
            #main-outlet,
            .wrap,
            .topic-post,
            .topic-body,
            .topic-body .cooked {
                width: 100% !important;
                min-width: 0 !important;
                max-width: 100% !important;
            }
            .wrap {
                padding-inline: 8px !important;
            }
            .topic-post,
            .topic-body,
            .topic-body .cooked {
                overflow-wrap: anywhere;
            }
            .topic-body .cooked table {
                display: block;
                max-width: 100%;
                overflow-x: auto;
            }
            img, video {
                max-width: 100% !important;
                height: auto !important;
            }
        }
    </style>`;
    const cursorBridge = `<script>
        document.addEventListener("pointermove", (event) => {
            const target = event.target instanceof Element ? event.target : null;
            window.parent.postMessage({
                type: "archive-cursor",
                x: event.clientX,
                y: event.clientY,
                hovering: Boolean(target && target.closest("a, area"))
            }, "*");
        }, true);
        if (window.matchMedia("(max-width: 700px)").matches) {
            let lastTouchY = null;
            document.addEventListener("touchstart", (event) => {
                lastTouchY = event.touches.length === 1 ? event.touches[0].clientY : null;
            }, { passive: true });
            document.addEventListener("touchmove", (event) => {
                const touch = event.touches[0];
                const scroller = document.scrollingElement;
                if (lastTouchY === null || event.touches.length !== 1 || !scroller) {
                    return;
                }

                const delta = lastTouchY - touch.clientY;
                const previousScrollTop = scroller.scrollTop;
                lastTouchY = touch.clientY;

                requestAnimationFrame(() => {
                    if (delta && scroller.scrollTop === previousScrollTop) {
                        scroller.scrollTop = previousScrollTop + delta;
                    }
                });
            }, { passive: true });
            document.addEventListener("touchend", () => {
                lastTouchY = null;
            }, { passive: true });
        }
        window.addEventListener("blur", () => {
            window.parent.postMessage({ type: "archive-cursor-leave" }, "*");
        });
    </script>`;

    let preparedHtml = html;
    if (/<head\b[^>]*>/i.test(preparedHtml)) {
        preparedHtml = preparedHtml.replace(/<base\b[^>]*>/i, "");
        preparedHtml = preparedHtml.replace(
            /<head\b[^>]*>/i,
            (headTag) => `${headTag}${baseTag}${mobileStyles}`
        );
    } else if (/<html\b[^>]*>/i.test(preparedHtml)) {
        preparedHtml = preparedHtml.replace(
            /<html\b[^>]*>/i,
            (htmlTag) => `${htmlTag}<head>${baseTag}${mobileStyles}`
        );
        if (!/<\/head\s*>/i.test(preparedHtml)) {
            preparedHtml = preparedHtml.replace(/<body\b/i, "</head>$&");
        }
    } else {
        preparedHtml = `<!doctype html><html><head>${baseTag}</head><body>${preparedHtml}</body></html>`;
    }

    if (/<\/body\s*>/i.test(preparedHtml)) {
        return preparedHtml.replace(/<\/body\s*>/i, `${cursorBridge}</body>`);
    }

    return `${preparedHtml}${cursorBridge}`;
}

function LoadedPage({ page, pageUrl, iframeRef }) {
    const [html, setHtml] = useState("");
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const absolutePageUrl = new URL(pageUrl, window.location.href).href;

        async function loadPage() {
            try {
                const response = await fetch(absolutePageUrl, {
                    signal: controller.signal,
                });
                if (!response.ok) {
                    throw new Error(`Request failed with status ${response.status}`);
                }

                const source = await response.text();
                setHtml(addCursorBridge(source, absolutePageUrl));
                setLoadError("");
            } catch (error) {
                if (error.name !== "AbortError") {
                    setLoadError(error.message);
                }
            }
        }

        loadPage();

        return () => controller.abort();
    }, [pageUrl]);

    if (loadError) {
        return (
            <section className="viewer-error">
                <h1>Unable to load discussion</h1>
                <p>{loadError}</p>
            </section>
        );
    }

    return (
        <section className="page-viewer">
            <iframe
                ref={iframeRef}
                srcDoc={html}
                title={page.title}
                className="viewer-frame"
                sandbox="allow-scripts allow-forms"
                scrolling="yes"
                referrerPolicy="no-referrer"
            />
        </section>
    );
}

export default function PageViewer({ iframeRef }) {
    const { pageId } = useParams();
    const page = archivePages.find((item) => item.id === pageId);

    if (!page) {
        return (
            <section className="viewer-error">
                <h1>Discussion not found</h1>
                <p>This discussion does not exist in the archive registry.</p>
            </section>
        );
    }

    const pageUrl = `${import.meta.env.BASE_URL}${page.file.replace(/^\/+/, "")}`;

    return (
        <LoadedPage
            key={pageUrl}
            page={page}
            pageUrl={pageUrl}
            iframeRef={iframeRef}
        />
    );
}
