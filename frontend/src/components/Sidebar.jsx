import { useState } from "react";
import { NavLink } from "react-router-dom";

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        {!collapsed && <h2>FinTrack</h2>}

        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "☰" : "«"}
        </button>
      </div>

      <nav>
        <NavLink to="/" end title="Dashboard">
          <span className="nav-icon">⌂</span>
          {!collapsed && <span>Dashboard</span>}
        </NavLink>

        <NavLink to="/transactions" title="Transactions">
          <span className="nav-icon">↔</span>
          {!collapsed && <span>Transactions</span>}
        </NavLink>

        <NavLink to="/add-transaction" title="Add Transaction">
          <span className="nav-icon">＋</span>
          {!collapsed && <span>Add Transaction</span>}
        </NavLink>

        <NavLink to="/budgets" title="Budgets">
          <span className="nav-icon">▤</span>
          {!collapsed && <span>Budgets</span>}
        </NavLink>

        <NavLink to="/analytics" title="Analytics">
          <span className="nav-icon">▥</span>
          {!collapsed && <span>Analytics</span>}
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
