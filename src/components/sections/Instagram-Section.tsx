"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ServiceInstagram } from "@/data/instagram";
gsap.registerPlugin(ScrollTrigger);

export default function InstagramSection({
  content,
}: {
  content?: ServiceInstagram;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instagramVideos = (content?.videos ?? [
    "/images/video-01.mp4",
    "/images/video-02.mp4",
    "/images/video-03.mp4",
    "/images/video-04.mp4",
    "/images/video-05.mp4",
  ]).map((src, id) => ({ id, src }));

  useGSAP(() => {
    // Select all the direct div children of the grid
    const videoContainers = gsap.utils.toArray(".grid > div");

    gsap.from(videoContainers, {
      y: window.innerHeight, // Start from below the viewport
      opacity: 0,
      stagger: 0.15, // Animates them one by one
      ease: "power2.out",
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top", // Starts when the sticky container hits the top
        end: "bottom bottom", // Ends when the 200dvh section finishes scrolling
        scrub: 1, // Smoothly ties the animation to the scrollbar
      },
    });
  }, { scope: containerRef });

  return (
    <section ref={containerRef} className="w-full bg-[#1b1b1b] py-[clamp(26px,16.77px_+_2.46vw,64px)] px-[clamp(38px,18.09px_+_5.308vw,120px)] relative min-h-[200dvh]">
      <div className="flex flex-col gap-0 2xl:gap-[1vw] sticky top-0 overflow-hidden h-dvh justify-center items-center">
        <div className="follow-col-main flex flex-col md:flex-row justify-between items-center w-full gap-[clamp(16px,14.06px_+_0.518vw,24px)]">
          <div className="follow-left-col flex flex-col">
            <h2 className="text-white text-[length:clamp(32px,18.41px_+_3.625vw,88px)] andrea z-10">{content?.heading ?? "Follow"}</h2>
            <div className="flex items-center gap-[clamp(20px,15.14px_+_1.295vw,40px)]">
              <div className="w-15 2xl:w-30 h-[1px] bg-white"></div>
              <h3 className="text-gold text-[length:clamp(32px,18.41px_+_3.625vw,88px)] valturin">
              {content?.headingAccent ?? "Us On Instagram"}
              </h3>
            </div>
          </div>
          <div className="follow-right-col mb-[clamp(10px,8.54px_+_0.389vw,16px)]">
            <p className="text-white text-[length:clamp(16px,15.03px_+_0.259vw,20px)] gotham">
              {content?.body ?? "Real Clients. Real Installs. Real Results."}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 w-full gap-[clamp(5px,4.27px_+_0.195vw,8px)]">
          {instagramVideos.map((video , index ) => (
            <div
              key={video.id}
              className={`soc-vid-${index + 1} w-full h-full relative border-r border-[#1c1c1c] last:border-r-0`}
            >
              <video
                src={video.src}
                loop
                muted
                playsInline
                className={` w-full object-cover aspect-[163/200] transition-opacity duration-300 cursor-pointer`}
                onMouseEnter={(e) => e.currentTarget.play()}
                onMouseLeave={(e) => {
                  e.currentTarget.pause();
                  // Optional: Uncomment the next line if you want the video to restart from the beginning every time they hover off
                  // e.currentTarget.currentTime = 0; 
                }}
              />
            </div>
          ))}
        </div>

        {content?.showProfileLink !== false && (
        <div className="flex justify-center w-full mt-[clamp(16px,14.06px_+_0.518vw,24px)] z-10">
          <div className="rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-[clamp(3px,2.76px_+_0.065vw,4px)] w-max shadow-lg hover:shadow-[0_0_20px_rgba(193,53,132,0.5)] transition-shadow duration-300 cursor-pointer">
            <a
              href="https://www.instagram.com/october_glory/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center bg-white rounded-full w-max h-[clamp(40px,29.33px_+_1.701vw,62px)]"
            >
              <div className="w-[clamp(45px,26.67px_+_3.299vw,90px)]
  h-[clamp(45px,26.67px_+_3.299vw,90px)]
  rounded-[clamp(15px,8.33px_+_1.128vw,30px)]
  ml-[clamp(-10px,-5.33px_-_0.243vw,-1px)]
  bg-gradient-to-tr
  from-[#f9ce34]
  via-[#ee2a7b]
  to-[#6228d7]
  flex
  items-center
  justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-15 h-15 text-white"
                >
                  <path
                    fillRule="evenodd"
                    d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="px-[clamp(16px,14.06px_+_0.518vw,24px)] pr-[clamp(16px,12.12px_+_1.036vw,32px)] text-black tracking-wide text-[length:clamp(20px,19.03px_+_0.259vw,24px)] gotham font-semibold group-hover:text-[#ee2a7b] transition-colors duration-300">
                @OctoberGloryHair
              </span>
            </a>
          </div>
        </div>
        )}
      </div>
    </section>
  );
}