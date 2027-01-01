import React from "react";
import Swal from "sweetalert2";

const handleNewsLetter = (e) => {
  e.preventDefault();
  Swal.fire({
    icon: "success",
    title: "Thanks For Joining Our NewsLetter",
    confirmButtonColor: "#08B89D",
  });
  e.target.reset();
};

const NewsletterSection = () => {
  return (
    <section className="w-full bg-[#08B89D] py-10 md:py-14 relative overflow-hidden">
      <div className="absolute left-0 top-0 h-full w-32 sm:w-64 bg-[#7DE7D1] rounded-br-[80px] sm:rounded-br-[120px]"></div>

      <div className="absolute right-0 bottom-0 h-36 sm:h-52 w-40 sm:w-72 bg-[#7DE7D1] rounded-tl-[80px] sm:rounded-tl-[120px]"></div>

      <div className="absolute right-12 top-10 space-y-2 hidden sm:block">
        <div className="flex space-x-2">
          <div className="w-4 h-4 border-2 border-white rounded-xl"></div>
          <div className="w-4 h-4 border-2 border-white rounded-xl"></div>
        </div>
        <div className="flex space-x-2">
          <div className="w-4 h-4 border-2 border-white rounded-xl"></div>
          <div className="w-4 h-4 border-2 border-white rounded-xl"></div>
        </div>
      </div>

      <div className="absolute left-20 bottom-10 hidden sm:block">
        <div className="w-10 h-10 bg-white rotate-45 rounded-md"></div>
      </div>

      <div className="site-container relative z-10 flex flex-col md:flex-row items-center justify-between gap-5 md:gap-8">
        <div className="text-center md:text-left">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
            Join Our Newsletter
          </h2>
          <p className="text-white text-sm sm:text-base lg:text-lg font-medium">
            Subscribe our newsletter to get our latest update & news.
          </p>
        </div>

        <form onSubmit={handleNewsLetter} className="w-full md:w-auto md:max-w-xl">
          <div className="flex bg-white rounded-2xl shadow-lg overflow-hidden w-full h-[56px] sm:h-[60px]">
            <input
              type="email"
              placeholder="Enter your email:"
              className="flex-1 min-w-0 px-4 sm:px-5 text-sm sm:text-base outline-none text-gray-700"
              required
            />
            <button
              type="submit"
              className="bg-black text-white px-4 sm:px-8 text-sm sm:text-base font-semibold hover:opacity-90 shrink-0 whitespace-nowrap"
            >
              Subscribe Now
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default NewsletterSection;
