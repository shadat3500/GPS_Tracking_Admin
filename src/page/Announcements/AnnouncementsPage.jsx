import React, { useState } from 'react';
import { useGetMyGroupsQuery } from '../../redux/features/groups/groupApi';
import { useGetGroupAnnouncementsQuery, useCreateAnnouncementMutation, useDeleteAnnouncementMutation } from '../../redux/features/announcements/announcementApi';
import { IoSearchOutline, IoAddOutline, IoClose } from 'react-icons/io5';
import { MdCampaign, MdDelete, MdInfoOutline, MdWarning, MdLocationOn } from 'react-icons/md';
import { FiAlertCircle, FiTrash2, FiChevronRight } from 'react-icons/fi';
import { imageBaseUrl } from '../../config/imageBaseUrl';

const TYPE_STYLES = {
  info:     { bg: 'bg-blue-100',   text: 'text-blue-700',   icon: <MdInfoOutline size={14} /> },
  urgent:   { bg: 'bg-red-100',    text: 'text-red-700',    icon: <FiAlertCircle size={14} /> },
  warning:  { bg: 'bg-amber-100',  text: 'text-amber-700',  icon: <MdWarning size={14} /> },
  location: { bg: 'bg-green-100',  text: 'text-green-700',  icon: <MdLocationOn size={14} /> },
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  try {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    const d = new Date(dateStr);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  } catch { return ''; }
}

