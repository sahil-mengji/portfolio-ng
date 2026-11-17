import {
	Github,
	Linkedin,
	Instagram,
	Twitter,
	Codepen,
	Code2,
	Laptop,
	Database,
	Hammer,
} from "lucide-react";
import { Network } from "lucide-react"; // Placeholder for Threads
import { Award } from "lucide-react"; // Example icon for Devfolio

const resumeData = {
	name: "Sahil Mengji",
	image:
		"https://media.licdn.com/dms/image/v2/D5603AQEQw0PE8p3m0w/profile-displayphoto-shrink_400_400/B56ZTJ7BzqHwAk-/0/1738554482916?e=1750896000&v=beta&t=ddWHKf0rr2sp4K46rKB2kClPX2oC5bSEPrhevQTd5Ao",
	bio: `Hey I am Sahil, an Enthusiastic Web Developer and Designer. I design, code, and create modern user interfaces with a thirst for knowledge, passion to learn, and a love for problem-solving. Transforming ideas into seamless digital experiences. Committed to crafting dynamic and innovative web solutions.`,
	whatIDo: [
		{
			icon: "design-icon",
			title: "UI/UX Design",
			description:
				"The most modern and high-quality design made at a professional level.",
		},
		{
			icon: "web-development-icon",
			title: "Fullstack Web Development",
			description:
				"High-quality development of sites at the professional level.",
		},
		{
			icon: "mobile-app-icon",
			title: "Mobile Apps Development",
			description:
				"Professional development of applications for iOS and Android.",
		},
		{
			icon: "product-design-icon",
			title: "Product Design",
			description:
				"I make high-quality photos of any category at a professional level.",
		},
	],
	workExperience: [
		{
			companyLogo: "",
			jobRole: "Web and UI/UX Lead",
			companyName: "Synkerr",
			duration: { start: "Feb 2024", end: "Present" },
			description: [
				`Spearheaded the creation of Synkerr’s visual identity, ensuring a consistent and compelling brand image across all platforms.`,
				`Designed intuitive and aesthetically pleasing user interfaces that resonate with the target audience.`,
				`Developed the actual Synkerr application, ensuring it was responsive, scalable, and user-friendly.`,
			],
		},
		{
			companyLogo: "",
			jobRole: "Web Developer",
			companyName: "E-Cell NITK",
			duration: { start: "Feb 2024", end: "Present" },
			description: [
				`Crafted the organization's website, utilizing modern web technologies for a responsive and user-friendly platform.`,
				`Designed promotional posts and digital media for events, contributing to a cohesive and engaging online presence.`,
			],
		},
		{
			companyLogo: "",
			jobRole: "Web Developer and UI/UX Designer",
			companyName: "E-Summit and Innovation Committee NITK",
			duration: { start: "Feb 2024", end: "Present" },
			description: [
				`Designed and developed the official E-Summit website, focusing on responsive design and user-friendly interfaces.`,
				`Utilized CSS, Figma, and animation libraries like Framer for interactive and engaging UI design.`,
			],
		},
		{
			companyLogo: "",
			jobRole: "Web Developer",
			companyName: "Kannada Vedike NITK",
			duration: { start: "Feb 2024", end: "Present" },
			description: [
				`Handled key aspects of the organization's website, including front-end and back-end functionality.`,
			],
		},
		{
			companyLogo: "",
			jobRole: "Web Developer",
			companyName: "Association of Computer Engineers NITK",
			duration: { start: "Feb 2024", end: "Present" },
			description: [
				`Assisted in the implementation of key modules for the website, focusing on front-end and back-end functionality.`,
				`Oversaw CI/CD pipelines and managed website maintenance and performance optimization.`,
			],
		},
	],
	education: [
		{
			schoolLogo: "",
			degree: "B.Tech in Computer Science and Engineering",
			school: "National Institute of Technology Karnataka (NITK), Surathkal",
			duration: { start: "2023", end: "2027" },
			description: [],
		},
		{
			schoolLogo: "",
			degree: "11th and 12th Grade",
			school: "Gurukul Independent PU College of Science, Kalaburagi",
			duration: { start: "2021", end: "2023" },
			description: [],
		},
		{
			schoolLogo: "",
			degree: "Secondary Education",
			school: "Sardar Vallabhbhai Patel Memorial High School, Kalaburagi",
			duration: { start: "2008", end: "2021" },
			description: [],
		},
	],
	skills: [
		{
			category: "Languages",
			icon: Code2,
			skills: [
				{ title: "Javascript", logo: "", color: "#7A6600" }, // Dark Yellow
				{ title: "Typescript", logo: "", color: "#1B3A56" }, // Dark Blue
				{ title: "C++", logo: "", color: "#00253D" }, // Deep Blue
				{ title: "C", logo: "", color: "#4A5A66" }, // Dark Gray-Blue
				{ title: "Python", logo: "", color: "#0E2A3A" }, // Dark Cyan-Blue
			],
		},
		{
			category: "Frontend",
			icon: Laptop,
			skills: [
				{ title: "HTML", logo: "", color: "#581C0C" }, // Dark Red-Orange
				{ title: "CSS", logo: "", color: "#0A2D4A" }, // Deep Blue
				{ title: "Tailwind CSS", logo: "", color: "#023F4E" }, // Dark Teal
				{ title: "Shadcn-UI", logo: "", color: "#112C4A" }, // Deep Navy
				{ title: "React", logo: "", color: "#1B3E57" }, // Dark Blue
				{ title: "React Query", logo: "", color: "#621B21" }, // Deep Red
				{ title: "React Router", logo: "", color: "#5B1919" }, // Dark Maroon
				{ title: "Redux", logo: "", color: "#3A1B4D" }, // Dark Purple
				{ title: "React Native", logo: "", color: "#1B3E57" }, // Dark Blue
			],
		},
		{
			category: "Backend",
			icon: Database,
			skills: [
				{ title: "Node.js", logo: "", color: "#143314" }, // Deep Green
				{ title: "Express.js", logo: "", color: "#1C1C1C" }, // Almost Black
				{ title: "Next.js", logo: "", color: "#111111" }, // Deep Black
				{ title: "MongoDB", logo: "", color: "#1E3A1C" }, // Deep Green
				{ title: "JWT", logo: "", color: "#1A1A1A" }, // Almost Black
				{ title: "AWS", logo: "", color: "#5B3500" }, // Deep Brown
				{ title: "Docker", logo: "", color: "#0E2A3E" }, // Dark Blue
				{ title: "Nginx", logo: "", color: "#062E1A" }, // Deep Green
				{ title: "Kafka", logo: "", color: "#0F0F0F" }, // Almost Black
				{ title: "Socket.io", logo: "", color: "#141414" }, // Almost Black
				{ title: "WebRTC", logo: "", color: "#0C2232" }, // Deep Blue
				{ title: "GraphQL", logo: "", color: "#570E3C" }, // Deep Maroon
				{ title: "Prisma", logo: "", color: "#061822" }, // Deep Cyan-Black
				{ title: "Firebase", logo: "", color: "#5F4705" }, // Deep Gold
			],
		},
		{
			category: "Tools",
			icon: Hammer,
			skills: [
				{ title: "Github", logo: "", color: "#0A0A0A" }, // Deep Black
				{ title: "NPM", logo: "", color: "#4A0E0E" }, // Deep Maroon
				{ title: "VS Code", logo: "", color: "#0E2843" }, // Deep Blue
				{ title: "Linux", logo: "", color: "#5A4A06" }, // Dark Gold
				{ title: "Figma", logo: "", color: "#6E2710" }, // Deep Red-Orange
				{ title: "Illustrator", logo: "", color: "#743A00" }, // Deep Orange
			],
		},
	],
	achievements: [
		{
			title: "",
			description: "",
		},
	],
	socialLinks: [
		{
			name: "GitHub",
			url: "https://github.com/your-username",
			icon: Github, // Lucide GitHub icon
		},
		{
			name: "LinkedIn",
			url: "https://linkedin.com/in/your-username",
			icon: Linkedin, // Lucide LinkedIn icon
		},
		{
			name: "Instagram",
			url: "https://instagram.com/your-username",
			icon: Instagram, // Lucide Instagram icon
		},
		{
			name: "Twitter",
			url: "https://twitter.com/your-username",
			icon: Twitter, // Lucide Twitter icon
		},
		{
			name: "Threads",
			url: "https://threads.net/your-username",
			icon: Network, // Lucide Network icon as a placeholder for Threads
		},
		{
			name: "CodePen",
			url: "https://codepen.io/your-username",
			icon: Codepen, // Lucide Codepen icon
		},
		{
			name: "Devfolio",
			url: "https://devfolio.co/@your-username",
			icon: Award, // Lucide Award icon as a placeholder for Devfolio
		},
	],
};

export default resumeData;
