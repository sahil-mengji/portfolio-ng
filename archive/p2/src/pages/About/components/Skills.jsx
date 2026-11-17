import React from "react";

export default function Skills() {
	const Skills = [
		{
			category: (
				<p className="flex gap-2 items-center text-2xl">
					<ion-icon name="code-slash-outline"></ion-icon>{" "}
					<p className="text-lg opacity-75"> Languages</p>
				</p>
			),
			skill: [
				{ name: "Javascript", image: "javascript.svg" },
				{ name: "Typescript", image: "typescript.svg" },
				{ name: "C++", image: "c++.svg" },
				{ name: "C", image: "c.svg" },
				{ name: "Python", image: "python.svg" },
			],
		},
		{
			category: (
				<p className="flex gap-2 items-center text-2xl">
					<ion-icon name="laptop-outline"></ion-icon>{" "}
					<p className="text-lg opacity-75">Frontend</p>
				</p>
			),
			skill: [
				{ name: "HTML", image: "html5.svg" },
				{ name: "CSS", image: "css.svg" },
				{ name: "Tailwind css", image: "tailwindcss.svg" },
				{ name: "Shadcn-ui", image: "shadcn-ui.svg" },
				{ name: "React", image: "react.svg" },
				{ name: "React query", image: "reactquery.svg" },
				{ name: "React router", image: "reactrouter.svg" },
				{ name: "Redux", image: "redux.svg" },
				{ name: "React Native", image: "react.svg" },
			],
		},
		{
			category: (
				<p className="flex gap-2 items-center text-2xl ">
					<ion-icon name="server-outline"></ion-icon>
					<p className="text-lg opacity-75"> Backend</p>
				</p>
			),
			skill: [
				{ name: "Node.js", image: "nodejs.svg" },
				{ name: "Express.js", image: "expressjs.svg" },
				{ name: "Next.js", image: "nextjs_icon_dark.svg" },
				{ name: "MongoDB", image: "mongodb.svg" },
				{ name: "JWT", image: "jwt.svg" },
				{ name: "AWS", image: "aws.svg" },
				{ name: "Docker", image: "docker.svg" },
				{ name: "Nginix", image: "nginx.png" },
				{ name: "Kalfka", image: "kalfka.png" },
				{ name: "Socket.io", image: "socket.webp" },
				{ name: "Web RTC", image: "webrtc.png" },
				{ name: "GraphQL", image: "graphql.png" },
				{ name: "Prisma", image: "prisma.svg" },

				{ name: "Firebase", image: "firebase.svg" },
			],
		},
		{
			category: (
				<p className="flex gap-2 items-center text-2xl ">
					<ion-icon name="hammer-outline"></ion-icon>
					<p className="text-lg opacity-75">Tools</p>
				</p>
			),

			skill: [
				{ name: "Github", image: "github.svg" },
				{ name: "NPM", image: "npm.svg" },
				{ name: "VS Code", image: "vscode.svg" },
				{ name: "Linux", image: "linux.svg" },
				{ name: "Figma", image: "figma.svg" },
				{ name: "Illustrator", image: "illustrator.svg" },
			],
		},
	];
	return (
		<section className="skill ">
			<div className="title-wrapper ">
				<div className="icon-box mr-4">
					<ion-icon name="hammer-outline"></ion-icon>
				</div>

				<h3 className="h3 font-semibold">My Skills</h3>
			</div>

			<ol className="timeline-list">
				{Skills.map((skill) => (
					<div className="  mt-6 mr-8">
						<h4 className="skills-title cristik font-medium text-yellow-200  overflow-hidden mb-0 p-4">
							{skill.category}
						</h4>
						<div className=" grid grid-cols-6 text-white gap-1 w-auto ">
							{skill.skill.map((s) => (
								<div className=" bg-[#2a2a2b]  w-full p-5 m-0 flex flex-col items-center gap-3  justify-between hover:scale-110 hover:rotate-3 hover:z-[10] hover:border border-gray-600 duration-200 grayscale hover:grayscale-0 ">
									<img
										src={s.image}
										className="max-w-[30px] max-h-[30px] "
										alt=""
									/>
									<p className="text-center text-sm opacity-60 "> {s.name}</p>
								</div>
							))}
						</div>
					</div>
				))}
			</ol>
		</section>
	);
}
