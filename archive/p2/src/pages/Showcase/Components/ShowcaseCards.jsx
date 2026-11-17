import React, { useState } from "react";
import { ExternalLink, Info } from "lucide-react";

const COMMON_WRAPPER_CLASSES =
  "group relative bg-[#121212] hover:bg-[#1f1f1f] mb-4 rounded-xl overflow-hidden cursor-pointer transition-all duration-500 ease-out";

const TAG_LABEL_CLASSES =
  "top-4 right-4 absolute bg-white/20 backdrop-blur-sm px-4 py-1 rounded-full font-medium text-white text-sm z-20 transition-all duration-300";

const LOGO_CLASSES =
  "top-8 left-8 absolute  backdrop-blur-sm  rounded-full z-20 transition-all duration-300  scale-[2] group-hover:scale-[2.2]";

const OVERLAY_CLASSES =
  "absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out flex items-end backdrop-blur-sm z-20";

// Default fallback logo placeholder
const FALLBACK_LOGO = "https://via.placeholder.com/50x50/ffffff/000000?text=L";

const LogoCard = ({ data }) => (
  <div
    className={`${COMMON_WRAPPER_CLASSES} hover:scale-[1.02] hover:shadow-2xl hover:shadow-white/10`}
    style={{ aspectRatio: "1" }}
  >
    <div
      className={`${TAG_LABEL_CLASSES} group-hover:bg-white/30 group-hover:scale-105`}
    >
      Logo
    </div>

    {/* Project Logo */}
    {
      <div className={LOGO_CLASSES}>
        <img
          src={data.logo || FALLBACK_LOGO}
          alt="Project Logo"
          className="group-hover:grayscale-0 w-6 h-6 object-contain transition-all duration-300 filter"
        />
      </div>
    }

    <div className="relative w-full h-full group-hover:scale-110 transition-transform duration-700 ease-out transform">
      <div className="flex justify-center items-center p-20 w-full h-full">
        <img
          src={data.img}
          alt={data.title || "Logo"}
          className="group-hover:brightness-110 max-w-full max-h-full object-contain transition-all duration-500"
        />
      </div>
    </div>

    {/* Animated Background Glow */}
    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700"></div>

    {/* Overlay */}
    <div className={OVERLAY_CLASSES}>
      <div className="p-6 text-white transition-transform translate-y-4 group-hover:translate-y-0 duration-500 ease-out transform">
        <h3 className="mb-2 font-bold text-xl transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-100 transform">
          {data.title || "Logo Design"}
        </h3>
        <p className="text-gray-300 text-sm transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-200 transform">
          {data.description || "Brand identity and logo design"}
        </p>
        <div className="flex items-center space-x-2 mt-3 transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-300 transform">
          <ExternalLink className="w-4 h-4 text-blue-400" />
          <span className="text-blue-400 text-sm">View Project</span>
        </div>
      </div>
    </div>
  </div>
);

const DesktopCard = ({ data }) => (
  <div
    className={`relative ${COMMON_WRAPPER_CLASSES} hover:scale-[1.02] hover:shadow-2xl hover:shadow-white/10`}
    style={{ aspectRatio: "1.2" }}
  >
    <div
      className={`${TAG_LABEL_CLASSES} group-hover:bg-white/30 group-hover:scale-105`}
    >
      Desktop
    </div>

    {/* Project Logo */}
    {
      <div className={LOGO_CLASSES}>
        <img
          src={data.logo || FALLBACK_LOGO}
          alt="Project Logo"
          className="group-hover:grayscale-0 w-6 h-6 object-contain transition-all duration-300 filter"
        />
      </div>
    }

    {/* Backdrop Image - Always visible */}
    <div className="z-0 absolute inset-0">
      <img
        src={data.img}
        alt="Backdrop"
        className="opacity-30 blur-xl w-full h-full object-cover scale-110"
      />
    </div>

    {/* Animated Background Glow */}
    <div className="z-15 absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700"></div>

    <div className="top-6 left-6 z-10 absolute w-full group-hover:scale-110 transition-all group-hover:-translate-y-2 duration-700 ease-out transform">
      <div className="z-20 bg-gradient-to-br from-[#30302f] to-[#101010] group-hover:shadow-[0px_20px_80px_rgba(255,255,255,0.15)] mx-auto mt-16 ml-8 border border-[#6a717f] group-hover:border-white/30 rounded-xl w-[90%] transition-all duration-700 ease-out">
        <div className="bg-[#121212] p-1 rounded-[20px]">
          <img
            className="group-hover:brightness-110 border-[#6a717f] border-[0.5px] rounded-xl w-full h-full object-cover object-left aspect-[4/3] transition-all duration-500"
            src={data.img}
            alt={data.title || "Desktop Preview"}
          />
        </div>
      </div>
    </div>

    {/* Overlay */}
    <div className={`${OVERLAY_CLASSES} z-25`}>
      <div className="p-6 text-white transition-transform translate-y-4 group-hover:translate-y-0 duration-500 ease-out transform">
        <h3 className="mb-2 font-bold text-xl transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-100 transform">
          {data.title || "Desktop Application"}
        </h3>
        <p className="text-gray-300 text-sm transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-200 transform">
          {data.description || "Desktop user interface design"}
        </p>
        <div className="flex items-center space-x-2 mt-3 transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-300 transform">
          <ExternalLink className="w-4 h-4 text-cyan-400" />
          <span className="text-cyan-400 text-sm">View Project</span>
        </div>
      </div>
    </div>
  </div>
);

