import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import React from "react";
import { projects } from "@/assets/projectsList";

// Global animation delay variable
const ANIMATION_DELAY = 1.2;

// Global slider duration variables
const MOBILE_SLIDER_DURATION = 20000; // 8 seconds
const DESKTOP_SLIDER_DURATION = 12000; // 12 seconds

export default function Footer() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 0, filter: "blur(10px)" }}
        animate={
          isInView
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: 0, filter: "blur(10px)" }
        }
        transition={{ duration: 1, ease: "easeOut", delay: ANIMATION_DELAY }}
        className="relative flex flex-wrap justify-center items-center gap-2 p-64 w-full min-h-screen overflow-hidden text-white text-5xl text-center"
      >
        <span className="top-10 right-[48%] absolute w-fit">
          <span className="flex justify-center items-center gap-2 px-3 py-1 border border-white/30 rounded-full">
            <span className="relative">
              <span className="block bg-green-400 rounded-full w-2 h-2 animate-pulse"></span>
              <span className="top-0 left-0 absolute bg-green-400 rounded-full w-2 h-2 animate-ping"></span>
            </span>
            <span className="text-white/70 text-sm">Open to work</span>
          </span>
        </span>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
          animate={
            isInView
              ? { opacity: 1, scale: 1, filter: "blur(0px)" }
              : { opacity: 0, scale: 0.9, filter: "blur(8px)" }
          }
          transition={{
            duration: 1.2,
            ease: "easeOut",
            delay: ANIMATION_DELAY + 0.2,
          }}
          className="space-y-2 min-w-[800px]"
        >
          <div className="opacity-70 mt-2 min-w-[800px]">
            <b className="font-serif font-normal text-7xl">
              <p className="array">
                <motion.p
                  initial={{ opacity: 0, y: -20, filter: "blur(5px)" }}
                  animate={
                    isInView
                      ? { opacity: 0.5, y: 0, filter: "blur(0px)" }
                      : { opacity: 0, y: -20, filter: "blur(5px)" }
                  }
                  transition={{ duration: 1, delay: ANIMATION_DELAY + 0.5 }}
                  className="opacity-50 hover:opacity-80 italic transition-all playfair"
                >
                  I'm a
                </motion.p>
                <p className="flex justify-center gap-8">
                  Coder by Craft{" "}
                  <span className="opacity-30 italic playfair">&</span> <br />
                </p>
              </p>
            </b>
          </div>
          <motion.i
            initial={{ opacity: 0, x: -50, filter: "blur(6px)" }}
            animate={
              isInView
                ? { opacity: 1, x: 0, filter: "blur(0px)" }
                : { opacity: 0, x: -50, filter: "blur(6px)" }
            }
            transition={{ duration: 1, delay: ANIMATION_DELAY + 0.8 }}
            className="opacity-60 font-serif text-blue-400 text-6xl"
          >
            <span className="kellisf">
              Designer <span className="opacity-70 kellisb">By Instinct</span>
            </span>
          </motion.i>
          <br />
        </motion.div>

        <NameText isInView={isInView} />

        <motion.div
          initial={{ opacity: 0, x: -100, filter: "blur(8px)" }}
          animate={
            isInView
              ? { opacity: 1, x: 0, filter: "blur(0px)" }
              : { opacity: 0, x: -100, filter: "blur(8px)" }
          }
          transition={{ duration: 1, delay: ANIMATION_DELAY + 1 }}
          className="top-[100px] bottom-[140px] left-0 z-10 absolute w-[25%]"
        >
          <div className="relative w-full h-full">
            <div className="right-0 bottom-0 left-[-40%] absolute inset-0 w-[120%]">
              <img
                src="schema.png"
                alt=""
                className="w-full h-full object-contain object-right-bottom"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 100, filter: "blur(8px)" }}
          animate={
            isInView
              ? { opacity: 1, y: 0, filter: "blur(0px)" }
              : { opacity: 0, y: 100, filter: "blur(8px)" }
          }
          transition={{ duration: 1, delay: ANIMATION_DELAY + 1.2 }}
          className="right-0 bottom-[0] absolute w-[50%] h-[35%]"
        >
          <div className="relative w-full h-full">
            <div className="top-0 right-[-20px] left-0 absolute w-full">
              <DesktopSlider isInView={isInView} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 100, filter: "blur(8px)" }}
          animate={
            isInView
              ? { opacity: 1, x: 0, filter: "blur(0px)" }
              : { opacity: 0, x: 100, filter: "blur(8px)" }
          }
          transition={{ duration: 1, delay: ANIMATION_DELAY + 1.4 }}
          className="top-[100px] right-0 bottom-[180px] absolute pl-8 w-[25%]"
        >
          <div className="relative w-full h-full">
            <div className="right-[-5%] bottom-0 absolute h-[80%] rotate-[-10deg]">
              <PhoneSlider isInView={isInView} />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

