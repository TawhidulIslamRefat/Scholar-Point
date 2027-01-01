import React from "react";
import { Link } from "react-router";

const Guidelines = () => {
  const guidelines = [
    {
      title: "General Information",
      content:
        "The Scholarship Management System is designed to provide financial assistance to eligible students based on academic performance, financial need, and other criteria defined by the scholarship provider. Applicants must ensure that all information provided is accurate and complete.",
    },
    {
      title: "Eligibility Criteria",
      items: [
        "The applicant must be a registered and active student.",
        "Applicants must meet the minimum academic requirements.",
        "Only students from eligible institutions may apply.",
        "Financial-need-based scholarships require income verification.",
        "Each applicant can apply for multiple scholarships if eligible.",
      ],
    },
    {
      title: "Required Documents",
      items: [
        "Recent passport-size photograph",
        "Academic certificates and transcripts",
        "National ID card / Birth certificate",
        "Proof of income (if applicable)",
        "Recommendation letter (if required)",
      ],
      note: "All documents must be clear, valid, and uploaded in the supported file formats.",
    },
    {
      title: "Application Process",
      ordered: true,
      items: [
        "Create an account or log in to your dashboard.",
        "Complete your personal, academic, and financial information.",
        "Select a scholarship that matches your eligibility.",
        "Upload all required documents.",
        "Review the application carefully before submission.",
        "Submit the application before the deadline.",
      ],
    },
    {
      title: "Application Review & Selection",
      content:
        "All applications are reviewed by the scholarship committee. Selection is based on eligibility, academic merit, financial need, and available funding. Meeting minimum requirements does not guarantee approval.",
    },
    {
      title: "Application Status & Notifications",
      statuses: [
        {
          label: "Submitted",
          desc: "Application has been successfully submitted.",
        },
        { label: "Under Review", desc: "Application is being evaluated." },
        { label: "Approved", desc: "Scholarship has been granted." },
        { label: "Rejected", desc: "Application did not meet requirements." },
      ],
    },
    {
      title: "Rules & Regulations",
      items: [
        "Providing false information may result in disqualification.",
        "Late submissions will not be accepted.",
        "Scholarship decisions are final and non-negotiable.",
        "Violation of rules may lead to cancellation.",
      ],
    },
    {
      title: "Responsibilities of Scholarship Recipients",
      items: [
        "Maintain required academic performance.",
        "Use funds only for educational purposes.",
        "Submit progress reports if required.",
      ],
    },
    {
      title: "Privacy & Data Protection",
      content:
        "All personal data submitted through this platform is kept confidential and used solely for scholarship evaluation and administration.",
    },
  ];

  return (
    <div className="bg-gray-50">
      <div
        className="relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(560px circle at 85% 20%, rgba(35,204,136,0.18), transparent 60%), radial-gradient(460px circle at 15% 85%, rgba(22,163,74,0.12), transparent 60%), linear-gradient(135deg, #071A2E 0%, #0A2540 60%, #0D3048 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div className="site-container relative z-10 py-10 sm:py-12 md:py-14 text-center">
          <div className="max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/12 border border-primary/35 text-emerald-300 font-semibold text-xs sm:text-[13px] tracking-wide">
              <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_#23CC88]" />
              Application Guide
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Scholarship Application{" "}
              <span className="text-primary">Guidelines</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              Please read all instructions carefully to ensure a successful
              scholarship application.
            </p>
          </div>
        </div>
      </div>

      <div className="site-container py-8 md:py-10">
        <div className="space-y-5 md:space-y-6">
          {guidelines.map((section, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6 md:p-7"
            >
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-primary">
                {index + 1}. {section.title}
              </h2>

              {section.content && (
                <p className="text-gray-700 font-medium  leading-relaxed">
                  {section.content}
                </p>
              )}

              {section.items && !section.ordered && (
                <ul className="space-y-2.5">
                  {section.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-gray-700"
                    >
                      <span className="text-primary font-bold mt-0.5">•</span>
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.ordered && (
                <ol className="space-y-2.5 list-decimal list-inside">
                  {section.items.map((item, idx) => (
                    <li key={idx} className="text-gray-700 font-medium pl-2">
                      {item}
                    </li>
                  ))}
                </ol>
              )}

              {section.note && (
                <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
                  <p className="text-sm font-medium text-blue-900">
                    <strong>Note:</strong> {section.note}
                  </p>
                </div>
              )}

              {section.statuses && (
                <div className="space-y-3">
                  {section.statuses.map((status, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <span className="font-semibold text-gray-900">
                          {status.label}
                        </span>
                        <span className="text-gray-600 font-medium text-sm ml-2">
                          – {status.desc}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-6 md:mt-8 bg-white border-2 border-primary rounded-xl p-5 sm:p-6 md:p-7 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
            Share Your Feedback
          </h2>
          <p className="text-gray-600 mb-5 max-w-2xl mx-auto font-medium">
            Your feedback helps us improve the Scholarship Management System.
            Please let us know your suggestions, ideas, or any issues you have
            faced during the application process.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to='/feedback' className="bg-primary hover:bg-green-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors">
              Submit Feedback
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Guidelines;
