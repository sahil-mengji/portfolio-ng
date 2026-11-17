import React from "react";

export default function Experience() {
	const Experience = [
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
	return (
		<section className="timeline">
			<div className="title-wrapper">
				<div className="icon-box">
					<ion-icon name="book-outline"></ion-icon>
				</div>

				<h3 className="h3 font-semi bold">Experience</h3>
			</div>

			<ol className="timeline-list">
				{Experience.map((role) => (
					<li className="timeline-item ">
						<div className="flex gap-4 hover:translate-x-2 duration-[200ms] cursor-pointer transition-transform">
							<img
								className="w-[50px] h-[50px] rounded-lg border border-gray-600"
								src={
									role.companyLogo ||
									"https://media.licdn.com/dms/image/D560BAQEBdmCjop6pRg/company-logo_200_200/0/1712684860643/synkerr_logo?e=2147483647&v=beta&t=WisZ2qvfrBFPW5pTlEQjPRi7ViAfhCSrtgEy5hPvPfY"
								}
								alt=""
							/>
							<div>
								<h4 className="h4 timeline-item-title">
									<b>{role.role} </b> - {role.company}{" "}
								</h4>

								<span>{role.duration}</span>

								<p className="timeline-text">{role.description}</p>
							</div>
						</div>
					</li>
				))}
			</ol>
		</section>
	);
}
