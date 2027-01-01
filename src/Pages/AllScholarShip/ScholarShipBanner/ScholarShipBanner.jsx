import React, { useState } from "react";
import scholarshipBanner from "../../../assets/scholarship-banner.jpg";

const ScholarShipBanner = ({ setQuery }) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [location, setLocation] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = () => {
    setIsSearching(true);
    setQuery({
      search,
      scholarshipCategory: category,
      subjectCategory: subject,
      location,
    });
    setTimeout(() => setIsSearching(false), 500);
  };

  return (
    <section
      className="relative overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(620px circle at 90% 18%, rgba(35,204,136,0.18), transparent 55%), radial-gradient(480px circle at 8% 90%, rgba(22,163,74,0.12), transparent 60%), linear-gradient(135deg, #071A2E 0%, #0A2540 58%, #0E3349 100%)",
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

      <div className="site-container relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center py-10 sm:py-12 lg:py-14">
        <div className="lg:col-span-7 order-2 lg:order-1 flex flex-col gap-5">
          <div className="space-y-3 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/12 border border-primary/35 text-emerald-300 font-semibold text-xs sm:text-[13px] tracking-wide">
              <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_#23CC88]" />
              Smart Scholarship Directory
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.12] tracking-tight">
              Find Your Dream <span className="text-primary">Scholarship</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Unlock global opportunities with our smart search. Filter by
              funding type, subject, and location to find the right match for
              your future.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-white/20 shadow-2xl shadow-black/30 p-4 sm:p-5">
            <div className="space-y-3">
              <div className="relative">
                <svg
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search by University, Scholarship Name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition-all duration-200 text-slate-800 placeholder:text-slate-400 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="Filter by scholarship category"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-slate-700 text-sm font-medium appearance-none cursor-pointer hover:bg-slate-100/70 transition-colors pr-8"
                  >
                    <option value="">Category</option>
                    <option>Full Fund</option>
                    <option>Partial</option>
                    <option>Self Fund</option>
                  </select>
                  <svg
                    className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>

                <div className="relative">
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    aria-label="Filter by subject"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-slate-700 text-sm font-medium appearance-none cursor-pointer hover:bg-slate-100/70 transition-colors pr-8"
                  >
                    <option value="">Subject</option>
                    <option>Computer Science</option>
                    <option>Engineering</option>
                    <option>Business</option>
                    <option>Medical</option>
                  </select>
                  <svg
                    className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>

                <div className="relative">
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    aria-label="Filter by location"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-slate-700 text-sm font-medium appearance-none cursor-pointer hover:bg-slate-100/70 transition-colors pr-8"
                  >
                    <option value="">Location</option>
                    <option>USA</option>
                    <option>UK</option>
                    <option>Canada</option>
                    <option>Europe</option>
                  </select>
                  <svg
                    className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              <button
                onClick={handleSearch}
                disabled={isSearching}
                className="w-full py-3 sm:py-3.5 rounded-xl bg-linear-to-br from-primary to-green-600 hover:from-emerald-400 hover:to-green-600 text-[#062118] font-bold text-sm sm:text-[15px] shadow-lg shadow-primary/25 hover:shadow-primary/35 transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 cursor-pointer"
              >
                {isSearching ? (
                  <>
                    <div className="w-4 h-4 border-[2.5px] border-[#062118]/30 border-t-[#062118] rounded-full animate-spin" />
                    <span>Finding Scholarships...</span>
                  </>
                ) : (
                  <>
                    <span>Search Opportunities</span>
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
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[380px] sm:max-w-[440px] lg:max-w-full aspect-[12/11] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-black/40 bg-[#0f2942]">
            <img
              src={scholarshipBanner}
              alt="University scholar studying with books and laptop at a library desk"
              width="960"
              height="880"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#071A2E]/75 via-[#071A2E]/10 to-transparent pointer-events-none" />

            <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-4 z-20 bg-[#071A2E]/75 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-bold text-sm leading-tight">
                    Over 5,000+ Students
                  </p>
                  <p className="text-slate-300 text-xs font-medium">
                    Have secured their academic future
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ScholarShipBanner;
