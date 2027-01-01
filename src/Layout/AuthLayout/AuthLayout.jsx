import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router";
import img from "../../assets/undraw_authentication_1evl (1).svg";
import Login from "../../Pages/Login/Login";
import Register from "../../Pages/Register/Register";

const EASE = [0.22, 1, 0.36, 1];
const ILLUSTRATION_TRANSITION = { duration: 0.65, ease: EASE };

const AuthLayout = () => {
  const location = useLocation();
  const isRegister = location.pathname.startsWith("/register");

  const formPanelClass =
    "font-display text-text-main flex items-center justify-center p-2 sm:p-4 w-full";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full max-w-5xl mx-auto items-center px-4 sm:px-6 py-6 md:py-8 overflow-x-hidden">
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-center justify-items-center">
        {/* Login form — fixed to the left slot */}
        <div className="col-start-1 row-start-1 w-full">
          <AnimatePresence mode="wait" initial={false}>
            {!isRegister && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -70 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: {
                    duration: 0.45,
                    ease: EASE,
                    delay: 0.2,
                  },
                }}
                exit={{
                  opacity: 0,
                  x: -70,
                  transition: { duration: 0.25, ease: EASE },
                }}
                className={formPanelClass}
              >
                <Login />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Register form — fixed to the right slot (same cell as login on mobile) */}
        <div className="col-start-1 md:col-start-2 row-start-1 w-full">
          <AnimatePresence mode="wait" initial={false}>
            {isRegister && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 70 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: {
                    duration: 0.45,
                    ease: EASE,
                    delay: 0.2,
                  },
                }}
                exit={{
                  opacity: 0,
                  x: 70,
                  transition: { duration: 0.25, ease: EASE },
                }}
                className={formPanelClass}
              >
                <Register />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Illustration — glides between the right and left grid cells */}
        <motion.div
          layout
          transition={ILLUSTRATION_TRANSITION}
          className={`col-start-1 row-start-2 md:row-start-1 w-full max-w-[420px] mx-auto px-2 sm:px-0 flex items-center justify-center ${
            isRegister ? "md:col-start-1" : "md:col-start-2"
          }`}
        >
          <motion.img
            layout
            transition={ILLUSTRATION_TRANSITION}
            src={img}
            alt="Auth"
            className="w-full h-auto"
          />
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
