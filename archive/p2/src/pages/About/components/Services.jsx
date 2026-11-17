import React from "react";

export default function Services() {
	return (
		<section className="service">
			<h3 className="h3 service-title ">What i Do ?</h3>

			<ul className="service-list">
				<li className="service-item">
					<div className="service-icon-box">
						<img src="icon-design.svg" alt="design icon" width="40" />
					</div>

					<div className="service-content-box">
						<h4 className="h4 service-item-title">UI/UX design</h4>

						<p className="service-item-text">
							The most modern and high-quality design made at a professional
							level.
						</p>
					</div>
				</li>

				<li className="service-item">
					<div className="service-icon-box">
						<img src="icon-dev.svg" alt="Web development icon" width="40" />
					</div>

					<div className="service-content-box">
						<h4 className="h4 service-item-title">Fullstack Web development</h4>

						<p className="service-item-text">
							High-quality development of sites at the professional level.
						</p>
					</div>
				</li>

				<li className="service-item">
					<div className="service-icon-box">
						<img src="icon-app.svg" alt="mobile app icon" width="40" />
					</div>

					<div className="service-content-box">
						<h4 className="h4 service-item-title">Mobile apps Development</h4>

						<p className="service-item-text">
							Professional development of applications for iOS and Android.
						</p>
					</div>
				</li>

				<li className="service-item">
					<div className="service-icon-box text-[30px] text-[#ffcb66]">
						<ion-icon name="cube-outline"></ion-icon>
					</div>

					<div className="service-content-box">
						<h4 className="h4 service-item-title">Product Design</h4>

						<p className="service-item-text">
							I make high-quality photos of any category at a professional
							level.
						</p>
					</div>
				</li>
			</ul>
		</section>
	);
}
