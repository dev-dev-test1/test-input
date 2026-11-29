import { useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DEFAULT_FILTERS, FiltersContext, type Filters } from './context/FiltersContext';
import BookingsPage from './pages/BookingsPage';
import CalendarPage from './pages/CalendarPage';
import VenueDetailPage from './pages/VenueDetailPage';
import VenuesPage from './pages/VenuesPage';

const NAV = [
  { to: '/venues', label: 'Venues' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/bookings', label: 'Bookings' },
];

function pageTitle(pathname: string): string {
  if (pathname.startsWith('/venues/')) return 'Venue';
  if (pathname.startsWith('/calendar')) return 'Year calendar';
  if (pathname.startsWith('/bookings')) return 'Bookings';
  return 'Venues';
}

export default function App() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const location = useLocation();

  return (
    <FiltersContext.Provider value={{ filters, setFilters }}>
      <div className="app">
        <aside className="sidebar">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            Hallbook
          </div>
          <nav>
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="main">
          <header className="topbar">
            <h1>{pageTitle(location.pathname)}</h1>
          </header>
          <main className="content">
            <Routes>
              <Route path="/" element={<Navigate to="/venues" replace />} />
              <Route path="/venues" element={<VenuesPage />} />
              <Route path="/venues/:id" element={<VenueDetailPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/bookings" element={<BookingsPage />} />
              <Route path="*" element={<Navigate to="/venues" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </FiltersContext.Provider>
  );
}