function CreateModal({ groups, onClose, onCreated }) {
  const [createAnnouncement, { isLoading }] = useCreateAnnouncementMutation();
  const [form, setForm] = useState({ title: '', body: '', type: 'info', groupIds: [] });
  const [error, setError] = useState('');

  const toggle = (id) => setForm((f) => ({
    ...f,
    groupIds: f.groupIds.includes(id) ? f.groupIds.filter((x) => x !== id) : [...f.groupIds, id],
  }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) { setError('Title and message are required'); return; }
    if (form.groupIds.length === 0) { setError('Select at least one group'); return; }
    try {
      await createAnnouncement(form).unwrap();
      onCreated();
      onClose();
    } catch {
      setError('Failed to create announcement. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="flex items-center gap-2">
            <MdCampaign size={20} className="text-red-500" />
            <span className="font-bold text-gray-800">New Announcement</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl font-bold">×</button>
        </div>

        <form onSubmit={submit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg border border-red-100">{error}</div>
          )}

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Title</label>
            <input
              value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Announcement title..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-100"
            />
          </div>

          {/* Message */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Message</label>
            <textarea
              value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Write your announcement message..."
              rows={4}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-100 resize-none"
            />
          </div>

          {/* Type */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-2 block">Type</label>
            <div className="flex gap-2 flex-wrap">
              {Object.entries(TYPE_STYLES).map(([key, val]) => (
                <button key={key} type="button" onClick={() => setForm((f) => ({ ...f, type: key }))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    form.type === key
                      ? `${val.bg} ${val.text} border-current`
                      : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                  }`}>
                  {val.icon}
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Groups */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-2 block">Send to Groups</label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {groups.map((g) => {
                const id = g._id || g.id;
                const checked = form.groupIds.includes(id);
                return (
                  <label key={id} className={`flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer border transition-colors ${
                    checked ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-transparent hover:bg-gray-100'
                  }`}>
                    <input type="checkbox" checked={checked} onChange={() => toggle(id)} className="rounded accent-red-500" />
                    <span className="text-sm text-gray-700 font-medium">{g.name}</span>
                    {g.tourCode && <span className="text-xs text-gray-400 font-mono ml-auto">{g.tourCode}</span>}
                  </label>
                );
              })}
            </div>
          </div>
        </form>

        <div className="px-5 py-4 border-t flex gap-2">
          <button onClick={onClose} className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={submit} disabled={isLoading}
            className="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-60">
            {isLoading ? 'Sending...' : 'Send Announcement'}
          </button>
        </div>
      </div>
    </div>
  );
}

function AnnouncementCard({ item, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteAnnouncement, { isLoading }] = useDeleteAnnouncementMutation();
  const type = TYPE_STYLES[item.type] || TYPE_STYLES.info;
  const by = item.createdBy?.fullName || 'Admin';
  const imgUrl = item.image ? `${imageBaseUrl}${item.image}` : null;

  const handleDelete = async () => {
    try {
      await deleteAnnouncement(item._id || item.id).unwrap();
    } catch {
      alert('Failed to delete');
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
      {imgUrl && (
        <img src={imgUrl} alt="announcement" className="w-full h-36 object-cover" onError={(e) => (e.target.style.display = 'none')} />
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${type.bg} ${type.text}`}>
            {type.icon}
            {(item.type || 'info').toUpperCase()}
          </span>
          <div className="flex items-center gap-1">
            {confirmDelete ? (
              <>
                <button onClick={handleDelete} disabled={isLoading}
                  className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-lg">{isLoading ? '...' : 'Delete'}</button>
                <button onClick={() => setConfirmDelete(false)}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-lg">Cancel</button>
              </>
            ) : (
              <button onClick={() => setConfirmDelete(true)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-500 p-1 rounded-lg hover:bg-red-50">
                <FiTrash2 size={13} />
              </button>
            )}
          </div>
        </div>

        {item.title && <h3 className="text-sm font-bold text-gray-900 mb-1">{item.title}</h3>}
        <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{item.body || item.message}</p>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">By {by}</span>
          <span className="text-xs text-gray-400">{timeAgo(item.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}

function GroupAnnouncementPanel({ groupId }) {
  const { data, isLoading, refetch } = useGetGroupAnnouncementsQuery(groupId, { skip: !groupId });
  // Server: { data: { announcements: [...] } }
  const announcements = data?.data?.announcements ?? data?.announcements ?? (Array.isArray(data) ? data : []);

  if (!groupId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <MdCampaign size={48} className="opacity-20 mb-3" />
        <p className="font-medium">Select a group to view announcements</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return announcements.length === 0 ? (
    <div className="text-center py-16 text-gray-400">
      <MdCampaign size={48} className="mx-auto mb-3 opacity-20" />
      <p className="font-medium">No announcements yet</p>
      <p className="text-sm mt-1">Create one using the button above</p>
    </div>
  ) : (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {announcements.map((a) => (
        <AnnouncementCard key={a._id || a.id} item={a} />
      ))}
    </div>
  );
}

const AnnouncementsPage = () => {
  const { data: groupsData, isLoading: loadingGroups } = useGetMyGroupsQuery();
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');

  // Server: { data: { groups: [...] } }
  const groups = groupsData?.data?.groups ?? groupsData?.groups ?? (Array.isArray(groupsData) ? groupsData : []);
  const filtered = groups.filter((g) => (g.name || '').toLowerCase().includes(search.toLowerCase()));
  const selectedGroup = groups.find((g) => (g._id || g.id) === selectedGroupId);

  return (
    <div className="min-h-screen bg-gray-50 p-6 my-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          <p className="text-sm text-gray-500 mt-0.5">Send announcements to your Hajj tour groups</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-red-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors shadow-sm">
          <IoAddOutline size={18} />
          New Announcement
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-5">
        {/* Left: Group list */}
        <div className="w-full md:w-60 flex-shrink-0">
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="relative">
                <IoSearchOutline className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search groups..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>
            <ul className="py-1">
              {loadingGroups ? (
                <li className="px-4 py-8 text-center text-gray-400 text-sm">Loading...</li>
              ) : filtered.length === 0 ? (
                <li className="px-4 py-8 text-center text-gray-400 text-sm">No groups found</li>
              ) : (
                filtered.map((g) => {
                  const id = g._id || g.id;
                  const isSelected = selectedGroupId === id;
                  return (
                    <li key={id}>
                      <button onClick={() => setSelectedGroupId(id)}
                        className={`w-full text-left px-4 py-3 flex items-center justify-between transition-colors ${
                          isSelected ? 'bg-red-50 border-r-2 border-red-500' : 'hover:bg-gray-50'
                        }`}>
                        <div>
                          <p className={`text-sm font-semibold ${isSelected ? 'text-red-600' : 'text-gray-800'}`}>{g.name}</p>
                          {g.tourCode && <p className="text-xs text-gray-400 font-mono">{g.tourCode}</p>}
                        </div>
                        <FiChevronRight size={14} className={isSelected ? 'text-red-400' : 'text-gray-300'} />
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </div>

        {/* Right: Announcements */}
        <div className="flex-1 min-w-0">
          {selectedGroup && (
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-800">{selectedGroup.name}</h2>
                {selectedGroup.tourCode && (
                  <span className="text-xs text-gray-400 font-mono">{selectedGroup.tourCode}</span>
                )}
              </div>
            </div>
          )}
          <GroupAnnouncementPanel groupId={selectedGroupId} />
        </div>
      </div>

      {showCreate && (
        <CreateModal
          groups={groups}
          onClose={() => setShowCreate(false)}
          onCreated={() => {}}
        />
      )}
    </div>
  );
};

export default AnnouncementsPage;
