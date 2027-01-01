import React from 'react';
import Navbar from '../../Pages/Shered/Navbar/Navbar';
import Footer from '../../Pages/Shered/Footer/Footer';
import { Outlet } from 'react-router';

const RootLayout = () => {
    return (
        <div className="flex min-h-screen flex-col bg-[#F6FAFF]">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};

export default RootLayout;
