import React from "react";
import { redirect, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

import Resume from "./components/Resume";
import Skills from "./components/Skills";
import Quotes from "./components/Quotes";
import Projects from "./components/Projects";
import Library from "./components/Library";
import LikeCard from "./components/LikeCard";
import SocialMedia from "./components/SocialMediaCard";
import GithubCard from "./components/GithubCard";
import Showcase from "./components/ShowCase";
import HomeHeader from "./components/HomeHeader";
import ExperimentsCarousel from "./components/ExperimentsCarousel";
import ProjectsFolder from "./components/ProjectsFolder";
import NFTCard from "./components/NFTCard";
import LightBoardCard from "./components/LightboardCard";
import IDCard from "./components/IDCard";
import { Helmet } from "react-helmet";
import HeroPathMarque from "./components/HeroPathMarque";

export default function Home() {
  const navigate = useNavigate();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <article className="overflow-x-hidden active" id="homearticle">
      {/* <HeroPathMarque /> */}

      <Helmet>
        <title>Sahil Mengji – Developer & Designer</title>
        <meta
          name="description"
          content="Welcome to the personal site of Sahil Mengji – explore my portfolio, resume, creative designs, and experimental projects."
        />
      </Helmet>
      <HomeHeader />
      <div ref={ref} className="gap-5 grid mt-6 w-full h-full bentogrid">
        <GithubCard
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          style={{ gridArea: "github" }}
        />

        <SocialMedia
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{ gridArea: "hsocial" }}
        />

        <Resume
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          style={{ gridArea: "hresume" }}
        />

        <Skills
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          style={{ gridArea: "hskills" }}
        />

        <ProjectsFolder
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          style={{ gridArea: "hshowcase" }}
        />

        <Library
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          style={{ gridArea: "hlibrary" }}
        />

        <ExperimentsCarousel
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          style={{ gridArea: "hexperiments" }}
        />

        <NFTCard
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          style={{ gridArea: "hnft" }}
        />

        <IDCard
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          style={{ gridArea: "hidcard" }}
        />

        <LightBoardCard
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          style={{ gridArea: "hlightboard" }}
        />
        {/* 
        <Projects
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          style={{ gridArea: "hprojects" }}
        /> */}

        <LikeCard
          as={motion.div}
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.6, delay: 0.0 }}
        />
      </div>
    </article>
  );
}
