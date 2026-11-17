"use client";

import { motion, MotionValue, useScroll, useTransform } from "motion/react";
import { ComponentPropsWithoutRef, FC, ReactNode, useRef } from "react";
import React from "react";

import { cn } from "@/lib/utils";
import StickerPeel from "@/components/StickerPeel";
import ParagraphStickers from "./ParagraphStickers";

const ScrollRevealParagraph = ({ children, className }) => {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
  });

  if (typeof children !== "string") {
    throw new Error("TextReveal: children must be a string");
  }

  // Split by line breaks first, then by spaces
  const lines = children.split("\n");
  const elements = [];
  let elementIndex = 0;

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) {
      elements.push({ type: "break", key: `br-${lineIndex}` });
    }

    const words = line
      .trim()
      .split(" ")
      .filter((word) => word.length > 0);
    words.forEach((word) => {
      elements.push({ type: "word", content: word, index: elementIndex });
      elementIndex++;
    });
  });

  const totalWords = elements.filter((el) => el.type === "word").length;

  return (
    <div ref={targetRef} className={cn("z-0 relative h-[200vh]", className)}>
      <div
        className={
          "sticky top-0 mx-auto flex h-[50%] max-w-6xl items-center bg-transparent px-[1rem] py-[5rem]"
        }
      >
        <ParagraphStickers />
        <span
          className={
            "flex flex-wrap p-5 text-2xl font-bold text-black/20 dark:text-white/20 md:p-8 md:text-3xl lg:p-10 lg:text-4xl xl:text-5xl"
          }
        >
          {elements.map((element, i) => {
            if (element.type === "break") {
              return <span key={element.key} className="w-full h-0" />;
            }

            const start = element.index / totalWords;
            const end = start + 1 / totalWords;
            return (
              <Word key={i} progress={scrollYProgress} range={[start, end]}>
                {element.content}
              </Word>
            );
          })}
        </span>
      </div>
    </div>
  );
};

export default ScrollRevealParagraph;

const Word = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0, 1]);
  return (
    <span className="relative mx-1 lg:mx-1.5 font-light xl:lg-3 array">
      <span className="absolute opacity-30">{children}</span>
      <motion.span
        style={{ opacity: opacity }}
        className={"text-black dark:text-white"}
      >
        {children}
      </motion.span>
    </span>
  );
};
