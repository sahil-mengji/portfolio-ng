import MarqueeAlongSvgPath from "@/fancy/components/blocks/marquee-along-svg-path";
import React from "react";
import { useNavigate } from "react-router";
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
  useSpring,
} from "framer-motion";

const path =
  "M189 113C223 219 255 165 343 252 429 330 413 556 255 492 162 436 161 300 313 262 440 233 467 217 572 290 787 428 795 220 827 165";
export default function HeroBgBlur() {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = React.useState(false);
  const { scrollY } = useScroll();
  // Create spring configurations for smoother animations
  const springConfig = {
    stiffness: 100,
    mass: 1,
  };

  const scale = useTransform(scrollY, [0, 100], [1, 4]);

  const opacity = useTransform(scrollY, [0, 100], [1, 0.8]);

  const y = useTransform(scrollY, [0, 600], [0, -200]);

  const x = useTransform(scrollY, [0, 600], [0, 200]);
  const pe = useTransform(scrollY, [0, 10], ["", "none"]);

  const blur = useTransform(scrollY, [0, 100], [0, 50]);
  const filter = useMotionTemplate`blur(${blur}px)`;

  return (
    <>
      <motion.div
        style={{
          scale: 5,
          opacity: 0.7,
          y: -200,
          x: 200,
          filter: "blur(50px)",
          pointerEvents: "none",
        }}
        className="-top-64 -right-48 fixed flex justify-end grayscale hover:grayscale-0 invert hover:invert-0 w-dvw max-w-[800px] h-dvh rotate-[45deg] transition-all duration-300 ease-in-out cursor-pointer"
        onClick={() => {
          navigate("/design");
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="-top-32 -right-64 fixed">hi</div>
        {/* Arrow and text */}
        {
          <div className="bottom-1/3 left-1/2 absolute -rotate-45 -translate-x-1/2 pointer-events-none transform">
            <div
              className={`flex items-center gap-2 font-bold text-white transition-all duration-300 ${
                isHovered ? "scale-110 translate-x-2" : ""
              }`}
            >
              <span
                className={`text-3xl amsterdam transition-all duration-300 ${
                  isHovered ? "text-yellow-300 drop-shadow-lg" : ""
                }`}
              >
                Go{" . "} to{" . "} Showcase
              </span>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-all duration-[2s] ${
                  isHovered && "animate-pulse scale-125 text-yellow-300 "
                }`}
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </div>
          </div>
        }
        <MarqueeAlongSvgPath
          path={path}
          baseVelocity={4}
          slowdownOnHover={true}
          draggable={true}
          repeat={2}
          dragSensitivity={0.1}
          className="top-32 -left-24 sm:-left-32 absolute scale-60 sm:scale-100 hover:scale-[1.1] transition-transform hover:-translate-y-8 duration-[3s] ease-in"
          grabCursor
        >
          {imgs.map((img, i) => (
            <div
              key={i}
              className="w-14 h-full hover:scale-150 duration-300 ease-in-out"
            >
              <img
                src={img.src}
                alt={`Example ${i}`}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>
          ))}
        </MarqueeAlongSvgPath>
      </motion.div>
    </>
  );
}

const imgs = [
  {
    src: "https://cdn.cosmos.so/b9909337-7a53-48bc-9672-33fbd0f040a1?format=jpeg",
    link: "https://www.instagram.com/p/DCOl6YTS85e/?igsh=MXNvdHhyczl1djJ6ZA%3D%3D",
  },
  {
    src: "https://cdn.cosmos.so/ecdc9dd7-2862-4c28-abb1-dcc0947390f3?format=jpeg",
    link: "https://www.instagram.com/p/C4RTJvVpP4R/?igsh=MWZwOTNlYTVodGszMw%3D%3D",
  },
  {
    src: "https://cdn.cosmos.so/79de41ec-baa4-4ac0-a9a4-c090005ca640?format=jpeg",
    link: "https://pangrampangram.com/products/mori",
  },
  {
    src: "https://cdn.cosmos.so/1a18b312-21cd-4484-bce5-9fb7ed1c5e01?format=jpeg",
    link: "https://www.sergidelgado.com/selected-work/ampersand",
  },
  {
    src: "https://cdn.cosmos.so/d765f64f-7a66-462f-8b2d-3d7bc8d7db55?format=jpeg",
    link: "https://www.instagram.com/p/C40XmANsoe_/?igsh=MXFlZGx4cmw3ZW1qYw%3D%3D",
  },
  {
    src: "https://cdn.cosmos.so/6b9f08ea-f0c5-471f-a620-71221ff1fb65?format=jpeg",
    link: "https://abduzeedo.com/super-stylish-type-explorations",
  },
  {
    src: "https://cdn.cosmos.so/40a09525-4b00-4666-86f0-3c45f5d77605?format=jpeg",
    link: "https://www.instagram.com/p/CrhdrGjr9yK/?igshid=MTc4MmM1YmI2Ng%3D%3D",
  },
  {
    src: "https://cdn.cosmos.so/14f05ab6-b4d0-4605-9007-8a2190a249d0?format=jpeg",
    link: "https://www.instagram.com/julian.stiber/p/By5RBApiDzE/?img_index=1",
  },
  {
    src: "https://cdn.cosmos.so/d05009a2-a2f8-4a4c-a0de-e1b0379dddb8?format=jpeg",
    link: "https://www.instagram.com/p/CeT3COysRNN/?img_index=2",
  },
  {
    src: "https://cdn.cosmos.so/ba646e35-efc2-494a-961b-b40f597e6fc9?format=jpeg",
    link: "https://www.instagram.com/godfreydadich/",
  },
  {
    src: "https://cdn.cosmos.so/e899f9c3-ed48-4899-8c16-fbd5a60705da?format=jpeg",
    link: "https://www.instagram.com/p/Bty1U6BhTOW/?img_index=5",
  },
  {
    src: "https://cdn.cosmos.so/24e83c11-c607-45cd-88fb-5059960b56a0?format=jpeg",
    link: "https://www.instagram.com/p/C48dxn1LqhC/?igsh=dmV5ZWR0Z2Y3Zzlt&img_index=3",
  },
  {
    src: "https://cdn.cosmos.so/cd346bce-f415-4ea7-8060-99c5f7c1741a?format=jpeg",
    link: "https://www.instagram.com/p/C08ZDVyyRhK/?img_index=2&igsh=bHAyZjcxYW1jZDNu",
  },
];