const NameText = ({ isInView }) => (
  <h1
    style={{ fontWeight: "850" }}
    className="bottom-[-42px] left-[10px] absolute flex text-[170px] thunder sele"
  >
    {["S", "A", "H", "I", "L"].map((letter, i) => (
      <motion.span
        key={i}
        initial={{ opacity: 0, y: 50, filter: "blur(4px)" }}
        animate={
          isInView
            ? { opacity: 0.3, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: 50, filter: "blur(4px)" }
        }
        transition={{ duration: 0.5, delay: ANIMATION_DELAY + 1.6 + i * 0.1 }}
        className="hover:opacity-50 transition-all hover:translate-y-4 duration-700 cursor-pointer"
      >
        {letter}
      </motion.span>
    ))}
    {["M", "E", "N", "G", "J", "I"].map((letter, i) => (
      <motion.span
        key={i + 5}
        initial={{ opacity: 0, y: 50, filter: "blur(4px)" }}
        animate={
          isInView
            ? { opacity: 0.1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: 50, filter: "blur(4px)" }
        }
        transition={{ duration: 0.5, delay: ANIMATION_DELAY + 2.1 + i * 0.1 }}
        className="hover:opacity-30 transition-all hover:translate-y-4 duration-700 cursor-pointer"
      >
        {letter}
      </motion.span>
    ))}
    <motion.span
      initial={{ opacity: 0, y: 50, filter: "blur(4px)" }}
      animate={
        isInView
          ? { opacity: 0.3, y: 0, filter: "blur(0px)" }
          : { opacity: 0, y: 50, filter: "blur(4px)" }
      }
      transition={{ duration: 0.5, delay: ANIMATION_DELAY + 2.7 }}
      className="hover:opacity-50 transition-all hover:translate-y-4 duration-700 cursor-pointer"
    >
      .
    </motion.span>
  </h1>
);

const PhoneSlider = ({ isInView }) => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  // Get mobile images from projects
  const mobileImages = projects
    .flatMap((project) =>
      project.photos
        .filter((photo) => photo.type === "mobile")
        .map((photo) => photo.url)
    )
    .slice(0, 10); // Limit to 10 images

  const getRandomIndex = (currentIndex) => {
    if (mobileImages.length <= 1) return 0;
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * mobileImages.length);
    } while (newIndex === currentIndex);
    return newIndex;
  };

  useEffect(() => {
    if (!isInView) return;

    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        setDirection(1);
        setIndex((prevIndex) => getRandomIndex(prevIndex));
      }, MOBILE_SLIDER_DURATION);

      return () => clearInterval(interval);
    }, (ANIMATION_DELAY + 1.4) * 1000);

    return () => clearTimeout(timeout);
  }, [isInView, mobileImages.length]);

  const handleImageChange = () => {
    setDirection(1);
    setIndex((prevIndex) => getRandomIndex(prevIndex));
  };

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
      filter: "blur(8px)",
      scale: 0.95,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      filter: "blur(0px)",
      scale: 1,
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 100 : -100,
      opacity: 0,
      filter: "blur(8px)",
      scale: 0.95,
    }),
  };

  return (
    <div className="h-1/3 md:h-full" style={{ aspectRatio: 9 / 18 }}>
      <motion.div
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        className="relative flex flex-col items-center bg-[#161616] shadow-4xl p-1 border border-white/10 rounded-3xl h-full"
        style={{ aspectRatio: 9 / 18 }}
      >
        <div
          className="relative border border-white/30 rounded-[20px] w-full overflow-hidden"
          style={{ aspectRatio: 0.3 }}
        >
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.img
              key={index}
              src={mobileImages[index]}
              alt=""
              className="absolute w-full h-full object-cover object-top"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.6 },
                filter: { duration: 0.6 },
                scale: { duration: 0.6 },
              }}
            />
          </AnimatePresence>

          <div className="top-2 absolute flex justify-center items-center w-full">
            <div className="bg-black rounded-full w-14 h-4"></div>
          </div>
          <div className="bottom-1 absolute flex justify-center items-center w-full">
            <div className="bg-white/70 rounded-full w-16 h-[3px]"></div>
          </div>
        </div>

        <div
          className="left-[-8px] absolute flex flex-col justify-center items-end gap-5 w-2 h-1/2"
          onClick={handleImageChange}
        >
          <div className="bg-blue-500/50 rounded-l-full w-1 hover:w-[3px] h-10 cursor-pointer"></div>
          <div className="bg-blue-500/50 rounded-l-full w-1 hover:w-[3px] h-20 cursor-pointer"></div>
        </div>
      </motion.div>
    </div>
  );
};

