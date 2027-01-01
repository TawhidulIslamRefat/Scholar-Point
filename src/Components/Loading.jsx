import React from 'react';
import Lottie from "lottie-react";
import loading from "../../public/loading.json";

const Loading = () => {
    return (
        <div className='flex justify-center items-center min-h-[50vh] py-12'>
           <div className='w-[220px] sm:w-[250px]'>
             <Lottie animationData={loading} loop={true} />
           </div>
        </div>
    );
};

export default Loading;
