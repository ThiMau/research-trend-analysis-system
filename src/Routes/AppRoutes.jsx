import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../Page/Authentication/Login/Login";
import Register from "../Page/Authentication/Register/Register";
import ForgetPassword from "../Page/Authentication/ForgetPassword/ForgetPassword";
import OTPVerification from "../Page/Authentication/OTPVerification/OTPVerification";

import Dashboard from "../Page/User/Dashboard/Dashboard";
import Search from "../Page/User/Search/Search";
import TrendAnalytic from "../Page/User/TrendAnalytic/TrendAnalytic";
import MyLibrary from "../Page/User/MyLibrary/MyLibrary";
import Report from "../Page/User/Report/Report";
import NotificationPage from "../Page/User/NotificationPage/NotificationPage";

import PaperDetail from "../Page/Detail/PaperDetail/PaperDetail";
import AuthorDetail from "../Page/Detail/AuthorDetail/AuthorDetail";
import JournalDetail from "../Page/Detail/JournalDetail/JournalDetail";
import TopicDetail from "../Page/Detail/TopicDetail/TopicDetail";
import ResetPassword from "../Page/Authentication/ResetPassword/ResetPassword";
import Profile from "../Page/User/Profile/Profile";
import ProtectedRoute from "./ProtectedRoute";
import UserManagement from "../Page/Admin/UserManagement/UserManagement";
import ReportManagement from "../Page/Admin/ReportManagement/ReportManagement";
import PremiumPackageManagement from "../Page/Admin/PremiumPackageManagement/PremiumPackageManagement";
import SyncManagement from "../Page/Admin/SyncManagement/SyncManagement";
import PaperController from "../Page/Admin/PaperController/PaperController";

import Sidebar from "../components/Sidebar/Sidebar";
import SearchBar from "../components/SearchBar/SearchBar";
import ErrorBoundary from "../components/ErrorBoundary/ErrorBoundary";
import Payment from "../Page/User/Payment/Payment";
import PaymentSuccess from "../Page/User/Payment/PaymentSuccess";
import PaymentCancel from "../Page/User/Payment/PaymentCancel";
import Premium from "../Page/User/Premium/Premium";
import Compare from "../Page/Premium/CompareFIle/Compare";
import Subscription from "../Page/User/Subscription/Subscription";
import PaymentHistory from "../Page/User/PaymentHistory/PaymentHistory";

function MainLayout({ children, showSearchInput = true }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />

      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "5px 0",
        }}
      >
        <div
          style={{
            width: "100%",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
            padding: "0 24px",
          }}
        >
          <SearchBar showInput={showSearchInput} />
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= AUTH ================= */}

        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forget-password"
          element={<ForgetPassword />}
        />

        <Route
          path="/verify-email"
          element={<OTPVerification />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* ================= MAIN ================= */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <MainLayout showSearchInput={false}>
                <Search />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/trend-analytic"
          element={
            <ProtectedRoute>
              <MainLayout>
                <TrendAnalytic />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-library"
          element={
            <ProtectedRoute>
              <MainLayout>
                <MyLibrary />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/premium"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Premium />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/premium/compare"
          element={
            <ProtectedRoute allowedRoles={["PREMIUM", "ADMIN"]}>
              <MainLayout>
                <Compare />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment"
          element={
            <ProtectedRoute>
              <MainLayout showSearchInput={false}>
                <Payment />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment/success"
          element={
            <ProtectedRoute>
              <MainLayout showSearchInput={false}>
                <PaymentSuccess />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment/cancel"
          element={
            <ProtectedRoute>
              <MainLayout showSearchInput={false}>
                <PaymentCancel />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/subscription"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Subscription />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment-history"
          element={
            <ProtectedRoute>
              <MainLayout>
                <PaymentHistory />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* ================= DETAIL ================= */}

        <Route
          path="/papers/:paperId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <PaperDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/authors/:authorId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <AuthorDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/journals/:journalId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <JournalDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/topics/:topicId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <TopicDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Profile />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Report />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <MainLayout>
                <NotificationPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <MainLayout>
                <UserManagement />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <MainLayout>
                <ReportManagement />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/premiums"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <MainLayout>
                <PremiumPackageManagement />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/sync"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <MainLayout>
                <SyncManagement />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/papers"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <MainLayout>
                <PaperController />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* ================= 404 ================= */}

        <Route
          path="*"
          element={<Navigate to="/login" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;