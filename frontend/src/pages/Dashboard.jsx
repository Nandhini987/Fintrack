import Header from "../components/Header";
import SummaryCards from "../components/SummaryCards";
import RecentTransactions from "../components/RecentTransactions";
import MonthlyOverview from "../components/MonthlyOverview";

function Dashboard() {
  return (
    <>
      <Header />
      <SummaryCards />
      <RecentTransactions />
      <MonthlyOverview />
    </>
  );
}

export default Dashboard;