const DesktopSlider = ({ isInView }) => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  // Get desktop images from projects
  const desktopImages = projects
    .flatMap((project) =>
      project.photos
        .filter((photo) => photo.type === "desktop")
        .map((photo) => photo.url)
    )
    .slice(0, 10); // Limit to 10 images

  const getRandomIndex = (currentIndex) => {
    if (desktopImages.length <= 1) return 0;
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * desktopImages.length);
    } while (newIndex === currentIndex);
    return newIndex;
  };

  useEffect(() => {
    if (!isInView) return;

    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        setDirection(1);
        setIndex((prevIndex) => getRandomIndex(prevIndex));
      }, DESKTOP_SLIDER_DURATION);

      return () => clearInterval(interval);
    }, (ANIMATION_DELAY + 1.2) * 1000);

    return () => clearTimeout(timeout);
  }, [isInView, desktopImages.length]);

  const handleImageChange = () => {
    setDirection(1);
    setIndex((prevIndex) => getRandomIndex(prevIndex));
  };
  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 150 : -150,
      opacity: 0,
      filter: "blur(12px)",
      scale: 0.9,
      rotateY: direction > 0 ? 15 : -15,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      filter: "blur(0px)",
      scale: 1,
      rotateY: 0,
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 150 : -150,
      opacity: 0,
      filter: "blur(12px)",
      scale: 0.9,
      rotateY: direction < 0 ? 15 : -15,
    }),
  };

  return (
    <div className="h-full">
      <motion.div
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        style={{ aspectRatio: 1.7 }}
        className="relative flex flex-col items-center bg-[#161616] shadow-4xl p-1 border border-white/10 rounded-3xl h-full"
      >
        <div
          className="relative bg-[#161616] border border-white/30 rounded-[20px] w-full overflow-hidden"
          style={{ aspectRatio: 1.7 }}
        >
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.img
              key={index}
              src={desktopImages[index]}
              alt=""
              className="absolute w-full h-full object-cover object-left-top"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 250, damping: 25 },
                opacity: { duration: 0.8 },
                filter: { duration: 0.8 },
                scale: { duration: 0.8 },
                rotateY: { duration: 0.8 },
              }}
            />
          </AnimatePresence>

          <div className="bottom-1 absolute flex justify-center items-center w-full">
            <div className="bg-white/70 rounded-full w-16 h-[3px]"></div>
          </div>
        </div>

        <div
          className="left-[-8px] absolute flex flex-col justify-center items-end gap-5 w-2 h-1/2"
          onClick={handleImageChange}
        >
          <div className="bg-blue-500/50 rounded-l-full w-1 hover:w-[3px] h-10 cursor-pointer"></div>
          <div className="bg-blue-500/50 rounded-l-full w-1 hover:w-[3px] h-20 cursor-pointer"></div>
        </div>
      </motion.div>
    </div>
  );
};
