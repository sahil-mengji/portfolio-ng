import React, { useState } from "react";
import { projects } from "@/assets/projectsList";
import { Helmet } from "react-helmet";

export default function Portfolio({ sheetHandler }) {
  const [isSelected, setIsSelected] = useState("All");

  const filterProjects =
    isSelected === "All"
      ? projects
      : projects.filter((project) => project.categories.includes(isSelected));

  return (
    <article className="portfolio active" data-page="portfolio">
      <Helmet>
        <title>Portfolio – Sahil Mengji</title>
        <meta
          name="description"
          content="Explore my featured work, development projects, UI/UX designs, and collaborations in the Portfolio section."
        />
      </Helmet>
      <header>
        <h2 className="h2 article-title spacegrotesk">Portfolio</h2>
      </header>

      <section className="projects">
        <ul className="filter-list">
          <li className="filter-item">
            <button
              className={isSelected == "All" ? "active" : ""}
              onClick={() => setIsSelected("All")}
              data-filter-btn
            >
              All
            </button>
          </li>

          <li className="filter-item">
            <button
              className={isSelected == "Web Development" ? "active" : ""}
              data-filter-btn
              onClick={() => setIsSelected("Web Development")}
            >
              Web Development
            </button>
          </li>

          <li className="filter-item">
            <button
              className={isSelected == "App Development" ? "active" : ""}
              data-filter-btn
              onClick={() => setIsSelected("App Development")}
            >
              App Development
            </button>
          </li>

          <li className="filter-item">
            <button
              className={isSelected == "UI/UX Design" ? "active" : ""}
              data-filter-btn
              onClick={() => setIsSelected("UI/UX Design")}
            >
              UI/UX Design
            </button>
          </li>

          <li className="filter-item">
            <button
              className={isSelected == "Graphic Design" ? "active" : ""}
              data-filter-btn
              onClick={() => setIsSelected("Graphic Design")}
            >
              Graphic Design
            </button>
          </li>
        </ul>

        <div className="filter-select-box">
          <button className="filter-select" data-select>
            <div className="select-value" data-selecct-value>
              Select category
            </div>

            <div className="select-icon">
              <ion-icon name="chevron-down"></ion-icon>
            </div>
          </button>

          <ul className="select-list">
            <li className="select-item">
              <button data-select-item>All</button>
            </li>

            <li className="select-item">
              <button data-select-item>Web design</button>
            </li>

            <li className="select-item">
              <button data-select-item>Applications</button>
            </li>

            <li className="select-item">
              <button data-select-item>Web development</button>
            </li>
          </ul>
        </div>

        <div className="gap-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 cursor-pointer">
          {filterProjects.map((project) => (
            <div
              key={project.title}
              onClick={() => sheetHandler(project)}
              className="group relative bg-[#2b2b2c6a] bg-[linear-gradient(0deg,_rgba(254,202,102,0.05)_0%,_transparent_100%)] hover:bg-[linear-gradient(0deg,_rgba(254,202,102,0.15)_0%,_transparent_100%)] p-8 border border-[#363636] hover:border-[#585858] rounded-2xl h-[300px] overflow-hidden text-white transition-all duration-300"
            >
              <p className="font-bold text-xl spacegrotesk">{project.title}</p>
              <p className="mt-2 font-thin text-[#ffffffd8] line-clamp-3">
                {project.description}
              </p>
              <img
                src={project.photos[0]?.url}
                alt=""
                className="bottom-[-40px] left-8 absolute bg-top shadow-[0_10px_50px_-12px_rgba(0,0,0,0.85)] rounded-lg w-[60%] h-[180px] object-cover group-hover:rotate-[-3deg] group-hover:scale-[1.05] transition-transform group-hover:translate-x-[-10px]"
              />
              <img
                src={project.photos[1]?.url || project.photos[0]?.url}
                alt=""
                className="right-8 bottom-[-40px] absolute shadow-[0_10px_50px_-12px_rgba(0,0,0,0.85)] rounded-lg h-[140px] group-hover:rotate-[3deg] group-hover:scale-[1.05] transition-transform group-hover:translate-x-[10px]"
              />
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
