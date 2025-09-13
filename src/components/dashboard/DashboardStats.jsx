import React from "react";
import { Car, Users, DollarSign, TrendingUp } from "lucide-react";

export default function DashboardStats({ opportunities, isDarkMode = true }) {
  const totalOpportunities = opportunities.length;
  const activeRentals = opportunities.filter(opp => opp.current_stage === 'active').length;
  const totalRevenue = opportunities.reduce((sum, opp) => sum + (opp.total_amount || 0), 0);
  const completedRentals = opportunities.filter(opp => opp.current_stage === 'review').length;

  const themeClasses = isDarkMode ? {
    cardBg: 'bg-gray-800/50',
    border: 'border-gray-700/50',
    labelText: 'text-gray-400',
    valueText: 'text-white',
    iconBg: 'bg-gray-900/50'
  } : {
    cardBg: 'bg-white',
    border: 'border-slate-300',
    labelText: 'text-slate-800',
    valueText: 'text-slate-900',
    iconBg: 'bg-slate-100'
  };

  const stats = [
    { label: "Total Opportunities", value: totalOpportunities, icon: Users, color: isDarkMode ? "text-blue-400" : "text-blue-600" },
    { label: "Active Rentals", value: activeRentals, icon: Car, color: isDarkMode ? "text-green-400" : "text-green-600" },
    { label: "Total Revenue", value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: isDarkMode ? "text-yellow-400" : "text-amber-600" },
    { label: "Completed Rentals", value: completedRentals, icon: TrendingUp, color: isDarkMode ? "text-purple-400" : "text-purple-600" }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <div key={index} className={`${themeClasses.cardBg} backdrop-blur-sm rounded-xl p-6 border ${themeClasses.border}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${themeClasses.labelText} mb-1`}>{stat.label}</p>
              <p className={`text-3xl font-bold ${themeClasses.valueText}`}>{stat.value}</p>
            </div>
            <div className={`p-3 ${themeClasses.iconBg} rounded-lg ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}