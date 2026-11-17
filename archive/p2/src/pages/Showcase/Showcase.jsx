import React, { useState, useEffect } from "react";
import ShowcaseCard from "./Components/ShowcaseCards";
import "./Components/Showcase.css";
import { projects } from "@/assets/projectsList"; // Import the projects list
import {
  motion,
  motionValue,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "framer-motion";
import WavyShapes from "./Components/GradientBg";
export default function Showcase() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Convert projects to flat items for display
  const flattenProjectsToItems = (projects) => {
    const items = [];
    projects.forEach((project) => {
      project.photos.forEach((photo) => {
        items.push({
          img: photo.url,
          url: project.url,
          height: photo.height,
          type: photo.type,
          title: project.title,
          description: project.description,
          logo: project.logo,
          tags: project.tags,
        });
      });
    });
    return items;
  };

  const items = flattenProjectsToItems(projects);

  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 300], [1, 0.1]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const y = useTransform(scrollY, [0, 300], [0, 100]);
  const blur = useTransform(scrollY, [0, 300], [0, 200]);
  const filter = useMotionTemplate`blur(${blur}px)`;

  return (
    <div className="w-full min-h-screen overflow-y-hidden">
      <div className="flex justify-center items-center border-b h-[70vh]">
        <h1 className="flex justify-center items-center opacity-60 border w-full max-w-[1450px] h-full font-thin text-[300px] text-white text-center array">
          Showcase
        </h1>
      </div>
      <div
        className={`showcase-grid-enhanced mx-auto w-full max-w-[1450px] transition-all duration-1000 delay-500 px-8 pt-8 border-l border-r border-t-none ${
          isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        {items
          .sort(() => Math.random() - 0.5)
          .map((item, index) => (
            <div
              key={index}
              className="showcase-item"
              style={{
                animationDelay: `${index * 0.05}s`,
                animation: isLoaded
                  ? "fadeInUp 0.8s ease-out forwards"
                  : "none",
              }}
            >
              <ShowcaseCard data={item} />
            </div>
          ))}
      </div>

      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-gradient-to-r from-blue-500/5 to-purple-500/5 blur-3xl rounded-full w-64 h-64 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.8}s`,
              animationDuration: `${4 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <style>{`
        .showcase-grid-enhanced {
          columns: 340px;
          column-gap: 20px;
          column-fill: balance;
        }

        .showcase-item {
          break-inside: avoid;
          margin-bottom: 20px;
          opacity: 0;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Responsive improvements */
        @media (max-width: 1200px) {
          .showcase-grid-enhanced {
            columns: 350px;
          }
        }

        @media (max-width: 768px) {
          .showcase-grid-enhanced {
            columns: 300px;
            column-gap: 15px;
          }

          .cristik {
            font-size: 60px !important;
          }
        }

        @media (max-width: 480px) {
          .showcase-grid-enhanced {
            columns: 1;
            column-gap: 0;
          }

          .cristik {
            font-size: 48px !important;
          }
        }

        /* Enhanced hover effects for the entire grid */
        .showcase-grid-enhanced:hover .showcase-item:not(:hover) {
          opacity: 0.7;
          transform: scale(0.98);
        }

        .showcase-item {
          transition: all 0.3s ease;
        }

        .showcase-item:hover {
          transform: translateY(-5px) scale(1.02);
          z-index: 10;
        }
      `}</style>
    </div>
  );
}
