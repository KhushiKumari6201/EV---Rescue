import { Navigate, Route, Routes } from 'react-router-dom'
import CustomerLayout from '../layouts/CustomerLayout.jsx'
import DriverLayout from '../layouts/DriverLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import useAuth from '../hooks/useAuth.js'
import { roleHome } from '../utils/roles.js'
import AdminDashboard from '../pages/admin/Dashboard.jsx'
import Login from '../pages/auth/Login.jsx'
import Signup from '../pages/auth/Signup.jsx'
import AssistanceList from '../pages/customer/AssistanceList.jsx'
import BookingSummary from '../pages/customer/BookingSummary.jsx'
import BookingDetails from '../pages/customer/BookingDetails.jsx'
import Bookings from '../pages/customer/Bookings.jsx'
import CustomerDashboard from '../pages/customer/Dashboard.jsx'
import EmergencyBooking from '../pages/customer/EmergencyBooking.jsx'
import Help from '../pages/customer/Help.jsx'
import NewAssistance from '../pages/customer/NewAssistance.jsx'
import NewBooking from '../pages/customer/NewBooking.jsx'
import Notifications from '../pages/customer/Notifications.jsx'
import CustomerProfile from '../pages/customer/Profile.jsx'
import Reviews from '../pages/customer/Reviews.jsx'
import Stations from '../pages/customer/Stations.jsx'
import Vehicles from '../pages/customer/Vehicles.jsx'
import DriverBookings from '../pages/driver/Bookings.jsx'
import DriverDashboard from '../pages/driver/Dashboard.jsx'
import DriverEarnings from '../pages/driver/Earnings.jsx'
import DriverProfile from '../pages/driver/Profile.jsx'
import DriverRequests from '../pages/driver/Requests.jsx'
import About from '../pages/public/About.jsx'
import Contact from '../pages/public/Contact.jsx'
import Home from '../pages/public/Home.jsx'
import HowItWorks from '../pages/public/HowItWorks.jsx'
import NotFound from '../pages/public/NotFound.jsx'
import Pricing from '../pages/public/Pricing.jsx'
import Services from '../pages/public/Services.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

// /dashboard simply forwards a logged-in user to their own role dashboard.
function DashboardRedirect() {
  const { user } = useAuth()
  return <Navigate to={roleHome(user?.role)} replace />
}

// Route groups:
// - Public pages + Login/Signup share PublicLayout (Navbar + Footer).
// - The customer area is a full shell (CustomerLayout: sidebar + topbar) and is
//   guarded to the customer role. Placeholder pages are labelled "Coming soon".
// - Driver and admin dashboards are still labelled placeholders inside PublicLayout.
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public website + auth pages */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
      </Route>

      {/* Any logged-in role */}
      <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<DashboardRedirect />} />
      </Route>

      {/* Customer area */}
      <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
        <Route path="customer" element={<CustomerLayout />}>
          <Route index element={<Navigate to="/customer/dashboard" replace />} />
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="bookings/new" element={<NewBooking />} />
          <Route path="bookings/emergency/new" element={<EmergencyBooking />} />
          <Route path="bookings/new/summary" element={<BookingSummary />} />
          <Route path="bookings/:id" element={<BookingDetails />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="help" element={<Help />} />
          <Route path="assistance/new" element={<NewAssistance />} />
          <Route path="assistance" element={<AssistanceList />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="stations" element={<Stations />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<CustomerProfile />} />
          {/* Unknown customer URLs fall back to the overview */}
          <Route path="*" element={<Navigate to="/customer/dashboard" replace />} />
        </Route>
      </Route>

      {/* Driver area (DriverLayout shell; Booking Requests is a labelled placeholder) */}
      <Route element={<ProtectedRoute allowedRoles={['driver']} />}>
        <Route path="driver" element={<DriverLayout />}>
          <Route index element={<Navigate to="/driver/dashboard" replace />} />
          <Route path="dashboard" element={<DriverDashboard />} />
          <Route path="bookings/requests" element={<DriverRequests />} />
          <Route path="bookings" element={<DriverBookings />} />
          <Route path="earnings" element={<DriverEarnings />} />
          <Route path="profile" element={<DriverProfile />} />
          {/* Unknown driver URLs fall back to the dashboard */}
          <Route path="*" element={<Navigate to="/driver/dashboard" replace />} />
        </Route>
      </Route>

      {/* Admin dashboard placeholder (keeps the public navbar/footer for now) */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<PublicLayout />}>
          <Route path="admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Route>

      {/* Unknown URLs (public 404 page) */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
