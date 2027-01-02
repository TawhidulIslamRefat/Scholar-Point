const useRole = () => {
  const role = (new URLSearchParams(window.location.search).get("role") || "admin").toLowerCase();
  if (role === "moderator") return { role: "Moderator", roleLoading: false };
  if (role === "student") return { role: "Student", roleLoading: false };
  return { role: "Admin", roleLoading: false };
};

export default useRole;
