import React from "react";
import { motion } from "framer-motion";
export default function HomeHeader() {
  const isInView = true; // You may want to implement proper intersection observer logic here

  return (
    <div className="flex flex-col justify-end p-8 h-screen lg:h-auto display">
      <p className="flex items-center gap-4 font-semibold text-white/30 text-2xl">
        Hey There , I am
        <span className="w-fit">
          <span className="flex justify-center items-center gap-2 px-3 py-1 border border-white/30 rounded-full">
            <span className="relative">
              <span className="block bg-green-400 rounded-full w-2 h-2 animate-pulse"></span>
              <span className="top-0 left-0 absolute bg-green-400 rounded-full w-2 h-2 animate-ping"></span>
            </span>
            <span className="text-white/70 text-sm">Open to work</span>
          </span>
        </span>
      </p>
      <h1 className="flex gap-4 mt-4 text-white text-6xl font grotesk">
        Sahil Mengji
        <span className="opacity-30 font-thin">
          {(() => {
            const [emoji, setEmoji] = React.useState(":)");
            const emojis = [
              // ":)",
              // ":D",
              // "^_^",
              // ":P",
              // ":]",
              // ";)",
              // ":o",
              // "XD",
              "🙂",
              "😊",
              "😄",
              "😁",
              "😆",
              "😉",
              "🤔",
              "😎",
              "🥳",
              "😋",
              "🤗",
              "😌",
              "✨",
              "🚀",
              "💫",
              "⭐",
              "🔥",
            ];

            React.useEffect(() => {
              const interval = setInterval(() => {
                setEmoji(emojis[Math.floor(Math.random() * emojis.length)]);
              }, 1000);

              return () => clearInterval(interval);
            }, []);

            return emoji;
          })()}
        </span>
      </h1>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={
          isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }
        }
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        className="space-y-2"
      ></motion.div>

      {/* <section className="mt-8 mb-0 pb-0 about-text">
        <div className="max-w-[800px]">
          <p className="flex flex-wrap items-center sm:gap-3 font-light text-2xl sm:text-3xl md:text-4xl leading-tight array">
            <br className="sm:hidden block" />
            <span className="inline-flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="text-white">I</span>
              <span className="bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 text-transparent">
                Design,
              </span>
              <span className="bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 text-transparent">
                Code
              </span>
              <span className="font-light text-white/60">&</span>
              <span className="bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 text-transparent">
                Create
              </span>
            </span>
            <br />

            <span className="flex-wrap items-center gap-2 sm:gap-3">
              <span className="font-thin text-white/70">
                Scalable, Beautiful & Modern
              </span>

              <span className="text-white decoration-2 decoration-blue-400 underline underline-offset-4">
                Products & Systems
              </span>
            </span>
          </p>
        </div>
      </section> */}
      {/* <p className="top-[-10px] md:top-[-20px] relative flex flex-wrap gap-4 opacity-85 mt-8 font-medium text-lg sm:text-xl md:text-xl items">
        <span className="px-4 py-2 border border-white/30 rounded-full w-fit font-bold text-white">
          Robust , Scalable & Modern Software Systems
        </span>
      </p> */}
    </div>
  );
}

// <p className="top-[-10px] md:top-[-20px] relative flex flex-wrap gap-4 opacity-85 mt-8 font-medium text-lg sm:text-xl md:text-xl items">
//         <span className="bg-white px-4 py-2 rounded-full w-fit text-black">
//           Robust
//         </span>
//         <span className="px-4 py-2 rounded-full w-fit text-white">,</span>
//         <span className="bg-white px-4 py-2 rounded-full w-fit text-black">
//           scalable
//         </span>
//         <span className="px-4 py-2 rounded-full w-fit text-white">&</span>
//         <span className="bg-white px-4 py-2 rounded-full w-fit text-black">
//           modern
//         </span>
//         <span className="px-4 py-2 rounded-full w-fit text-white">
//           software systems
//         </span>
//       </p>
