import React, { useEffect, useState } from "react";
import TopScholarshipCard from "./TopScholarshipCard/TopScholarshipCard";
import Loading from "../../../Components/Loading";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import Swal from "sweetalert2";

const TopScholarships = () => {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const axiosSecure = useAxiosSecure();

  useEffect(() => {
    axiosSecure
      .get("/top-scholarships")
      .then((res) => {
        const data = res.data;
        const sorted = data.sort((a, b) => {
          if (a.applicationFees === b.applicationFees) {
            return (
              new Date(b.scholarshipPostDate) - new Date(a.scholarshipPostDate)
            );
          }
          return a.applicationFees - b.applicationFees;
        });
        setScholarships(sorted.slice(0, 8));
      })
      .catch((err) => {
        Swal.fire("Error to fetch data", err);
      })
      .finally(() => setLoading(false));
  }, [axiosSecure]);

  if (loading) {
    return <Loading />;
  }

  return (
    <section className="py-10 md:py-14">
      <div className="site-container">
        <div className="text-center mb-6 md:mb-8" data-aos="fade-up">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3">
            Top Scholarships
          </h2>
          <p className="text-gray-600 font-medium text-sm sm:text-base">
            Achieve More with the World’s Best Scholarships
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {scholarships.slice(0, 8).map((scholarship) => (
            <TopScholarshipCard
              key={scholarship._id}
              scholarship={scholarship}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopScholarships;
