import { Link } from "react-router";
import heroBanner from "../../../assets/hero-banner.jpg";

const Hero = () => {
  return (
    <div className="relative">
      <div
        className="w-full relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(680px circle at 84% 22%, rgba(35,204,136,0.20), transparent 60%), radial-gradient(520px circle at 12% 85%, rgba(22,163,74,0.14), transparent 60%), linear-gradient(135deg, #071A2E 0%, #0A2540 55%, #0D3048 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse at center, black 40%, transparent 85%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 40%, transparent 85%)",
          }}
        />

        <section className="site-container relative z-10 py-10 sm:py-14 lg:py-16 pb-16 sm:pb-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 xl:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/12 border border-primary/35 text-emerald-300 text-xs sm:text-[13px] font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_#23CC88]" />
              Trusted Global Scholarship Platform
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl xl:text-[46px] font-bold text-white leading-[1.12] tracking-tight">
              Your Path to{" "}
              <span className="text-primary">College &amp; Trade</span>{" "}
              Scholarships Starts Here
            </h1>

            <p className="text-slate-300 text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Discover scholarships for college and trade school in one simple
              place. Find verified opportunities that match your goals and apply
              with confidence.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-3.5 pt-1">
              <Link
                to="/all-scholarship"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-linear-to-br from-primary to-green-600 hover:from-emerald-400 hover:to-green-600 text-[#062118] font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 text-sm sm:text-[15px] transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>Search Scholarships</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>

              <Link
                to="/guideline"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-slate-100 border border-white/20 bg-white/5 hover:bg-white/10 font-semibold text-sm sm:text-[15px] transition-all duration-300"
              >
                How It Works
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-7 gap-y-3 pt-5 mt-2 border-t border-white/12 max-w-lg mx-auto lg:mx-0">
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  520+
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Scholarships Awarded
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  5,000+
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Students Supported
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  4.8/5
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Student Rating
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-5 order-first lg:order-last flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[420px] sm:max-w-[480px] lg:max-w-full mb-3 sm:mb-4 lg:mb-0">
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-black/40 bg-[#0f2942] aspect-[4/3]">
                <img
                  src={heroBanner}
                  alt="Diverse university students walking together across a green campus courtyard"
                  width="1120"
                  height="840"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-[center_20%] transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#071A2E]/55 via-transparent to-transparent pointer-events-none" />

                <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#071A2E]/75 backdrop-blur-md border border-primary/40 text-white text-[11px] sm:text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#23CC88]" />
                  Verified Opportunities
                </div>
              </div>

              <div className="hidden sm:flex absolute -bottom-4 -left-4 z-20 items-center gap-3 bg-white/95 backdrop-blur-md text-[#0A2540] px-4 py-3 rounded-2xl shadow-xl shadow-black/25 border border-white/90">
                <div className="w-9 h-9 rounded-xl bg-primary/15 text-green-600 flex items-center justify-center shrink-0">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight text-[#0A2540]">
                    Full &amp; Partial Funding
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    USA &middot; UK &middot; Canada &middot; Europe
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="site-container relative z-10 -mt-8 sm:-mt-10 lg:-mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="group p-5 sm:p-6 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border border-gray-100">
          <div className="text-[#10B981] text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">💡</div>
          <h3 className="text-lg sm:text-xl font-bold text-[#0A2540] mb-2 group-hover:text-primary transition-colors duration-300">
            Looking for Scholarships?
          </h3>
          <p className="text-[#4A5568] text-sm leading-relaxed font-medium">
            Our platform helps students find scholarships tailored to their needs. Get guidance, tips, and updates to make your application stand out.
          </p>
        </div>

        <div className="group p-5 sm:p-6 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border border-gray-100">
          <div className="text-[#10B981] text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">🧭</div>
          <h3 className="text-lg sm:text-xl font-bold text-[#0A2540] mb-2 group-hover:text-primary transition-colors duration-300">
            Your Scholarship Journey Starts Here
          </h3>
          <p className="text-[#4A5568] text-sm leading-relaxed font-medium">
            Explore thousands of scholarships, get personalized advice, and apply with confidence. We make finding the right opportunity easy.
          </p>
        </div>

        <div className="group p-5 sm:p-6 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border border-gray-100">
          <div className="text-[#10B981] text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">🎯</div>
          <h3 className="text-lg sm:text-xl font-bold text-[#0A2540] mb-2 group-hover:text-primary transition-colors duration-300">
            Struggling to Find the Right Scholarship?
          </h3>
          <p className="text-[#4A5568] text-sm leading-relaxed font-medium">
            Discover scholarships that match your profile. Get expert guidance, tips, and updates to boost your chances of success.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Hero;
