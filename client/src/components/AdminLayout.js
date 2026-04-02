import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

function AdminLayout() {
  return (
    <div className="app-shell d-lg-flex">
      <aside className="app-sidebar">
        <div className="app-sidebar__brand">
          <div className="app-sidebar__brand-mark">EM</div>
          <div>
            <div className="fw-bold fs-5">Event Module</div>
            <div className="app-sidebar__brand-copy">Standalone demo workspace</div>
          </div>
        </div>

        <div className="app-sidebar__nav">
          <NavLink
            to="/admin/events"
            className={({ isActive }) =>
              `app-sidebar__link${isActive ? ' active' : ''}`
            }
          >
            <span>Event List</span>
            <span>01</span>
          </NavLink>
          <NavLink
            to="/admin/create-event"
            className={({ isActive }) =>
              `app-sidebar__link${isActive ? ' active' : ''}`
            }
          >
            <span>Create Event</span>
            <span>02</span>
          </NavLink>
        </div>
      </aside>

      <main className="app-main flex-grow-1">
        <div className="app-topbar d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <div className="page-eyebrow">Admin Workspace</div>
            <div className="fw-bold fs-4">Invite, register, and control join access cleanly.</div>
          </div>
          <div className="text-end text-muted">
            <div>Reference direction: Vuexy-style admin shell</div>
            <div>Designed for future Node + React + MongoDB + Redis integration</div>
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
