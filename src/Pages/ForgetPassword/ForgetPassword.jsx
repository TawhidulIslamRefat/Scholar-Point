import React, { useState } from "react";
import img from "../../assets/undraw_authentication_1evl (1).svg";
import logo from "../../assets/scholarpoint-logo.svg";
import { Link, useLocation, useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth";
import Swal from "sweetalert2";
const ForgetPassword = () => {
  const navigate = useNavigate();
  const { forgetPassword } = useAuth();
  const location = useLocation();
  const preEmail = location.state?.email || "";
  const [email, setEmail] = useState(preEmail);
  const handleForgetPassword = (event) => {
    event.preventDefault();
    if (!email) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Please Enter Your Email First",
      });
      return;
    }
    forgetPassword(email)
      .then(() => {
        Swal.fire({
          position: "center",
          icon: "success",
          title: "Password Reset email sent! Check your Inbox",
          showConfirmButton: false,
          timer: 1500,
        });
        navigate("/login");
      })
      .catch((error) => {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: error.message,
          confirmButtonColor: "#FF5A3C",
        });
      });
  };

  return (
    <div>
      <title>Forget Password</title>
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 md:py-10 flex flex-col md:flex-row justify-center items-center gap-6 md:gap-8 min-h-[calc(100vh-4rem)]">
        <div className="font-display text-text-main flex items-center justify-center p-2 sm:p-4 flex-1 w-full">
          <div className="w-full max-w-[460px] mx-auto">
            <header className="mb-6">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 mb-4 hover:opacity-85 transition-opacity"
              >
                <img
                  src={logo}
                  alt="ScholarPoint logo"
                  width="36"
                  height="36"
                  className="w-9 h-9 object-contain shrink-0"
                />
                <span className="text-xl font-bold tracking-tight text-[#0A2540]">
                  Scholar<span className="bg-linear-to-r from-primary to-green-600 bg-clip-text text-transparent">Point</span>
                </span>
              </Link>
              <h1 className="text-3xl font-bold text-dark mb-2">
                Recover Your Account
              </h1>
              <p className="text-text-sub text-sm font-normal">
                Please enter your Email and Recover Your Account
              </p>
            </header>

            <form onSubmit={handleForgetPassword} className="space-y-4">
              <div>
                <label
                  className="block text-sm font-bold text-dark mb-1.5"
                  htmlFor="email"
                >
                  Email
                </label>
                <input
                  className="w-full border border-gray-300 rounded-md px-4 py-3 text-sm text-dark placeholder-gray-400 focus:ring-1 focus:ring-dark focus:border-dark outline-none transition-all"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  type="email"
                />
              </div>
              <button
                className="w-full bg-[#1A1A1A] text-white font-bold rounded-lg py-3  transition-all duration-300 shadow-sm mt-2 hover:bg-primary"
                type="submit"
              >
                Forget Password
              </button>
            </form>

            <div className="mt-5 text-center">
              <p className="text-sm text-gray-500">
                <Link
                  to="/login"
                  className="font-bold text-dark hover:underline ml-0.5 hover:text-primary"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
        <div className="flex-1 w-full max-w-[420px] mx-auto px-2 sm:px-0">
          <img src={img} alt="Auth" className="w-full h-auto" />
        </div>
      </div>
    </div>
  );
};

export default ForgetPassword;
