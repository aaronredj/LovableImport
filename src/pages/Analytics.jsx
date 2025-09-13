import React, { useState, useEffect } from "react";
import { Opportunity } from "@/api/entities";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Tooltip } from "recharts";
import { TrendingUp, DollarSign, Calendar, Users } from "lucide-react";

export default function Analytics() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => { 
    loadData();
    
    const handleThemeChange = () => {
      setIsDarkMode(localStorage.getItem('theme') !== 'light');
    };

    handleThemeChange();
    window.addEventListener('themeChanged', handleThemeChange);
    
    return () => {
      window.removeEventListener('themeChanged', handleThemeChange);
    };
  }, []);

  const loadData = async () => {
    try {
      const data = await Opportunity.list("-created_date");
      setOpportunities(data);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const stageDistribution = opportunities.reduce((acc, opp) => {
    const stageName = opp.current_stage.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    acc[stageName] = (acc[stageName] || 0) + 1;
    return acc;
  }, {});
  const stageData = Object.entries(stageDistribution).map(([stage, count]) => ({ stage, count }));

  const monthlyRevenue = opportunities.reduce((acc, opp) => {
    if (opp.rental_start_date) {
      const month = new Date(opp.rental_start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      acc[month] = (acc[month] || 0) + (opp.total_amount || 0);
    }
    return acc;
  }, {});
  const revenueData = Object.entries(monthlyRevenue).sort((a,b) => new Date(a[0]) - new Date(b[0])).map(([month, revenue]) => ({ month, revenue }));

  const themeClasses = isDarkMode ? {
    cardBg: 'bg-gray-800/50',
    border: 'border-gray-700/50',
    titleText: 'text-white',
    subtitleText: 'text-gray-400',
    valueText: 'text-white'
  } : {
    cardBg: 'bg-white',
    border: 'border-slate-300',
    titleText: 'text-slate-900',
    subtitleText: 'text-slate-600',
    valueText: 'text-slate-900'
  };

  if (loading) {
    return <div className={`text-center py-20 ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>Loading analytics...</div>;
  }
  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-white'} p-2 border ${isDarkMode ? 'border-gray-600' : 'border-slate-300'} rounded-md shadow-lg`}>
          <p className={`label ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{`${label}`}</p>
          <p className={`intro ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>{`Value : ${payload[0].value.toLocaleString()}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
        <h1 className={`text-2xl font-bold ${themeClasses.titleText} mb-2`}>Analytics Dashboard</h1>
        <p className={themeClasses.subtitleText}>Performance insights and rental metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
             <p className={`text-sm ${themeClasses.subtitleText}`}>Total Revenue</p>
             <p className={`text-3xl font-bold ${themeClasses.valueText} mt-1`}>${opportunities.reduce((sum, opp) => sum + (opp.total_amount || 0), 0).toLocaleString()}</p>
         </div>
         <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
             <p className={`text-sm ${themeClasses.subtitleText}`}>Active Rentals</p>
             <p className={`text-3xl font-bold ${themeClasses.valueText} mt-1`}>{opportunities.filter(opp => opp.current_stage === 'active').length}</p>
         </div>
         <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
             <p className={`text-sm ${themeClasses.subtitleText}`}>Completed Rentals</p>
             <p className={`text-3xl font-bold ${themeClasses.valueText} mt-1`}>{opportunities.filter(opp => opp.current_stage === 'review').length}</p>
         </div>
         <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
             <p className={`text-sm ${themeClasses.subtitleText}`}>Avg Rental Value</p>
             <p className={`text-3xl font-bold ${themeClasses.valueText} mt-1`}>${Math.round(opportunities.reduce((sum, opp) => sum + (opp.total_amount || 0), 0) / (opportunities.length || 1)).toLocaleString()}</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
          <h3 className={`text-lg font-semibold ${themeClasses.titleText} mb-4`}>Stage Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e2e8f0'} />
                <XAxis dataKey="stage" tick={{ fill: isDarkMode ? '#9CA3AF' : '#64748b', fontSize: 12 }} />
                <YAxis tick={{ fill: isDarkMode ? '#9CA3AF' : '#64748b', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: isDarkMode ? 'rgba(107, 114, 128, 0.1)' : 'rgba(148, 163, 184, 0.1)'}} />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
          <h3 className={`text-lg font-semibold ${themeClasses.titleText} mb-4`}>Monthly Revenue</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e2e8f0'} />
                <XAxis dataKey="month" tick={{ fill: isDarkMode ? '#9CA3AF' : '#64748b', fontSize: 12 }} />
                <YAxis tickFormatter={(value) => `$${value/1000}k`} tick={{ fill: isDarkMode ? '#9CA3AF' : '#64748b', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} cursor={{stroke: isDarkMode ? '#4B5563' : '#94a3b8', strokeWidth: 1}}/>
                <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}