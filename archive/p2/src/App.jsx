import { useState } from "react";
import React from "react";
import { motion } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import "lenis/dist/lenis.css";
// Components
import SideNav from "./components/SideNav";
import Navbar from "./components/Navbar";
import About from "./pages/About/About";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import Resume from "./pages/Resume";
import Portfolio from "./pages/Portfolio";
import Home from "./pages/Home/Home";
import PortfolioSheet from "./components/PortfolioSheet";
import Loader from "./components/Loader";
import Experiments from "./pages/Experiments";
import Footer from "./pages/HomeHero/components/Footer";
import DarkModeToggle from "./components/DarkModeToggle";
import Showcase from "./pages/Showcase/Showcase";
import { Helmet } from "react-helmet";
import HeroBgBlur from "./pages/Home/components/HeroBgBlur";
import HomeHero from "./pages/HomeHero/HomeHero";
import StickyFooter from "./components/StickyFooter";
// import Showcase from "./pages/Showcase"; // Add this import

function App() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetData, setSheetData] = useState({});
  const location = useLocation();

  const sheetHandler = (data = {}) => {
    setSheetOpen(true);
    setSheetData(data);
  };

  // Check if current route is /design for different layout
  const isDesignRoute = location.pathname === "/design";
  // Check if current route is index for footer visibility
  const isIndexRoute = location.pathname === "/";

  if (isDesignRoute) {
    // Completely different routing for /design
    return (
      <>
        <HeroBgBlur />
        <div className="hidden top-4 left-4 fixed App">
          <DarkModeToggle />
        </div>
        <Routes>
          <Route path="/design" element={<Showcase />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <HeroBgBlur />
      <div className="hidden top-4 left-4 fixed App">
        <DarkModeToggle />
      </div>
      <Loader />
      {/* <Spotlight baseColor="50" /> */}

      <Helmet>
        <title>Sahil Mengji</title>
        <meta
          name="description"
          content="Explore the portfolio, resume, designs, and contact of Sahil Mengji – developer and creative technologist."
        />
      </Helmet>

      {isIndexRoute && <HomeHero />}
      <motion.main
        animate={{
          x: sheetOpen ? "-700px" : 0,
          scale: sheetOpen ? 1 : 1,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 50,
        }}
        className="z-0 relative"
      >
        <SideNav />
        <Navbar />

        <div className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/experiments" element={<Experiments />} />
            <Route
              path="/portfolio"
              element={<Portfolio sheetHandler={sheetHandler} />}
            />
            {/* <Route
              path="/showcase"
              element={<Showcase sheetHandler={sheetHandler} />}
            /> */}
          </Routes>
        </div>
      </motion.main>
      <StickyFooter />
      <PortfolioSheet
        sheetOpen={sheetOpen}
        setSheetOpen={setSheetOpen}
        sheetData={sheetData}
      />
      {/* <div className="min-w-full max-w-full h-screen overflow-hidden"></div> */}

      <div
        style={{
          zIndex: 50,
          position: "fixed",
          inset: 0,
          display: "none",
          pointerEvents: "none",
        }}
      >
        {/* Top Blur + Fade */}
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            left: 0,
            height: "8rem",
            background: "linear-gradient(to bottom, #000000ee, transparent)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            maskImage: "linear-gradient(to bottom, black, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />

        {/* Bottom Blur + Fade */}
        <div
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            left: 0,
            height: "8rem",
            background: "linear-gradient(to top, #000000ee, transparent)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            maskImage: "linear-gradient(to top, black, transparent)",
            WebkitMaskImage: "linear-gradient(to top, black, transparent)",
          }}
        />
      </div>
    </>
  );
}

export default App;
