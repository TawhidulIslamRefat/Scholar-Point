import { Link } from "react-router";
import { useState, useEffect } from "react";
import heroBanner from "../../../assets/hero-banner.webp";

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const slides = [
    {
      title: "Your Path to College & Trade School Scholarships Starts Here",
      description: "Discover scholarships for college and trade school in one simple place. Find opportunities that match your goals and apply with confidence.",
      image: heroBanner,
      imageAlt: "Graduates celebrating by tossing their caps at sunset",
      bgColor: "from-[#d7edf7] to-[#e8f4f8]"
    }
  ];

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="relative">
      <div className="w-full bg-linear-to-br from-[#d7edf7] to-[#e8f4f8] relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
          <div className="absolute bottom-20 left-20 w-20 h-20 bg-blue-500/10 rounded-full animate-pulse delay-1000"></div>
        </div>

        <section className="site-container relative py-8 sm:py-12 lg:py-14 pb-12 sm:pb-16 lg:pb-20 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
          <div className={`space-y-3 sm:space-y-5 text-center lg:text-left transition-all duration-700 transform ${
            isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'
          }`}>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#0A2540] leading-tight">
              <span className="inline-block animate-slideIn" key={`title-${currentSlide}`}>
                {slides[currentSlide].title}
              </span>
            </h1>

            <p className="text-[#4A5568] text-sm sm:text-base lg:text-lg leading-relaxed max-w-full lg:max-w-md mx-auto lg:mx-0 font-medium animate-slideIn delay-200" key={`desc-${currentSlide}`}>
              {slides[currentSlide].description}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2 animate-slideIn delay-400">
              <Link
                to='/all-scholarship'
                className="group bg-linear-to-r from-primary to-green-600 hover:from-green-600 hover:to-primary text-white font-semibold px-6 sm:px-8 py-3 sm:py-3.5 rounded-full shadow-lg hover:shadow-xl text-sm sm:text-base transition-all duration-300 transform hover:scale-105"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5 group-hover:animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search Scholarships
                </span>
              </Link>
            </div>
          </div>

          <div className={`flex justify-center lg:justify-end order-first lg:order-last relative transition-all duration-700 transform ${
            isVisible ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'
          }`}>
            <div className="relative group w-full max-w-[280px] sm:max-w-[360px] md:max-w-[420px] lg:max-w-[480px] xl:max-w-[520px]">
              <img
                src={slides[currentSlide].image}
                alt={slides[currentSlide].imageAlt}
                width="900"
                height="675"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto aspect-[4/3] object-cover rounded-2xl sm:rounded-3xl border-4 border-white/80 shadow-2xl transition-all duration-500 group-hover:scale-[1.03]"
                key={`image-${currentSlide}`}
              />
            </div>
          </div>

          <div className="absolute top-6 sm:top-10 left-4 sm:left-6 w-8 h-8 bg-primary/20 rounded-full items-center justify-center animate-float cursor-pointer hover:bg-primary/30 transition-colors hidden sm:flex">
            <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </div>

          <div className="absolute top-12 sm:top-20 right-4 sm:right-6 w-8 h-8 bg-blue-500/20 rounded-full items-center justify-center animate-float delay-1000 cursor-pointer hover:bg-blue-500/30 transition-colors hidden sm:flex">
            <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
        </section>
      </div>

      <section className="site-container relative z-10 -mt-6 sm:-mt-8 lg:-mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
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

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-slideIn {
          animation: slideIn 0.6s ease-out forwards;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .delay-200 {
          animation-delay: 0.2s;
        }

        .delay-400 {
          animation-delay: 0.4s;
        }

        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
};

export default Hero;
