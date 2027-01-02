import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "../src/index.css";

import DashBoardLayout from "../src/Layout/DashboardLayout/DashBoardLayout";
import Overview from "../src/Layout/DashboardLayout/Components/Overview";
import Profile from "../src/Layout/DashboardLayout/Components/Profile";
import AddScholarship from "../src/Layout/DashboardLayout/Components/AddScholarship";
import ManageScholarships from "../src/Layout/DashboardLayout/Components/ManageScholarships";
import ManageUsers from "../src/Layout/DashboardLayout/Components/ManageUsers";
import ManageApplications from "../src/Layout/DashboardLayout/Components/ManageApplications";
import AllReviews from "../src/Layout/DashboardLayout/Components/AllReviews";
import MyApplications from "../src/Layout/DashboardLayout/Components/MyApplications";
import MyReviews from "../src/Layout/DashboardLayout/Components/MyReviews";

const router = createBrowserRouter([
  {
    path: "/dashboard",
    element: <DashBoardLayout />,
    children: [
      { index: true, element: <Overview /> },
      { path: "overview", element: <Overview /> },
      { path: "profile", element: <Profile /> },
      { path: "add-scholarship", element: <AddScholarship /> },
      { path: "manage-scholarships", element: <ManageScholarships /> },
      { path: "manage-users", element: <ManageUsers /> },
      { path: "manage-applications", element: <ManageApplications /> },
      { path: "all-reviews", element: <AllReviews /> },
      { path: "my-applications", element: <MyApplications /> },
      { path: "my-reviews", element: <MyReviews /> },
    ],
  },
  { path: "*", element: <div style={{ padding: 24 }}>Not found</div> },
]);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
