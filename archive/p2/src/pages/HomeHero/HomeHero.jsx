import Footer from "@/pages/HomeHero/components/Footer";
import ScrollRevealParagraph from "@/pages/HomeHero/components/ScrollRevealParagraph";
import React, { useRef } from "react";
import HeroMarque from "./components/HeroMarque";

export default function HomeHero() {
  const storyText = `
  A programmer's life is like crafting spells: 99% experimentation, 1% pure magic ✦ and an endless quest ∞ for that perfect "aha!" moment 💡.
    

  They say code is poetry 🖊, but mine reads more like witty conversations with computers 🖳 ; 
  Welcome to my digital playground — where algorithms dance 💃 and creativity meets logic ❖.

`;

  return (
    <>
      <Footer />

      <HeroMarque />

      <ScrollRevealParagraph>{storyText}</ScrollRevealParagraph>
    </>
  );
}
