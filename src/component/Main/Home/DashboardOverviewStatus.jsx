import React from 'react';
import { useGetMyGroupsQuery } from '../../../redux/features/groups/groupApi';
import { useGetAllDevicesQuery } from '../../../redux/features/devices/deviceApi';
import { MdLocationOn, MdOutlineWatch, MdGroups, MdPeople } from 'react-icons/md';
import { FiWifi, FiRefreshCw } from 'react-icons/fi';

function StatCard({ title, value, icon, bg, badge, loading }) {
  return (
    <div className={`${bg} rounded-2xl px-4 py-5 flex flex-col gap-2 text-white relative overflow-hidden`}>
      <span className="text-[11px] font-semibold uppercase tracking-wider opacity-80 leading-tight">{title}</span>
      <div className="flex items-end justify-between gap-2">
        <span className="text-3xl sm:text-4xl font-bold leading-none font-mono">
          {loading ? (
            <span className="inline-block w-10 h-8 bg-white/20 rounded animate-pulse" />
          ) : value}
        </span>
        {badge ? (
          <span className="text-[11px] bg-white/25 px-2 py-0.5 rounded-full font-semibold flex-shrink-0">{badge}</span>
        ) : (
          <span className="opacity-60 flex-shrink-0">{icon}</span>
        )}
      </div>
    </div>
  );
}

const DashboardStats = () => {
  const { data: groupsData, isLoading: loadingGroups, refetch: refetchGroups } = useGetMyGroupsQuery();
  const { data: devicesData, isLoading: loadingDevices, refetch: refetchDevices } = useGetAllDevicesQuery();

  // Server returns: { code, message, data: { groups: [...] } } and { data: { devices: [...] } }
  const groups  = groupsData?.data?.groups   ?? groupsData?.groups   ?? (Array.isArray(groupsData)  ? groupsData  : []);
  const devices = devicesData?.data?.devices ?? devicesData?.devices ?? (Array.isArray(devicesData) ? devicesData : []);

  const totalMembers    = groups.reduce((s, g) => s + (Array.isArray(g.members) ? g.members.length : 0), 0);
  const onlineDevices   = devices.filter((d) => d.isOnline).length;
  const totalDevices    = devices.length;

  const stats = [
    {
      title: 'Total Groups',
      value: groups.length,
      icon: <MdGroups size={28} />,
      bg: 'bg-blue-600',
      loading: loadingGroups,
    },
    {
      title: 'Total Members',
      value: totalMembers.toLocaleString(),
      icon: <MdPeople size={28} />,
      bg: 'bg-green-600',
      loading: loadingGroups,
    },
    {
      title: 'GPS Devices',
      value: totalDevices,
      icon: <MdOutlineWatch size={28} />,
      bg: 'bg-indigo-600',
      loading: loadingDevices,
    },
    {
      title: 'Online Watches',
      value: onlineDevices,
      icon: <FiWifi size={28} />,
      bg: onlineDevices > 0 ? 'bg-emerald-600' : 'bg-gray-500',
      badge: onlineDevices > 0 ? 'Live' : null,
      loading: loadingDevices,
    },
    {
      title: 'Active Groups',
      value: groups.filter((g) => g.isActive !== false).length,
      icon: <MdLocationOn size={28} />,
      bg: 'bg-rose-600',
      loading: loadingGroups,
    },
  ];

  const loading = loadingGroups || loadingDevices;

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Overview</h2>
        <button
          onClick={() => { refetchGroups(); refetchDevices(); }}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
        >
          <FiRefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {stats.map((s) => (
          <StatCard key={s.title} {...s} />
        ))}
      </div>
    </div>
  );
};

export default DashboardStats;
