import React from "react";

const CallToAction = () => {
  return (
    <section className="bg-primary/10 py-10 md:py-14">
      <div className="site-container text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 text-gray-900">
            Ready to Start Your Scholarship Journey?
          </h2>
          <p className="text-gray-700 font-medium mb-6 text-sm sm:text-base">
            Apply for scholarships, track your applications, and manage your
            documents efficiently—all in one platform. Don’t miss out on your
            opportunities!
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <a
              href="/all-scholarship"
              className="bg-primary hover:bg-green-700 text-white font-medium px-8 py-3 rounded-lg transition"
            >
              Apply Now
            </a>
            <a
              href="/guideline"
              className="bg-white hover:bg-gray-100 text-primary border-2 border-primary font-medium px-8 py-3 rounded-lg transition"
            >
              Learn More
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CallToAction;