const MobileCard = ({ data }) => (
  <div
    className={`${COMMON_WRAPPER_CLASSES} hover:scale-[1.02] hover:shadow-2xl hover:shadow-white/10`}
    style={{ aspectRatio: "9/10" }}
  >
    <div
      className={`${TAG_LABEL_CLASSES} group-hover:bg-white/30 group-hover:scale-105`}
    >
      Mobile
    </div>

    {/* Project Logo */}
    {
      <div className={LOGO_CLASSES}>
        <img
          src={data.logo || FALLBACK_LOGO}
          alt="Project Logo"
          className="group-hover:grayscale-0 w-6 h-6 object-contain transition-all duration-300 filter"
        />
      </div>
    }

    {/* Backdrop Image - Always visible */}
    <div className="z-0 absolute inset-0">
      <img
        src={data.img}
        alt="Backdrop"
        className="opacity-30 blur-xl w-full h-full object-cover scale-110"
      />
    </div>

    {/* Animated Background Glow */}
    <div className="z-15 absolute inset-0 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700"></div>

    <div className="top-6 right-6 left-6 z-10 absolute flex justify-center px-8 overflow-hidden group-hover:scale-110 transition-all group-hover:-translate-y-2 duration-700 ease-out transform">
      <div className="bg-gradient-to-br from-[#30302f] to-[#101010] group-hover:shadow-[0px_20px_80px_rgba(255,255,255,0.15)] mx-auto mt-16 border border-[#6a717f] group-hover:border-white/30 rounded-[40px] w-[90%] transition-all duration-700 ease-out">
        <div className="bg-[#121212] p-1 rounded-[40px]">
          <img
            className="group-hover:brightness-110 border-[#6a717f] border-[0.5px] rounded-[36px] w-full h-full object-cover object-top transition-all duration-500"
            style={{ aspectRatio: "6/11" }}
            src={data.img}
            alt={data.title || "Mobile Preview"}
          />
        </div>
      </div>
    </div>

    {/* Overlay */}
    <div className={`${OVERLAY_CLASSES} z-25`}>
      <div className="p-6 text-white transition-transform translate-y-4 group-hover:translate-y-0 duration-500 ease-out transform">
        <h3 className="mb-2 font-bold text-xl transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-100 transform">
          {data.title || "Mobile Application"}
        </h3>
        <p className="text-gray-300 text-sm transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-200 transform">
          {data.description || "Mobile user interface design"}
        </p>
        <div className="flex items-center space-x-2 mt-3 transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-300 transform">
          <ExternalLink className="w-4 h-4 text-pink-400" />
          <span className="text-pink-400 text-sm">View Project</span>
        </div>
      </div>
    </div>
  </div>
);

const DefaultCard = ({ data }) => (
  <div
    className={`${COMMON_WRAPPER_CLASSES} hover:scale-[1.02] hover:shadow-2xl hover:shadow-white/10`}
    style={{ aspectRatio: "1.2" }}
  >
    <div
      className={`${TAG_LABEL_CLASSES} group-hover:bg-white/30 group-hover:scale-105`}
    >
      Project
    </div>

    {/* Project Logo */}
    {
      <div className={LOGO_CLASSES}>
        <img
          src={data.logo || FALLBACK_LOGO}
          alt="Project Logo"
          className="group-hover:grayscale-0 w-6 h-6 object-contain transition-all duration-300 filter"
        />
      </div>
    }

    <div className="relative w-full h-full group-hover:scale-110 transition-all duration-700 ease-out transform">
      <div className="flex justify-center items-center p-10 w-full h-full">
        <img
          src={data.img}
          alt={data.title || "Project Preview"}
          className="group-hover:brightness-110 max-w-full max-h-full object-contain transition-all duration-500"
        />
      </div>
    </div>

    {/* Animated Background Glow */}
    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700"></div>

    {/* Overlay */}
    <div className={OVERLAY_CLASSES}>
      <div className="p-6 text-white transition-transform translate-y-4 group-hover:translate-y-0 duration-500 ease-out transform">
        <h3 className="mb-2 font-bold text-xl transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-100 transform">
          {data.title || "Creative Project"}
        </h3>
        <p className="text-gray-300 text-sm transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-200 transform">
          {data.description || "Creative design project"}
        </p>
        <div className="flex items-center space-x-2 mt-3 transition-transform translate-y-2 group-hover:translate-y-0 duration-500 delay-300 transform">
          <ExternalLink className="w-4 h-4 text-emerald-400" />
          <span className="text-emerald-400 text-sm">View Project</span>
        </div>
      </div>
    </div>
  </div>
);

// Demo data for showcase
const demoData = [
  {
    type: "logo",
    img: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=400&fit=crop",
    title: "Brand Identity",
    description:
      "Modern logo design with clean typography and memorable visual identity",
    logo: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=50&h=50&fit=crop",
  },
  {
    type: "desktop",
    img: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&h=600&fit=crop",
    title: "Dashboard Design",
    description:
      "Intuitive admin dashboard with data visualization and user management",
    logo: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=50&h=50&fit=crop",
  },
  {
    type: "mobile",
    img: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=800&fit=crop",
    title: "Mobile App",
    description:
      "Cross-platform mobile application with seamless user experience",
    logo: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=50&h=50&fit=crop",
  },
  {
    type: "web",
    img: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400&h=400&fit=crop",
    title: "Web Design",
    description:
      "Responsive website design with modern aesthetics and functionality",
    logo: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=50&h=50&fit=crop",
  },
];

export default function ShowcaseCard({ data }) {
  const cardData = data || demoData[0]; // Fallback to demo data

  switch (cardData.type) {
    case "logo":
      return <LogoCard data={cardData} />;
    case "desktop":
      return <DesktopCard data={cardData} />;
    case "mobile":
      return <MobileCard data={cardData} />;
    default:
      return <DefaultCard data={cardData} />;
  }
}
