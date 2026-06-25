import React, { useState } from 'react';
import { useGetMyGroupsQuery, useGetGroupMembersQuery, useRemoveMemberMutation } from '../../redux/features/groups/groupApi';
import { IoSearchOutline, IoRefreshOutline, IoPeopleOutline, IoLocationOutline } from 'react-icons/io5';
import { MdGroup, MdPersonRemove, MdLocationOn, MdQrCode } from 'react-icons/md';
import { FiChevronDown, FiChevronUp, FiUsers } from 'react-icons/fi';

const ROLE_STYLES = {
  leader:  { bg: 'bg-amber-100',   text: 'text-amber-700',   label: 'Leader'  },
  officer: { bg: 'bg-blue-100',    text: 'text-blue-700',    label: 'Officer' },
  family:  { bg: 'bg-purple-100',  text: 'text-purple-700',  label: 'Family'  },
  visitor: { bg: 'bg-teal-100',    text: 'text-teal-700',    label: 'Visitor' },
  admin:   { bg: 'bg-red-100',     text: 'text-red-700',     label: 'Admin'   },
};

function getRoleStyle(role) {
  return ROLE_STYLES[role?.toLowerCase()] || ROLE_STYLES.visitor;
}

function Avatar({ name = '', size = 9 }) {
  const initials = name.split(' ').map((w) => w[0]).join('').substring(0, 2).toUpperCase() || '?';
  const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-rose-500', 'bg-cyan-500'];
  const color = colors[name.charCodeAt(0) % colors.length] || 'bg-gray-400';
  return (
    <div className={`w-${size} h-${size} rounded-full ${color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
}

function GroupMembersPanel({ groupId, onClose }) {
  const { data, isLoading } = useGetGroupMembersQuery(groupId);
  const [removeMember, { isLoading: removing }] = useRemoveMemberMutation();
  const [search, setSearch] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(null);

  // Server: { data: { members: [...] } }
  const members = data?.data?.members ?? data?.members ?? (Array.isArray(data) ? data : []);
  const filtered = members.filter((m) => {
    const user = m.user || m;
    return (user.fullName || '').toLowerCase().includes(search.toLowerCase());
  });

  const handleRemove = async (memberId) => {
    try {
      await removeMember({ groupId, memberId }).unwrap();
      setConfirmRemove(null);
    } catch (e) {
      alert('Failed to remove member');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="flex items-center gap-2">
            <FiUsers className="text-gray-500" size={18} />
            <span className="font-bold text-gray-800">Group Members</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{members.length}</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl font-bold">×</button>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b">
          <div className="relative">
            <IoSearchOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>

        {/* Members list */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
          {isLoading ? (
            <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">No members found</div>
          ) : (
            filtered.map((m) => {
              const user = m.user || m;
              const memberId = m._id || user._id;
              const role = m.appRole || user.appRole || 'visitor';
              const rs = getRoleStyle(role);
              return (
                <div key={memberId} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group">
                  <Avatar name={user.fullName || ''} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{user.fullName || 'Unknown'}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email || user.phoneNumber || ''}</p>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${rs.bg} ${rs.text}`}>{rs.label}</span>
                  {confirmRemove === memberId ? (
                    <div className="flex gap-1">
                      <button onClick={() => handleRemove(memberId)} disabled={removing}
                        className="text-xs bg-red-500 text-white px-2 py-1 rounded-lg hover:bg-red-600">
                        {removing ? '...' : 'Yes'}
                      </button>
                      <button onClick={() => setConfirmRemove(null)}
                        className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-300">
                        No
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmRemove(memberId)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50">
                      <MdPersonRemove size={16} />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function GroupCard({ group }) {
  const [expanded, setExpanded] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const id = group._id || group.id;
  const memberCount = Array.isArray(group.members) ? group.members.length : (group.memberCount || 0);
  const isActive = group.isActive !== false;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
      {/* Card header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center flex-shrink-0 shadow-sm">
              <MdGroup className="text-white" size={24} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-gray-900 truncate">{group.name || 'Unnamed Group'}</h3>
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              {group.tourCode && (
                <div className="flex items-center gap-1 mt-1">
                  <MdQrCode size={12} className="text-gray-400" />
                  <span className="text-xs text-gray-500 font-mono">{group.tourCode}</span>
                </div>
              )}
              {group.meetingPoint?.label && (
                <div className="flex items-center gap-1 mt-0.5">
                  <MdLocationOn size={12} className="text-gray-400" />
                  <span className="text-xs text-gray-500 truncate">{group.meetingPoint.label}</span>
                </div>
              )}
            </div>
          </div>

          <button onClick={() => setExpanded(!expanded)}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors flex-shrink-0">
            {expanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
          </button>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <IoPeopleOutline size={15} className="text-gray-400" />
            <span className="font-semibold text-gray-800">{memberCount}</span>
            <span className="text-xs text-gray-400">members</span>
          </div>
          {group.meetingPoint && (
            <div className="flex items-center gap-1.5 text-sm text-gray-600">
              <IoLocationOutline size={15} className="text-gray-400" />
              <span className="text-xs text-gray-500">Meeting point set</span>
            </div>
          )}
        </div>
      </div>

      {/* Expanded actions */}
      {expanded && (
        <div className="px-5 pb-4 border-t border-gray-100 bg-gray-50">
          <div className="flex gap-2 pt-3">
            <button
              onClick={() => setShowMembers(true)}
              className="flex items-center gap-1.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl transition-colors">
              <FiUsers size={14} />
              Manage Members
            </button>
            <button className="flex items-center gap-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-xl transition-colors">
              <IoLocationOutline size={14} />
              View on Map
            </button>
          </div>
        </div>
      )}

      {showMembers && <GroupMembersPanel groupId={id} onClose={() => setShowMembers(false)} />}
    </div>
  );
}

const GroupsPage = () => {
  const { data, isLoading, isFetching, refetch } = useGetMyGroupsQuery();
  const [search, setSearch] = useState('');

  // Server: { data: { groups: [...] } }
  const groups = data?.data?.groups ?? data?.groups ?? (Array.isArray(data) ? data : []);
  const filtered = groups.filter((g) =>
    (g.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (g.tourCode || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalMembers = groups.reduce((s, g) => s + (Array.isArray(g.members) ? g.members.length : 0), 0);
  const activeGroups = groups.filter((g) => g.isActive !== false).length;

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6 my-5">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Groups Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage all Hajj tour groups and their members</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Groups',  value: groups.length,  color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { label: 'Active Groups', value: activeGroups,   color: 'text-green-600',  bg: 'bg-green-50'  },
          { label: 'Total Members', value: totalMembers,   color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Inactive',      value: groups.length - activeGroups, color: 'text-gray-500', bg: 'bg-gray-100' },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4`}>
            <p className="text-xs text-gray-500 font-medium">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{isLoading ? '—' : s.value}</p>
          </div>
        ))}
      </div>

      {/* Search + Refresh */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <IoSearchOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or tour code..."
            className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-100"
          />
        </div>
        <button onClick={refetch} disabled={isFetching}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50">
          <IoRefreshOutline size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
        <span className="ml-auto text-xs text-gray-400">
          {filtered.length} of {groups.length} groups
        </span>
      </div>

      {/* Groups grid */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <MdGroup size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">{search ? 'No groups match your search' : 'No groups found'}</p>
          <p className="text-sm mt-1">Groups you create in the mobile app will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((g) => (
            <GroupCard key={g._id || g.id} group={g} />
          ))}
        </div>
      )}
    </div>
  );
};

export default GroupsPage;
