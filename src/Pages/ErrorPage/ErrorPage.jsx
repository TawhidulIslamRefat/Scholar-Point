import React from "react";
import error from "../../../public/404 website error animation.json";
import Lottie from "lottie-react";
const ErrorPage = () => {
  return (
    <div>
      <title>Error</title>
      <div className="flex flex-col justify-center items-center min-h-[60vh] px-4 py-10">
        <div className="w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[560px]">
          <Lottie animationData={error} loop={true} />
          <div className="flex flex-col justify-center items-center mt-4">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center">
              Page Not <span className="text-[#FFC256]">Found!</span>
            </h1>
            <p className="text-sm sm:text-base font-medium text-center text-gray-600 mt-4 max-w-xl">
              Oops! The page you are looking for does not exist. It might have
              been moved or deleted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
