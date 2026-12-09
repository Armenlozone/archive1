import { useRef } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import CursorDot from "./components/CursorDot/CursorDot";
import Home from "./pages/Home/Home";
import About from "./pages/About/About";
import ArchiveBrowser from "./pages/ArchiveBrowser/ArchiveBrowser";
import PageViewer from "./pages/ArchiveBrowser/PageViewer";

import "./App.css";

function App() {
    const viewerFrameRef = useRef(null);
    const { pathname } = useLocation();
    const isPageViewer = pathname.startsWith("/page/");

    return (
        <>
            <Navbar fullWidth={isPageViewer} />
            <CursorDot iframeRef={viewerFrameRef} />

            <main className={`page-content${isPageViewer ? " page-viewer-content" : ""}`}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/browse" element={<ArchiveBrowser />} />
                    <Route path="/browse/:category" element={<ArchiveBrowser />} />
                    <Route
                        path="/page/:pageId"
                        element={<PageViewer iframeRef={viewerFrameRef} />}
                    />
                    <Route path="/about" element={<About />} />
                </Routes>
            </main>
        </>
    );
}

export default App;