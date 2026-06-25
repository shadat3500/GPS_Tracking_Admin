import React, { useState } from 'react';
import { useGetAllDevicesQuery, useSendDeviceCommandMutation, useDeleteDeviceMutation } from '../../redux/features/devices/deviceApi';
import { IoSearchOutline, IoRefreshOutline } from 'react-icons/io5';
import { MdOutlineWatch, MdOutlineSignalCellularAlt, MdDelete, MdBatteryChargingFull, MdOutlineBadge } from 'react-icons/md';
import { FiWifi, FiWifiOff, FiBell, FiMapPin, FiTrash2 } from 'react-icons/fi';

function timeAgo(dateStr) {
  if (!dateStr) return 'Never';
  try {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60)  return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  } catch { return '—'; }
}

function BatteryBar({ level }) {
  if (level == null) return <span className="text-gray-400 text-xs">—</span>;
  const color = level > 50 ? 'bg-green-500' : level > 20 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${level}%` }} />
      </div>
      <span className="text-xs text-gray-600 font-medium">{level}%</span>
    </div>
  );
}

function CommandFeedback({ message, type }) {
  if (!message) return null;
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${type === 'ok' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
      {message}
    </span>
  );
}

function DeviceRow({ device }) {
  const [sendCommand, { isLoading: sending }] = useSendDeviceCommandMutation();
  const [deleteDevice, { isLoading: deleting }] = useDeleteDeviceMutation();
  const [feedback, setFeedback] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const id = device.deviceId || device._id;
  const isOnline = device.isOnline === true;
  const assignedUser = device.assignedTo;
  const userName = assignedUser?.fullName || 'Unassigned';

  const send = async (command, label) => {
    try {
      const res = await sendCommand({ deviceId: id, command }).unwrap();
      setFeedback({ msg: res.sent ? `${label} sent` : 'Watch offline', type: res.sent ? 'ok' : 'err' });
    } catch {
      setFeedback({ msg: 'Failed', type: 'err' });
    }
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDelete = async () => {
    try {
      await deleteDevice(id).unwrap();
    } catch {
      alert('Failed to delete device');
    }
  };

  return (
    <tr className="hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors group">
      {/* Device ID */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isOnline ? 'bg-green-100' : 'bg-gray-100'}`}>
            <MdOutlineWatch size={16} className={isOnline ? 'text-green-600' : 'text-gray-400'} />
          </div>
          <div>
            <p className="text-xs font-mono font-semibold text-gray-800">{id}</p>
            <p className="text-[11px] text-gray-400">{device.type || 'watch'}</p>
          </div>
        </div>
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          {isOnline ? (
            <>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-semibold text-green-600">Online</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-gray-400" />
              <span className="text-xs font-medium text-gray-400">Offline</span>
            </>
          )}
        </div>
      </td>

      {/* Assigned to */}
      <td className="px-4 py-3">
        <p className="text-sm text-gray-800 font-medium">{userName}</p>
        {assignedUser?.email && (
          <p className="text-xs text-gray-400 truncate max-w-[140px]">{assignedUser.email}</p>
        )}
      </td>

      {/* Battery */}
      <td className="px-4 py-3">
        <BatteryBar level={device.batteryLevel} />
      </td>

      {/* Last seen */}
      <td className="px-4 py-3">
        <span className="text-xs text-gray-500">{timeAgo(device.lastSeenAt)}</span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2 flex-wrap">
          <CommandFeedback message={feedback?.msg} type={feedback?.type} />
          <button onClick={() => send('CR', 'GPS')} disabled={sending || !isOnline}
            title="Get current location"
            className="flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            <FiMapPin size={12} /> GPS
          </button>
          <button onClick={() => send('FIND', 'Ring')} disabled={sending || !isOnline}
            title="Ring the watch"
            className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            <FiBell size={12} /> Ring
          </button>
          {confirmDelete ? (
            <div className="flex gap-1">
              <button onClick={handleDelete} disabled={deleting}
                className="text-xs bg-red-500 text-white px-2 py-1 rounded-lg hover:bg-red-600">
                {deleting ? '...' : 'Delete'}
              </button>
              <button onClick={() => setConfirmDelete(false)}
                className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-lg">
                Cancel
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmDelete(true)}
              title="Delete device"
              className="text-gray-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100">
              <FiTrash2 size={13} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

const DevicesPage = () => {
  const { data, isLoading, isFetching, refetch } = useGetAllDevicesQuery();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Server: { data: { devices: [...] } }
  const devices = data?.data?.devices ?? data?.devices ?? (Array.isArray(data) ? data : []);
  const filtered = devices.filter((d) => {
    const matchSearch = (d.deviceId || '').toLowerCase().includes(search.toLowerCase()) ||
      (d.assignedTo?.fullName || '').toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all'     ? true :
      filter === 'online'  ? d.isOnline === true :
      filter === 'offline' ? !d.isOnline :
      d.assignedTo == null;
    return matchSearch && matchFilter;
  });

  const online  = devices.filter((d) => d.isOnline).length;
  const offline = devices.filter((d) => !d.isOnline).length;
  const unassigned = devices.filter((d) => !d.assignedTo).length;

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6 my-5">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Device Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage GPS watches and send remote commands</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Devices',  value: devices.length, color: 'text-blue-600',   bg: 'bg-blue-50',   icon: <MdOutlineWatch size={18} className="text-blue-400" /> },
          { label: 'Online',         value: online,         color: 'text-green-600',  bg: 'bg-green-50',  icon: <FiWifi size={18} className="text-green-400" /> },
          { label: 'Offline',        value: offline,        color: 'text-gray-500',   bg: 'bg-gray-100',  icon: <FiWifiOff size={18} className="text-gray-400" /> },
          { label: 'Unassigned',     value: unassigned,     color: 'text-amber-600',  bg: 'bg-amber-50',  icon: <MdOutlineBadge size={18} className="text-amber-400" /> },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 flex items-center gap-3`}>
            <div className="flex-shrink-0">{s.icon}</div>
            <div>
              <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              <p className={`text-2xl font-bold mt-0.5 ${s.color}`}>{isLoading ? '—' : s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative min-w-[220px] max-w-sm flex-1">
          <IoSearchOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by device ID or user..."
            className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
          {[
            { key: 'all',        label: 'All'        },
            { key: 'online',     label: 'Online'     },
            { key: 'offline',    label: 'Offline'    },
            { key: 'unassigned', label: 'Unassigned' },
          ].map((f) => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filter === f.key ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              {f.label}
            </button>
          ))}
        </div>
        <button onClick={refetch} disabled={isFetching}
          className="flex items-center gap-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors ml-auto">
          <IoRefreshOutline size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <MdOutlineWatch size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No devices found</p>
            <p className="text-sm mt-1">GPS watches will appear here once registered</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Device ID', 'Status', 'Assigned To', 'Battery', 'Last Seen', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <DeviceRow key={d.deviceId || d._id} device={d} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5"><FiMapPin size={12} className="text-blue-500" /> GPS = request immediate location fix</span>
        <span className="flex items-center gap-1.5"><FiBell size={12} className="text-amber-500" /> Ring = play alert sound on watch</span>
        <span className="text-gray-400">Commands only work when watch is Online</span>
      </div>
    </div>
  );
};

export default DevicesPage;
