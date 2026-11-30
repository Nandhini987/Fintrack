function Header() {
  const currentDate = new Date();

  const monthYear = currentDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <header className="dashboard-header">
      <div className="header-welcome">
        <h1>Good to see you!</h1>
        <p>Here's an overview of your finances.</p>
      </div>

      <div className="current-month">
        <span>📅</span>
        {monthYear}
      </div>
    </header>
  );
}

export default Header;
