import React, { useState } from "react";

const faqs = [
  {
    question: "How can I apply for a scholarship?",
    answer:
      "You can search for scholarships on our platform and follow the application guidelines provided for each opportunity.",
  },
  {
    question: "Is this service free?",
    answer:
      "Yes! Our platform is completely free for students looking for scholarships.",
  },
  {
    question: "Can I get guidance for multiple scholarships?",
    answer:
      "Absolutely. You can explore multiple scholarships and receive tips and guidance for each application.",
  },
  {
    question: "Do I need an account to apply?",
    answer:
      "Creating an account helps you save your progress and get personalized recommendations, but some information is accessible without signing up.",
  },
  {
    question: "How often are scholarships updated?",
    answer:
      "We regularly update our database to include the latest scholarships, deadlines, and eligibility criteria.",
  },
  {
    question: "Can I apply for international scholarships?",
    answer:
      "Yes! Our platform lists scholarships both local and international, along with detailed application guidance.",
  },
  {
    question: "Will I get personalized tips?",
    answer:
      "Yes, based on your profile, you can get personalized guidance and recommendations for scholarships.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-10 md:py-14 bg-linear-to-r from-blue-50 to-purple-50">
      <div className="site-container">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0A2540] mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-700 mb-6 md:mb-8 text-sm sm:text-base lg:text-lg font-medium">
            Answers to common questions about scholarships and how our platform works.
          </p>

          <div className="space-y-3 text-left">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className={`bg-white p-4 sm:p-5 rounded-2xl shadow-md border transition-shadow duration-300 cursor-pointer ${
                  openIndex === index ? "border-primary shadow-xl" : "hover:shadow-lg"
                }`}
                onClick={() => toggleFAQ(index)}
              >
                <div className="flex justify-between items-center gap-4">
                  <h3 className="text-base sm:text-lg font-semibold text-[#0A2540]">
                    {faq.question}
                  </h3>
                  <span
                    className={`shrink-0 text-primary text-2xl leading-none transform transition-transform duration-300 ${
                      openIndex === index ? "rotate-45" : "rotate-0"
                    }`}
                  >
                    +
                  </span>
                </div>
                {openIndex === index && (
                  <p className="mt-3 text-gray-700 text-sm sm:text-base leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
