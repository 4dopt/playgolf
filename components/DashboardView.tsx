import React from 'react';
import { Club, Member, NotificationLog } from '../types';
import { Users, TrendingUp, Bell, CreditCard } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardViewProps {
  club: Club;
  members: Member[];
  logs: NotificationLog[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ club, members, logs }) => {
  const stats = [
    { label: 'Total Members', value: members.length, icon: Users, change: '+12%', color: 'bg-blue-500' },
    { label: 'Active Passes', value: Math.floor(members.length * 0.8), icon: CreditCard, change: '+5%', color: 'bg-emerald-500' },
    { label: 'Msgs Sent (30d)', value: logs.length, icon: Bell, change: '+24%', color: 'bg-violet-500' },
    { label: 'Revenue (Est)', value: '$12.5k', icon: TrendingUp, change: '+8%', color: 'bg-amber-500' },
  ];

  // Mock data for chart
  const data = [
    { name: 'Mon', visits: 40 },
    { name: 'Tue', visits: 30 },
    { name: 'Wed', visits: 45 },
    { name: 'Thu', visits: 50 },
    { name: 'Fri', visits: 90 },
    { name: 'Sat', visits: 120 },
    { name: 'Sun', visits: 100 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Overview for <span className="font-semibold text-emerald-600">{club.business_name}</span></p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
            Export Report
          </button>
          <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
            New Campaign
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
              <span className="inline-flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full mt-2">
                {stat.change} from last month
              </span>
            </div>
            <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10`}>
              <stat.icon size={24} className={stat.color.replace('bg-', 'text-')} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Weekly Course Visits</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9CA3AF'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  cursor={{fill: '#F3F4F6'}}
                />
                <Bar dataKey="visits" fill="#10B981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Bell size={14} />
                </div>
                <div>
                  <p className="text-sm text-gray-900 font-medium line-clamp-1">{log.message_body}</p>
                  <p className="text-xs text-gray-500">{new Date(log.sent_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
               <p className="text-sm text-gray-400">No recent activity found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
