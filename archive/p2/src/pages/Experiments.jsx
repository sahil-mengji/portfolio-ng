import React from "react";
import ScrambleText from "../components/ScrambleText";
import { Helmet } from "react-helmet";

export default function Experiments() {
  return (
    <article className="contact active" data-page="contact">
      <Helmet>
        <title>Experiments – Sahil Mengji</title>
        <meta
          name="description"
          content="Explore my experiments with code, animations, interactivity, AI, and other bleeding-edge tech and design concepts."
        />
      </Helmet>
      <header>
        <h2 className="h2 article-title">Experiments</h2>
      </header>
      <div className="flex flex-col justify-center items-center w-full h-[80vh] text-white text-4xl">
        <div className="flex justify-center gap-8 text-yellow-300 text-6xl">
          <ion-icon name="flask-outline"></ion-icon>
          <span style={{ animationDuration: "3s" }} className="animate-spin">
            <ion-icon name="logo-react"></ion-icon>
          </span>
        </div>
        <p className="m-0 mt-8 text-center cristik">
          <ScrambleText>Experiments</ScrambleText>
        </p>
        <p className="opacity-40 m-0 text-xl text-center">
          <i>Some Cool Projects , Stuff and Experiments on the way</i>
          <br />
          <b>COMING SOON...</b>
        </p>
      </div>
    </article>
  );
}
