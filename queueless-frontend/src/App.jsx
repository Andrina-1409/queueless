import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Navbar from './components/Navbar.jsx';

import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import HomePage from './pages/user/HomePage.jsx';
import BookingPage from './pages/user/BookingPage.jsx';
import MyBookingsPage from './pages/user/MyBookingsPage.jsx';
import QueueTrackerPage from './pages/user/QueueTrackerPage.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import QueueManagementPage from './pages/admin/QueueManagementPage.jsx';
import AnalyticsPage from './pages/admin/AnalyticsPage.jsx';

const Layout = ({ children }) => {
  const { isLoggedIn } = useAuth();
  return (
      <div>
        {isLoggedIn() && <Navbar />}
        {children}
      </div>
  );
};

function App() {
  return (
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* User routes */}
            <Route path="/home" element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            } />
            <Route path="/book" element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
            } />
            <Route path="/bookings" element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            } />
            <Route path="/track/:bookingId" element={
              <ProtectedRoute>
                <QueueTrackerPage />
              </ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/queue/:counterId" element={
              <ProtectedRoute adminOnly={true}>
                <QueueManagementPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/analytics" element={
              <ProtectedRoute adminOnly={true}>
                <AnalyticsPage />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
  );
}

export default App;