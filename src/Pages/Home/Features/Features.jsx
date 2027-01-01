import React from "react";

const features = [
  {
    title: "All-in-One Scholarship Access",
    desc: "Browse and apply for multiple scholarship programs in a single, centralized platform, saving time and effort.",
  },
  {
    title: "Clear & Transparent Process",
    desc: "Follow a step-by-step application workflow with clear instructions, ensuring no steps are missed.",
  },
  {
    title: "Real-Time Application Tracking",
    desc: "Track your scholarship application status instantly, including approvals, comments, and updates from reviewers.",
  },
  {
    title: "Secure & Confidential Data Storage",
    desc: "All personal details and uploaded documents are encrypted and stored safely to guarantee privacy and security.",
  },
  {
    title: "Advanced Admin & Reviewer Tools",
    desc: "Admins and reviewers can manage applications efficiently, review candidates, and generate comprehensive reports.",
  },
  {
    title: "Instant Alerts & Notifications",
    desc: "Receive real-time notifications for deadlines, status updates, approvals, or any required action.",
  },
];

const Features = () => {
  return (
    <section className="py-10 md:py-14">
      <div className="site-container">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3">
            Platform Features
          </h2>
          <p className="text-gray-600 font-medium max-w-2xl mx-auto text-sm sm:text-base">
            Our Scholarship Management System is designed to make applying and managing scholarships easy, secure, and transparent.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white border border-primary/20 rounded-xl p-5 sm:p-6 hover:shadow-lg transition-shadow"
            >
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold mb-4">
                ✓
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-700 font-medium text-sm sm:text-base">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
