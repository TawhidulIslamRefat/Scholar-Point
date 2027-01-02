const roleParam = () =>
  (new URLSearchParams(window.location.search).get("role") || "admin").toLowerCase();

const ACCOUNTS = {
  admin: {
    displayName: "Ayesha Rahman",
    email: "admin@scholarpoint.demo",
    photoURL: "",
  },
  moderator: {
    displayName: "Marcus Lee",
    email: "moderator@scholarpoint.demo",
    photoURL: "",
  },
  student: {
    displayName: "Nuruzzaman Islam",
    email: "student@scholarpoint.demo",
    photoURL: "",
  },
};

const useAuth = () => {
  const account = ACCOUNTS[roleParam()] || ACCOUNTS.admin;
  return {
    user: account,
    updateUser: async () => {},
    setUser: () => {},
    logOut: async () => {},
    signIn: async () => {},
    signInGoogle: async () => {},
  };
};

export default useAuth;
