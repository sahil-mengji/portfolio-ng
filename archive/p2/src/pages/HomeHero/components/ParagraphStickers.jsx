import StickerPeel from "@/components/StickerPeel";
import React from "react";

export default function ParagraphStickers() {
  const skillImages = [
    "/javascript.svg",
    "typescript.svg",
    "c++.svg",
    "c.svg",
    "python.svg",
    "html5.svg",
    "css.svg",
    "tailwindcss.svg",
    "shadcn-ui.svg",
    "react.svg",
    "reactquery.svg",
    "reactrouter.svg",
    "redux.svg",
    "nodejs.svg",
    "expressjs.svg",
    "nextjs_icon_dark.svg",
    "mongodb.svg",
    "jwt.svg",
    "aws.svg",
    "docker.svg",
    "nginx.png",
    "kalfka.png",
    "socket.webp",
    "webrtc.png",
    "graphql.png",
    "prisma.svg",
    "firebase.svg",
    "github.svg",
    "npm.svg",
    "vscode.svg",
    "linux.svg",
    "figma.svg",
    "illustrator.svg",
  ];

  const getRandomPosition = () => {
    const useLeft = Math.random() > 0.5;
    return {
      top: `${Math.random() * 70 + 15}%`,
      left: useLeft ? `${Math.random() * 50 - 200}px` : "auto",
      right: useLeft ? "auto" : `${Math.random() * 50 - 200}px`,
    };
  };

  const getRandomRotation = () => Math.random() * 40 - 20;
  const getRandomSize = () => Math.random() * 40 + 80;

  return (
    <>
      {skillImages.map((image, index) => {
        const position = getRandomPosition();
        const rotation = getRandomRotation();
        const size = getRandomSize();

        return (
          <div
            key={index}
            className="absolute bg-red-500"
            style={{
              top: position.top,
              left: position.left,
              right: position.right,
              //   zIndex: Math.floor(Math.random() * 10),
            }}
          >
            <StickerPeel
              imageSrc={`/skills/${image}`}
              width={size}
              rotate={rotation}
              peelBackHoverPct={Math.random() * 30 + 10}
              peelBackActivePct={Math.random() * 50 + 20}
              shadowIntensity={Math.random() * 0.8 + 0.2}
              lightingIntensity={Math.random() * 0.3 + 0.1}
            />
          </div>
        );
      })}
    </>
  );
}
