import React from "react";
import { motion } from "framer-motion";
const WavyShapes = () => {
  const waveShapes = [
    {
      id: 1,
      height: 60,
      color: "bg-purple-600",
      opacity: "opacity-80",
      roundness: "rounded-b-2xl",
      blur: "blur-3xl",
      clipPath:
        "polygon(0 0%, 2% 5%, 5% 20%, 7% 15%, 10% 40%, 12% 35%, 15% 60%, 17% 55%, 20% 20%, 22% 25%, 25% 50%, 27% 45%, 30% 10%, 32% 15%, 35% 70%, 37% 65%, 40% 30%, 42% 35%, 45% 50%, 47% 45%, 50% 15%, 52% 20%, 55% 65%, 57% 60%, 60% 25%, 62% 30%, 65% 55%, 67% 50%, 70% 5%, 72% 10%, 75% 75%, 77% 70%, 80% 25%, 82% 30%, 85% 45%, 87% 40%, 90% 80%, 92% 75%, 95% 60%, 97% 55%, 100% 20%, 100% 0%, 0 0%)",
    },
    {
      id: 2,
      height: 55,
      color: "bg-pink-500",
      opacity: "opacity-75",
      roundness: "rounded-b-2xl",
      blur: "blur-3xl",
      clipPath:
        "polygon(0 0%, 2% 15%, 5% 50%, 7% 45%, 10% 20%, 12% 25%, 15% 40%, 17% 35%, 20% 60%, 22% 55%, 25% 30%, 27% 35%, 30% 70%, 32% 65%, 35% 40%, 37% 45%, 40% 10%, 42% 15%, 45% 70%, 47% 65%, 50% 25%, 52% 30%, 55% 45%, 57% 40%, 60% 75%, 62% 70%, 65% 35%, 67% 40%, 70% 15%, 72% 20%, 75% 55%, 77% 50%, 80% 85%, 82% 80%, 85% 65%, 87% 70%, 90% 30%, 92% 35%, 95% 50%, 97% 45%, 100% 80%, 100% 0%, 0 0%)",
    },
    {
      id: 3,
      height: 65,
      color: "bg-fuchsia-600",
      opacity: "opacity-70",
      roundness: "rounded-b-2xl",
      blur: "blur-3xl",
      clipPath:
        "polygon(0 0%, 2% 25%, 5% 10%, 7% 15%, 10% 50%, 12% 45%, 15% 30%, 17% 35%, 20% 60%, 22% 55%, 25% 20%, 27% 25%, 30% 40%, 32% 35%, 35% 80%, 37% 75%, 40% 70%, 42% 65%, 45% 15%, 47% 20%, 50% 55%, 52% 50%, 55% 35%, 57% 40%, 60% 75%, 62% 70%, 65% 25%, 67% 30%, 70% 45%, 72% 40%, 75% 85%, 77% 80%, 80% 75%, 82% 70%, 85% 20%, 87% 25%, 90% 50%, 92% 45%, 95% 70%, 97% 65%, 100% 40%, 100% 0%, 0 0%)",
    },
    {
      id: 4,
      height: 50,
      color: "bg-violet-500",
      opacity: "opacity-85",
      roundness: "rounded-b-xl",
      blur: "blur-3xl",
      clipPath:
        "polygon(0 0%, 1% 35%, 3% 20%, 4% 25%, 6% 60%, 7% 55%, 9% 30%, 10% 35%, 12% 50%, 13% 45%, 15% 70%, 16% 65%, 18% 80%, 19% 75%, 21% 10%, 22% 15%, 24% 40%, 25% 35%, 27% 60%, 28% 55%, 30% 20%, 31% 25%, 33% 50%, 34% 45%, 36% 30%, 37% 35%, 39% 70%, 40% 65%, 42% 20%, 43% 25%, 45% 50%, 46% 45%, 48% 80%, 49% 75%, 51% 70%, 52% 65%, 54% 20%, 55% 25%, 57% 60%, 58% 55%, 60% 30%, 61% 35%, 63% 70%, 64% 65%, 66% 20%, 67% 25%, 69% 50%, 70% 45%, 72% 80%, 73% 75%, 75% 70%, 76% 65%, 78% 20%, 79% 25%, 81% 60%, 82% 55%, 84% 30%, 85% 35%, 87% 70%, 88% 65%, 90% 20%, 91% 25%, 93% 50%, 94% 45%, 96% 80%, 97% 75%, 100% 60%, 100% 0%, 0 0%)",
    },
    {
      id: 5,
      height: 58,
      color: "bg-rose-500",
      opacity: "opacity-60",
      roundness: "rounded-b-xl",
      blur: "blur-3xl",
      clipPath:
        "polygon(0 0%, 4% 15%, 8% 60%, 12% 55%, 16% 20%, 20% 25%, 24% 50%, 28% 45%, 32% 80%, 36% 75%, 40% 70%, 44% 65%, 48% 30%, 52% 35%, 56% 50%, 60% 45%, 64% 75%, 68% 70%, 72% 65%, 76% 60%, 80% 15%, 84% 20%, 88% 55%, 92% 50%, 96% 70%, 100% 60%, 100% 0%, 0 0%)",
    },
    {
      id: 6,
      height: 70,
      color: "bg-indigo-500",
      opacity: "opacity-40",
      roundness: "rounded-b-3xl",
      blur: "blur-3xl",
      clipPath:
        "polygon(0 0%, 6% 55%, 12% 10%, 18% 15%, 25% 60%, 31% 55%, 37% 20%, 43% 25%, 50% 40%, 56% 35%, 62% 80%, 68% 75%, 75% 70%, 81% 65%, 87% 30%, 93% 35%, 100% 40%, 100% 0%, 0 0%)",
    },
    // {
    //   id: 7,
    //   height: 52,
    //   color: "bg-gradient-to-r from-purple-600 to-pink-600",
    //   opacity: "opacity-50",
    //   roundness: "rounded-b-xl",
    //   blur: "blur-3xl",
    //   clipPath:
    //     "polygon(0 0%, 5% 25%, 10% 60%, 15% 55%, 20% 10%, 25% 15%, 30% 50%, 35% 45%, 40% 80%, 45% 75%, 50% 70%, 55% 65%, 60% 20%, 65% 25%, 70% 40%, 75% 35%, 80% 75%, 85% 70%, 90% 65%, 95% 60%, 100% 15%, 100% 0%, 0 0%)",
    // },
    // {
    //   id: 8,
    //   height: 54,
    //   color: "bg-fuchsia-400",
    //   opacity: "opacity-25",
    //   roundness: "rounded-b-xl",
    //   blur: "blur-3xl",
    //   clipPath:
    //     "polygon(0 0%, 2% 35%, 4% 50%, 6% 45%, 8% 20%, 10% 25%, 12% 60%, 14% 55%, 16% 10%, 18% 15%, 20% 70%, 22% 65%, 24% 30%, 26% 35%, 28% 40%, 30% 35%, 32% 80%, 34% 75%, 36% 70%, 38% 65%, 40% 20%, 42% 25%, 44% 50%, 46% 45%, 48% 10%, 50% 15%, 52% 60%, 54% 55%, 56% 20%, 58% 25%, 60% 40%, 62% 35%, 64% 80%, 66% 75%, 68% 70%, 70% 65%, 72% 30%, 74% 35%, 76% 50%, 78% 45%, 80% 75%, 82% 70%, 84% 65%, 86% 60%, 88% 15%, 90% 20%, 92% 65%, 94% 60%, 96% 10%, 98% 15%, 100% 45%, 100% 0%, 0 0%)",
    // },
  ];

  return (
    <div className="relative opacity-70 w-full min-h-[60vh] overflow-x-hidden overflow-y-clip">
      {/* Render all wave shapes */}
      {waveShapes.map((wave) => (
        <div
          key={wave.id}
          className="bottom-[5%] left-0 absolute w-[700%] rotate-[180deg]"
        >
          style={{ height: `100vh`, mixBlendMode: "plus-lighter" }}
          <div
            className={`w-full h-full ${wave.color} ${wave.opacity} ${wave.roundness} ${wave.blur} relative`}
          >
            <div
              className={`absolute inset-0 bg-black ${wave.roundness}`}
              style={{ clipPath: wave.clipPath }}
            />
          </div>
        </div>
      ))}

      {/* Additional glow effects */}
      {/* <div className="absolute inset-0 bg-gradient-radial from-purple-500/10 via-transparent to-transparent blur-3xll"></div>
      <div className="absolute inset-0 bg-gradient-radial from-pink-500/10 via-transparent to-transparent blur-3xll"></div> */}
    </div>
  );
};

export default WavyShapes;
