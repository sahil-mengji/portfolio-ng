import React from "react";
import HomeBox from "./Homebox";
import LikeButton from "@/components/LikeButton";

export default function Showcase() {
  return (
    <HomeBox
      className=" hshowcase relative overflow-hidden"
      outerClassName="hshowcase"
    >
      <p className="text-white cristik p-4 lg:text-2xl md:text-2xl text-xl">
        Liked the <br /> Portfolio ?
      </p>

      <div className="text-white cristik w-full mt-[30px] flex justify-center items-center gap-4">
        <LikeButton />
      </div>
    </HomeBox>
  );
}
