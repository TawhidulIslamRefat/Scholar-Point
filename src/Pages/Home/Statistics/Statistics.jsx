import React from "react";

const statistics = [
  { label: "Scholarships Awarded", value: 520 },
  { label: "Students Supported", value: 2400 },
  { label: "Applications Processed", value: 3800 },
  { label: "Positive Reviews", value: "4.8/5" },
];

const Statistics = () => {
  return (
    <section className="py-10 md:py-14">
      <div className="site-container">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3">
            Our Impact in Numbers
          </h2>
          <p className="text-gray-600 max-w-2xl font-medium mx-auto text-sm sm:text-base">
            See how our Scholarship Management System has helped thousands of students achieve their dreams.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 text-center">
          {statistics.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-lg transition">
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-green-700 mb-2">
                {stat.value}
              </h3>
              <p className="text-gray-700 font-medium text-sm sm:text-base">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Statistics;
