import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

// Temporary placeholder so routes work cleanly until each page file is added
function ComingSoonPage({ title, description }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <div className="card p-10">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <div className="mt-6">
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Discovery pages (replace placeholders as we build them) */}
          <Route
            path="/medicines"
            element={
              <ComingSoonPage
                title="Medicines Catalog"
                description="This page will list medicines and show pharmacies carrying them."
              />
            }
          />
          <Route
            path="/blood"
            element={
              <ComingSoonPage
                title="Blood Bank Availability"
                description="This page will let users filter blood groups and components by city and area."
              />
            }
          />
          <Route
            path="/resources"
            element={
              <ComingSoonPage
                title="Healthcare Resources"
                description="This page will list oxygen cylinders, ICU beds, ambulances, and equipment."
              />
            }
          />
          <Route
            path="/providers"
            element={
              <ComingSoonPage
                title="Healthcare Providers"
                description="This page will display verified pharmacies, hospitals, and blood banks."
              />
            }
          />
          <Route
            path="/providers/:id"
            element={
              <ComingSoonPage
                title="Provider Details"
                description="This page will show full provider contact info, medicines, blood stock, and resources."
              />
            }
          />

          {/* Role-protected dashboards */}
          <Route
            path="/dashboard/customer"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <ComingSoonPage
                  title="Customer Dashboard"
                  description="Manage your profile, password, and saved healthcare providers."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/provider"
            element={
              <ProtectedRoute allowedRoles={['provider']}>
                <ComingSoonPage
                  title="Provider Dashboard"
                  description="Manage your provider profile, medicine stock, blood inventory, and resources."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ComingSoonPage
                  title="Admin Dashboard"
                  description="View platform stats, manage users, and verify healthcare providers."
                />
              </ProtectedRoute>
            }
          />

          {/* 404 fallback */}
          <Route
            path="*"
            element={
              <ComingSoonPage
                title="404 — Page Not Found"
                description="The page you are looking for does not exist."
              />
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
