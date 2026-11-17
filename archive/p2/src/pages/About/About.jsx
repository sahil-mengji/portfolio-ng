import React, { useEffect, useRef, useState } from "react";
import { useQueryState } from "nuqs";
import Header from "./components/Header";
import Skills from "./components/Skills";
import Clients from "./components/Clients";
import Testimonial from "./components/Testimonial";
import Experience from "./components/Experience";
import Services from "./components/Services";
import Education from "./components/Education";
import { Helmet } from "react-helmet";

export default function About() {
  // Get the active section from URL state
  const [activeSection, setActiveSection] = useQueryState("section", {
    defaultValue: "bio",
  });

  // Flag to prevent observer updates during programmatic scrolling
  const isScrollingRef = useRef(false);
  // Flag to track if section change was triggered by our IntersectionObserver
  const isInternalChangeRef = useRef(false);
  // Timeout ref to clear any pending scroll operations
  const scrollTimeoutRef = useRef(null);
  // Previous section ref to track changes
  const prevSectionRef = useRef(activeSection);

  // Handle scrolling to section when activeSection changes from external sources
  useEffect(() => {
    // Skip if this change was triggered by our IntersectionObserver
    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }

    // Only scroll if the section actually changed
    if (prevSectionRef.current !== activeSection) {
      prevSectionRef.current = activeSection;

      const element = document.getElementById(activeSection);
      if (element) {
        // Set flag to prevent observer updates during programmatic scrolling
        isScrollingRef.current = true;

        // Clear any pending scroll operations
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }

        // Calculate position with offset
        const offset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - offset;

        // Perform smooth scroll
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });

        // Reset flag after animation completes (typical scroll animation takes ~500ms)
        scrollTimeoutRef.current = setTimeout(() => {
          isScrollingRef.current = false;
        }, 600);
      }
    }
  }, [activeSection]);

  // Set up Intersection Observer to detect which section is in view
  useEffect(() => {
    const sections = [
      "bio",
      "services",
      "experience",
      "skills",
      "education",
      "testimonial",
      "clients",
    ];

    // Create observer with appropriate options
    const observer = new IntersectionObserver(
      (entries) => {
        // Skip observer updates during programmatic scrolling
        if (isScrollingRef.current) return;

        // Find the most visible section
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleEntries.length > 0) {
          const mostVisibleSection = visibleEntries[0].target.id;
          // Only update if section has changed to avoid unnecessary URL updates
          if (activeSection !== mostVisibleSection) {
            // Set flag to indicate this change is from our IntersectionObserver
            isInternalChangeRef.current = true;
            prevSectionRef.current = mostVisibleSection;
            setActiveSection(mostVisibleSection);
          }
        }
      },
      {
        root: null,
        rootMargin: "-100px 0px -100px 0px",
        threshold: [0.1, 0.2, 0.5, 0.8], // Multiple thresholds for better detection
      }
    );

    // Small delay to ensure DOM is ready
    const observerTimeout = setTimeout(() => {
      // Observe all sections
      sections.forEach((sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
          observer.observe(element);
        }
      });
    }, 100);

    // Clean up observer on unmount
    return () => {
      clearTimeout(observerTimeout);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      sections.forEach((sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, [activeSection, setActiveSection]);

  return (
    <article className="about active" data-page="about">
      <Helmet>
        <title>Resume – Sahil Mengji</title>
        <meta
          name="description"
          content="Check out my resume for experience, skills, education, and tools I work with in the tech and design space."
        />
      </Helmet>

      {/* Bio Section */}
      <section id="bio" className="bio-section" data-section="bio">
        <Header />
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="services-section"
        data-section="services"
      >
        {/* You should create a <Services /> component separately */}
        <Services />
      </section>

      {/* Experience Section */}
      <section
        id="experience"
        className="experience-section"
        data-section="experience"
      >
        <Experience />
      </section>

      <div className="separator"></div>

      {/* Skills Section */}
      <section id="skills" className="skills-section" data-section="skills">
        <Skills />
      </section>

      <div className="separator"></div>

      {/* Education Section */}
      <section
        id="education"
        className="education-section"
        data-section="education"
      >
        <Education />
      </section>

      <div className="separator"></div>

      {/* Testimonial Section */}
      <section
        id="testimonial"
        className="testimonial-section"
        data-section="testimonial"
      >
        <Testimonial />
      </section>

      {/* Clients Section */}
      <section id="clients" className="clients-section" data-section="clients">
        <Clients />
      </section>
    </article>
  );
}
