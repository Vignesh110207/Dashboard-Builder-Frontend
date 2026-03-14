import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/orders', label: 'Customer Orders', icon: '📦' },
];

export default function AppLayout() {
  const location = useLocation();

  const getTitle = () => {
    if (location.pathname.includes('configure')) return 'Configure Dashboard';
    if (location.pathname.includes('dashboard')) return 'Dashboard';
    if (location.pathname.includes('orders')) return 'Customer Orders';
    return 'Halleyx';
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span>Halleyx</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">{getTitle()}</div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
