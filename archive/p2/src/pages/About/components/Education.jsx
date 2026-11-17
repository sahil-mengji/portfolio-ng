import React from "react";

export default function Education() {
	return (
		<section className="timeline">
			<div className="title-wrapper">
				<div className="icon-box">
					<ion-icon name="school-outline"></ion-icon>
				</div>

				<h3 className="h3 font-semibold">Education</h3>
			</div>

			<ol className="timeline-list">
				<li className="timeline-item">
					<div className="flex gap-4 hover:translate-x-2 duration-[200ms] cursor-pointer transition-transform">
						<img
							className="w-[50px] h-[50px] rounded-lg border border-gray-600"
							src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqphjixAksZ6V1zyBb01c4KoYOjyeLg7TEUQ&s"
							alt=""
						/>
						<div>
							<h4 className="h4 timeline-item-title  font-semibold ">
								National Institute of technology Karnataka Surathkal (NITK)
								,Manglore
							</h4>

							<span>B.Tech in Computer Science and Engineering </span>

							<p className="timeline-text">2023-2027</p>
						</div>
					</div>
				</li>

				<li className="timeline-item">
					<div className="flex gap-4 hover:translate-x-2 duration-[200ms] cursor-pointer transition-transform">
						<img
							className="w-[50px] h-[50px] rounded-lg border border-gray-600"
							src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqBtaz0Joyxq72Rt_n9ZEbGHbP8EeyYHenSw&s"
							alt=""
						/>
						<div>
							<h4 className="h4 timeline-item-title font-semibold ">
								Gurukul Independent PU College Of Science ,Kalaburagi
							</h4>

							<span>11th and 12th Grade</span>

							<p className="timeline-text">2021-2023</p>
						</div>
					</div>
				</li>

				<li className="timeline-item">
					<div className="flex gap-4 hover:translate-x-2 duration-[200ms] cursor-pointer transition-transform ">
						<img
							className="w-[50px] h-[50px] rounded-lg border border-gray-600"
							src={
								"https://media.licdn.com/dms/image/D560BAQEBdmCjop6pRg/company-logo_200_200/0/1712684860643/synkerr_logo?e=2147483647&v=beta&t=WisZ2qvfrBFPW5pTlEQjPRi7ViAfhCSrtgEy5hPvPfY"
							}
							alt=""
						/>
						<div>
							<h4 className="h4 timeline-item-title font-semibold ">
								Sardar Vallabhabhai Patel Memorial High School ,Kalaburagi
							</h4>

							<span>Secondary Education</span>

							<p className="timeline-text">2008-2021</p>
						</div>
					</div>
				</li>
			</ol>
		</section>
	);
}
