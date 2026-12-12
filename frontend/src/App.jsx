import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import HomePage from './pages/HomePage';
import EventsPage from './pages/EventsPage';
import EventDetailsPage from './pages/EventDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboardPage from './pages/UserDashboardPage';
import BookingsPage from './pages/BookingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import EventManagementPage from './pages/EventManagementPage';
import NotFoundPage from './pages/NotFoundPage';

function Layout({ children }) {
  return <div className="flex min-h-screen flex-col"><Navbar /><div className="flex-1">{children}</div><Footer /></div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout><HomePage /></Layout>} />
          <Route path="/events" element={<Layout><EventsPage /></Layout>} />
          <Route path="/events/:id" element={<Layout><EventDetailsPage /></Layout>} />
          <Route path="/login" element={<Layout><LoginPage /></Layout>} />
          <Route path="/register" element={<Layout><RegisterPage /></Layout>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Layout><UserDashboardPage /></Layout>} />
            <Route path="/bookings" element={<Layout><BookingsPage /></Layout>} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Layout><AdminDashboardPage /></Layout>} />
            <Route path="/admin/events" element={<Layout><EventManagementPage /></Layout>} />
          </Route>
          <Route path="*" element={<Layout><NotFoundPage /></Layout>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
