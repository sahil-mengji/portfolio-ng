import resumeData from "../../../assets/resumeData";
import React from "react";
export default function Header() {
	return (
		<div className="flex gap-10 items-center text-white mb-[60px] ">
			<div>
				<header>
					<h2 className="h2 article-title cristik font-extralight">
						{resumeData.name}
					</h2>
				</header>
				<div className="flex gap-3 mt-8 flex-wrap ">
					{resumeData.whatIDo.map((item) => (
						<div key={item.title} className="bg-gray-500/20 rounded-xl p-2">
							<h3 className="font-semibold text-[12px]">{item.title}</h3>
							{/* <h2 className="opacity-70">{item.description}</h2> */}
						</div>
					))}
				</div>

				<p className="max-w-[800px] opacity-80 mt-8 text-sm">
					{resumeData.bio}
				</p>

				<div className="flex gap-3 mt-8 flex-wrap">
					{resumeData.socialLinks.map((item) => (
						<div
							key={item.name}
							className="bg-[#1a1a1a] rounded-[12px] p-2 py-1 flex items-center space-x-2 border border-[#333] transition-colors duration-200 ease-in-out hover:bg-[#4f4f4f]"
						>
							<div className="icon">
								{item.icon && <item.icon className="w-4 h-4" />}
							</div>
							<h3 className="font-semibold text-sm">{item.name}</h3>
						</div>
					))}
				</div>
			</div>
			<div className="flex flex-col items-center gap-4 ">
				<div className="flex justify-center items-center w-48 h-48 border rounded-full p-2 aspect-square">
					<img
						className="rounded-full w-full h-full"
						src={resumeData.image}
						alt=""
					/>
				</div>
				<div className="mx-auto bg-amber-300/10 p-3 py-2 rounded-xl border ">
					Manglore , Karnataka
				</div>
				<div className="flex gap-2">
					<div className="bg-[#1a1a1a] rounded-[12px] p-2 py-1 flex items-center space-x-2 border border-[#333] transition-colors duration-200 ease-in-out hover:bg-[#4f4f4f]">
						<h3 className="font-semibold text-sm">English</h3>
					</div>
					<div className="bg-[#1a1a1a] rounded-[12px] p-2 py-1 flex items-center space-x-2 border border-[#333] transition-colors duration-200 ease-in-out hover:bg-[#4f4f4f]">
						<h3 className="font-semibold text-sm">Hindi</h3>
					</div>
				</div>
			</div>
			{/* 
						<header>
							<h2 className="h2 article-title cristik font-extralight">About me</h2>
						</header>
						<section className="about-text max-w-[600px]">
							<p>
								Hey I am Sahil , an Enthusiastic Web Devloper and Designer . I Design
								, Code and Create modern user interfaces with a thirst for knowledge,
								passion to learn and a love for problem-solving.
							</p>
			
							<p>
								Transforming ideas into seamless digital experiences . Committed to
								crafting dynamic and innovative web solutions.
							</p>
						</section> */}
		</div>
	);
}
