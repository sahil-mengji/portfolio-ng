import React from "react";
import { Helmet } from "react-helmet";

export default function Contact() {
  return (
    <article className="contact active" data-page="contact">
      <Helmet>
        <title>Contact – Sahil Mengji</title>
        <meta
          name="description"
          content="Want to work together or collaborate? Reach out to Sahil Mengji via the contact form or social platforms."
        />
      </Helmet>

      <header>
        <h2 className="h2 article-title">Contact</h2>
      </header>

      <section className="mapbox" data-mapbox>
        <figure>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d231366.58479482666!2d74.93395850624634!3d12.905359533802308!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba35a4c37bf488f%3A0x827bbc7a74fcfe64!2sMangaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1721065588811!5m2!1sen!2sin"
            width="600"
            height="450"
            style={{ border: 0 }}
            loading="lazy"
          ></iframe>
        </figure>
      </section>

      <section className="contact-form">
        <h3 className="h3 form-title">Contact Form</h3>

        <form action="#" className="form" data-form>
          <div className="input-wrapper">
            <input
              type="text"
              name="fullname"
              className="form-input"
              placeholder="Full name"
              required
              data-form-input
            />

            <input
              type="email"
              name="email"
              className="form-input"
              placeholder="Email address"
              required
              data-form-input
            />
          </div>

          <textarea
            name="message"
            className="form-input"
            placeholder="Your Message"
            required
            data-form-input
          />

          <button className="form-btn" type="submit" disabled data-form-btn>
            <ion-icon name="paper-plane"></ion-icon>
            <span>Send Message</span>
          </button>
        </form>
      </section>
      <section className="contact-form">
        <div
          className="relative opacity-0 w-full h-[300px] overflow-hidden animate-intro"
          // style="animation-delay:0.4s"
        >
          <img
            src="map/cloud.webp"
            width="390"
            height="347"
            alt=""
            className="absolute blur-sm animate-cloud"
          />

          <img
            src="map/plane.webp"
            width="24"
            height="56"
            alt=""
            className="absolute -translate-x-96 animate-plane"
            // style="animation-delay:5s"
          />
          <img
            src="map/plane-shadow.webp"
            width="24"
            height="24"
            alt=""
            className="absolute -translate-x-96 animate-plane-shadow"
            //  style="animation-delay:5s"
          />

          <img
            src="map/map.webp"
            alt="Map with marker east of Washington, DC"
            className="rounded-3xl w-full h-full"
          />

          <a
            href="https://en.wikipedia.org/wiki/Washington,_D.C."
            target="_blank"
            rel="noreferrer"
            className="right-0 bottom-0 absolute bg-neutral-50 mr-3 mb-3 px-2 py-1.5 border border-neutral-300 rounded-md text-neutral-600 text-xs select-none exclude"
          >
            Washington, DC
          </a>

          <div aria-hidden="true">
            <div className="top-[30%] left-[63%] z-10 absolute bg-blue-500 rounded-full w-4 h-4 -translate-x-1/2 -translate-y-1/2 animate-marker"></div>
            <div className="top-[30%] left-[63%] z-10 absolute bg-blue-500 shadow-marker border-[3px] border-neutral-50 rounded-full w-6 h-6 -translate-x-1/2 -translate-y-1/2"></div>
          </div>
        </div>
      </section>
      <audio src=""></audio>
    </article>
  );
}
