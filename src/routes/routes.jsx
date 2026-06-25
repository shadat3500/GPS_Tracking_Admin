/* eslint-disable no-unused-vars */
import { createBrowserRouter, useRouteError, useNavigate } from "react-router-dom";
import MainLayout from "../layout/MainLayout";

const RouteErrorFallback = () => {
  const error    = useRouteError();
  const navigate = useNavigate();
  const msg      = error?.message || String(error);
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 px-6">
      <p className="text-sm text-red-500 font-mono bg-red-50 border border-red-200 px-4 py-2 rounded max-w-md text-center break-all">{msg}</p>
      <div className="flex gap-3">
        <button onClick={() => navigate("/")}          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">Go to Dashboard</button>
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300">Reload Page</button>
      </div>
    </div>
  );
};

// Auth
import SignIn         from "../page/Auth/SignIn/SignIn";
import ForgetPassword from "../page/Auth/ForgetPassword/ForgetPassword";
import Otp            from "../page/Auth/Otp/Otp";
import NewPassword    from "../page/Auth/NewPassword/NewPassword";
import { Navigate }  from "react-router-dom";
import AdminRoutes    from "./AdminRoutes";

// Dashboard
import DashboardHome from "../page/DashboardHome/DashboardHome";

// Core pages
import AllUserMap  from "../page/AllUserMap/AllUserMap";
import AlertsSOS   from "../page/AlertsSOS/AlertsSOS";
import GroupsPage  from "../page/Groups/GroupsPage";
import DevicesPage from "../page/Devices/DevicesPage";
import AnnouncementsPage from "../page/Announcements/AnnouncementsPage";

// Settings
import SettingsPage      from "../page/Settings/SettingsPage";
import Personalinfo      from "../page/ProfileInfo/Personalinfo";
import PersonalinfoEdit  from "../page/ProfileInfo/PersonalinfoEdit";
import PrivacyPolicyPage from "../page/PrivacyPolicy/PrivacyPolicyPage";
import EditPrivacyPolicy from "../page/EditPrivacyPolicy/EditPrivacyPolicy";
import TermsconditionPage from "../page/TermsCondition/TermsconditionPage";
import EditTermsConditions from "../page/EditTermsConditions/EditTermsConditions";
import AboutUsPage  from "../page/AboutUs/AboutUsPage";
import EditAboutUs  from "../page/EditAboutUs/EditAboutUs";
import AllFaq       from "../page/Faq/AllFaq";

// Notification
import Notification from "../component/Main/Notification/Notification";

// Legacy (kept for compatibility)
import MealPlan          from "../page/MealPlan/MealPlan";
import Subscriptions     from "../page/Subscriptions/Subscriptions";
import SubscriptionsList from "../page/Subscriptions/SubscriptionsList";
import PromoList         from "../page/Subscriptions/PromoList";
import ReportAndIssue    from "../page/ReportAndIssue/ReportAndIssue";
import EventsAll         from "../page/Events/EventsAll";
import EventsAllDetails  from "../page/Events/EventsAllDetails";
import UserRequestList   from "../page/Users/UserRequestList";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AdminRoutes><MainLayout /></AdminRoutes>,
    errorElement: <RouteErrorFallback />,
    children: [
      { index: true,                element: <DashboardHome /> },

      // ── Core admin pages ──────────────────────────────────
      { path: "groups",             element: <GroupsPage /> },
      { path: "live-map",           element: <AllUserMap /> },
      { path: "alerts-sos",         element: <AlertsSOS /> },
      { path: "devices",            element: <DevicesPage /> },
      { path: "announcements",      element: <AnnouncementsPage /> },

      // ── Legacy ─────────────────────────────────────────────
      { path: "agency-list",        element: <UserRequestList /> },
      { path: "meal-plan",          element: <MealPlan /> },
      { path: "events",             element: <EventsAll /> },
      { path: "events/:id",         element: <EventsAllDetails /> },
      { path: "subscriptions",      element: <Subscriptions /> },
      { path: "subscription-list",  element: <SubscriptionsList /> },
      { path: "promo-list",         element: <PromoList /> },
      { path: "report-issue",       element: <ReportAndIssue /> },
      { path: "notification",       element: <Notification /> },

      // ── Settings ───────────────────────────────────────────
      { path: "settings",                              element: <SettingsPage /> },
      { path: "settings/personal-info",               element: <Personalinfo /> },
      { path: "settings/personal-info/edit",          element: <PersonalinfoEdit /> },
      { path: "settings/privacy-policy",              element: <PrivacyPolicyPage /> },
      { path: "settings/edit-privacy-policy",         element: <EditPrivacyPolicy /> },
      { path: "settings/terms-conditions",            element: <TermsconditionPage /> },
      { path: "settings/edit-terms-conditions/:id",   element: <EditTermsConditions /> },
      { path: "settings/about-us",                    element: <AboutUsPage /> },
      { path: "settings/edit-about-us/:id",           element: <EditAboutUs /> },
      { path: "settings/all-faq",                     element: <AllFaq /> },
    ],
  },
  {
    path: "/auth",
    errorElement: <h1>Auth Error</h1>,
    children: [
      { index: true,               element: <Navigate to="/auth/login" replace /> },
      { path: "login",             element: <SignIn /> },
      { path: "forget-password",   element: <ForgetPassword /> },
      { path: "otp/:email",        element: <Otp /> },
      { path: "new-password/:email", element: <NewPassword /> },
    ],
  },
]);

export default router;
