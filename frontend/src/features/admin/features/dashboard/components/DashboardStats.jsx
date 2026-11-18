import {
  FiPackage,
  FiCalendar,
  FiMessageSquare,
  FiUsers,
} from "react-icons/fi";

import DashboardStatCard from "./DashboardStatCard";

export default function DashboardStats({ stats, loading }) {
  const cards = [
    {
      title: "Active Packages",
      value: stats?.packages ?? 0,
      icon: FiPackage,
    },
    {
      title: "Total Bookings",
      value: stats?.bookings ?? 0,
      icon: FiCalendar,
    },
    {
      title: "Contact Inquiries",
      value: stats?.contact_inquiries ?? 0,
      icon: FiMessageSquare,
    },
    {
      title: "Total Customers",
      value: stats?.customers ?? 0,
      icon: FiUsers,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <DashboardStatCard
          key={card.title}
          title={card.title}
          value={loading ? "..." : card.value}
          icon={card.icon}
          change="Live database count"
        />
      ))}
    </div>
  );
}