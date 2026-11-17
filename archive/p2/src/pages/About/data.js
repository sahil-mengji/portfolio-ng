export const Experience = [
	{
		company: "Synkerr",
		companyLogo:
			"https://media.licdn.com/dms/image/D560BAQEBdmCjop6pRg/company-logo_200_200/0/1712684860643/synkerr_logo?e=2147483647&v=beta&t=WisZ2qvfrBFPW5pTlEQjPRi7ViAfhCSrtgEy5hPvPfY",
		role: "Web and UI/UX Lead",
		duration: "Feb 2024 - Present",
		description:
			"Spearheaded the creation of Synkerr’s visual identity, ensuring a consistent and compelling brand image across all platforms. Designed intuitive and aesthetically pleasing user interfaces that resonate with the target audience. Collaborated closely with stakeholders to translate business goals into engaging visual designs. Developed the actual Synkerr application, ensuring it was responsive, scalable, and user-friendly. Leveraged modern web technologies to create a high-performance platform that enhanced user engagement.",
	},
	{
		company: "E-Cell NITK",
		companyLogo:
			"https://media.licdn.com/dms/image/D560BAQHNOlUgfHzavA/company-logo_200_200/0/1718563404533/ecellnitksurathkal_logo?e=2147483647&v=beta&t=LJJrEoJZX5VPQs6vTwluzhA2IjyH89Avorcld9mGz6o",
		role: "Web-developer",
		duration: "Feb 2024 - Present",
		description:
			"As a Web Developer at E-Cell NITK, I helped in Crafting Organizations website's, utilizing modern web technologies to create a responsive and user-friendly platform. My focus on designing, enhancing user experience involved implementing intuitive navigation and optimizing site performance. In addition to managing on-site web operations, I also designed promotional posts and digital media for events, contributing to a cohesive and engaging online presence for the organization.",
	},
	{
		company: "E-Summit and Innovation Comitte NITK",
		companyLogo:
			"https://d8it4huxumps7.cloudfront.net/uploads/images/festival/banner/659bc057980d6_mobile_cover_photo.png?d=700x400",
		role: "Web Developer and UI/UX Designer",
		duration: "Feb 2024 - Present",
		description:
			"Played a key role in designing and developing the official E-Summit website, focusing on responsive design and user-friendly interfaces. Utilized CSS and Figma to create visually appealing and functional designs that catered to a wide range of devices. Leveraged animation libraries like Framer to bring life to the UI, making the website more engaging and interactive. Contributed to the overall development process, ensuring the website was aligned with project goals.",
	},
	{
		company: "Kannada Vedike NITK",
		companyLogo:
			"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRj94nbhPWffC-hWBdMeXJJFQIBlXG4xC-NJQ&s",
		role: "Web Developer",
		duration: "Feb 2024 - Present",
		description:
			"Nemo enim ipsam voluptatem blanditiis praesentium voluptum delenitatque corrupti, quos dolores et qvuas molestias exceptur.",
	},
	{
		company: "Association of Computer Engineers NITK",
		companyLogo: "",
		role: "Web Developer",
		duration: "Feb 2024 - Present",
		description:
			"Assisted in the implementation of key modules for the organization's website, focusing on both front-end and back-end functionality. Oversaw the deployment process, ensuring smooth and timely launches across various environments. Managed CI/CD pipelines, streamlining the development process for continuous integration and delivery. Handled website maintenance, troubleshooting, and performance optimization to ensure high availability and reliability. Contributed to innovation by integrating new technologies and improving existing systems to enhance the overall platform efficiency.",
	},
];

export const Skills = [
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
