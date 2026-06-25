import React, { useState, useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MdLocationOn, MdPeople, MdWifi, MdWifiOff } from "react-icons/md";
import { IoFilterOutline } from "react-icons/io5";

const MEMBERS = [
  { initials: "AK", name: "Ahmad Kaur",      time: "5m ago",  status: "online",  color: "#2563eb", group: "A", lat: 21.460, lng: 39.780 },
  { initials: "FH", name: "Fatima Hassan",   time: "12m ago", status: "online",  color: "#9333ea", group: "B", lat: 21.440, lng: 39.870 },
  { initials: "MA", name: "Mohammed Ali",    time: "1h ago",  status: "offline", color: "#16a34a", group: "C", lat: 21.410, lng: 39.850 },
  { initials: "AR", name: "Aisha Rahman",    time: "30m ago", status: "online",  color: "#2563eb", group: "D", lat: 21.370, lng: 39.860 },
  { initials: "OA", name: "Omar Abdullah",   time: "2h ago",  status: "na",      color: "#0891b2", group: "A", lat: 21.420, lng: 39.800 },
  { initials: "ZM", name: "Zainab Malik",    time: "8m ago",  status: "online",  color: "#16a34a", group: "B", lat: 21.390, lng: 39.760 },
  { initials: "IS", name: "Ibrahim Siddiq",  time: "20m ago", status: "online",  color: "#f59e0b", group: "C", lat: 21.450, lng: 39.840 },
  { initials: "KY", name: "Khadija Yusuf",   time: "45m ago", status: "online",  color: "#dc2626", group: "D", lat: 21.380, lng: 39.900 },
  { initials: "YN", name: "Yusuf Nasser",    time: "3h ago",  status: "na",      color: "#7c3aed", group: "A", lat: 21.430, lng: 39.920 },
  { initials: "HL", name: "Hassan Lamin",    time: "15m ago", status: "online",  color: "#16a34a", group: "B", lat: 21.400, lng: 39.830 },
  { initials: "RA", name: "Rania Aziz",      time: "6h ago",  status: "offline", color: "#f97316", group: "C", lat: 21.360, lng: 39.790 },
  { initials: "NJ", name: "Nour Jabir",      time: "2m ago",  status: "online",  color: "#0f766e", group: "D", lat: 21.470, lng: 39.860 },
];

const GROUPS = [
  { key: "A", label: "Group A", color: "#f59e0b" },
  { key: "B", label: "Group B", color: "#f97316" },
  { key: "C", label: "Group C", color: "#16a34a" },
  { key: "D", label: "Group D", color: "#a855f7" },
];

const AGENCIES = ["Istanbul Travel", "Madinah Travel", "Cairo Travel", "Jakarta Travel"];
const STATUS_COLOR = { online: "#16a34a", offline: "#dc2626", na: "#9ca3af" };

function avatarIcon(member) {
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:44px;height:44px">
      <div style="width:40px;height:40px;border-radius:50%;background:${member.color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff">${member.initials}</div>
      <span style="width:11px;height:11px;border-radius:50%;background:${STATUS_COLOR[member.status]};border:2px solid #fff;position:absolute;bottom:1px;right:1px"></span>
    </div>`,
    iconSize: [44, 44], iconAnchor: [22, 22],
  });
}

function sosIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="width:44px;height:44px;border-radius:50%;background:rgba(220,38,38,.15);display:flex;align-items:center;justify-content:center;animation:sosPulse 1.5s infinite">
      <div style="width:28px;height:28px;border-radius:50%;background:#dc2626;color:#fff;font-size:8px;font-weight:900;display:flex;align-items:center;justify-content:center">SOS</div>
    </div>
    <style>@keyframes sosPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.4);opacity:.5}}</style>`,
    iconSize: [44, 44], iconAnchor: [22, 22],
  });
}

function MapView({ activeGroups }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    if (mapInstance.current) return;
    mapInstance.current = L.map(mapRef.current, { zoomControl: false }).setView([21.4225, 39.8262], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(mapInstance.current);
    L.control.zoom({ position: "bottomleft" }).addTo(mapInstance.current);
    MEMBERS.forEach((m) => {
      L.marker([m.lat, m.lng], { icon: avatarIcon(m) })
        .addTo(mapInstance.current)
        .bindPopup(`<b>${m.name}</b><br>Group ${m.group} · ${m.status}`);
    });
    L.marker([21.415, 39.826], { icon: sosIcon() }).addTo(mapInstance.current).bindPopup("<b>SOS Alert</b><br>Masjid Al-Haram area");
    return () => { mapInstance.current?.remove(); mapInstance.current = null; };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      {/* Legend */}
      <div className="absolute bottom-0 left-0 right-0 z-[500] bg-white/90 backdrop-blur-sm border-t border-gray-200 px-3 py-2 flex flex-wrap gap-x-4 gap-y-1">
        {GROUPS.map((g) => (
          <span key={g.key} className="flex items-center gap-1.5 text-[11px] text-gray-600">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: g.color }} />{g.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5 text-[11px] text-red-600">
          <span className="w-2 h-2 rounded-full bg-red-600 flex-shrink-0" />SOS
        </span>
      </div>
    </div>
  );
}

const AllUserMap = () => {
  const [agency, setAgency]           = useState("Istanbul Travel");
  const [activeGroups, setActiveGroups] = useState(["A","B","C","D"]);
  const [panelTab, setPanelTab]       = useState("filter"); // "filter" | "members"
  const [showPanel, setShowPanel]     = useState(false); // mobile panel toggle

  const toggleGroup = (g) =>
    setActiveGroups((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]);

  const stats = {
    total:   MEMBERS.length,
    online:  MEMBERS.filter((m) => m.status === "online").length,
    offline: MEMBERS.filter((m) => m.status === "offline").length,
    na:      MEMBERS.filter((m) => m.status === "na").length,
  };

  const PanelContent = () => (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-100 flex-shrink-0">
        {[
          { key: "filter",  label: "Filters" },
          { key: "members", label: `Members (${stats.total})` },
        ].map((t) => (
          <button key={t.key} onClick={() => setPanelTab(t.key)}
            className={`flex-1 py-3 text-xs font-semibold transition-colors ${
              panelTab === t.key
                ? "text-red-500 border-b-2 border-red-500 bg-red-50/50"
                : "text-gray-500 hover:text-gray-700"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {panelTab === "filter" ? (
          <>
            {/* Agency */}
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Agency</p>
              <select value={agency} onChange={(e) => setAgency(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-red-100">
                {AGENCIES.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>

            {/* Group filter */}
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Groups</p>
              <div className="space-y-2">
                {GROUPS.map((g) => (
                  <label key={g.key} className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer border transition-colors ${
                    activeGroups.includes(g.key) ? "bg-gray-50 border-gray-200" : "bg-white border-transparent opacity-50"
                  }`}>
                    <input type="checkbox" checked={activeGroups.includes(g.key)} onChange={() => toggleGroup(g.key)}
                      className="rounded accent-red-500 w-4 h-4" />
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: g.color }} />
                    <span className="text-sm text-gray-700 font-medium">{g.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Status</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Members",  val: stats.total,   bg: "bg-blue-50",  txt: "text-blue-600" },
                  { label: "Online",   val: stats.online,  bg: "bg-green-50", txt: "text-green-600" },
                  { label: "Offline",  val: stats.offline, bg: "bg-red-50",   txt: "text-red-500" },
                  { label: "N/A",      val: stats.na,      bg: "bg-gray-100", txt: "text-gray-500" },
                ].map((s) => (
                  <div key={s.label} className={`${s.bg} rounded-xl p-3`}>
                    <p className="text-[11px] text-gray-500 font-medium">{s.label}</p>
                    <p className={`text-2xl font-bold mt-0.5 ${s.txt}`}>{s.val}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            {MEMBERS.map((m) => (
              <div key={m.name} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="relative flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm"
                  style={{ background: m.color }}>
                  {m.initials}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white"
                    style={{ background: STATUS_COLOR[m.status] }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{m.name}</p>
                  <p className="text-[11px] text-gray-400">{m.time}</p>
                </div>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                  m.status === "online" ? "bg-green-100 text-green-700" :
                  m.status === "offline" ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500"
                }`}>
                  {m.status === "na" ? "N/A" : m.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="my-5">
      {/* ── Desktop / Tablet: side-by-side ──────────────────── */}
      <div className="hidden md:flex bg-white rounded-2xl border border-gray-200 overflow-hidden" style={{ height: "calc(100vh - 120px)" }}>
        {/* Map */}
        <div className="flex-1 relative">
          <MapView activeGroups={activeGroups} />
        </div>
        {/* Panel */}
        <div className="w-64 lg:w-72 border-l border-gray-100 flex-shrink-0 bg-white overflow-hidden">
          <PanelContent />
        </div>
      </div>

      {/* ── Mobile: stacked ─────────────────────────────────── */}
      <div className="md:hidden flex flex-col gap-0 bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Map */}
        <div className="relative" style={{ height: "55vw", minHeight: "260px", maxHeight: "360px" }}>
          <MapView activeGroups={activeGroups} />

          {/* Floating filter button */}
          <button
            onClick={() => setShowPanel(!showPanel)}
            className="absolute top-3 right-3 z-[500] flex items-center gap-2 bg-white text-gray-800 text-xs font-semibold px-3 py-2 rounded-xl shadow-md border border-gray-200">
            <IoFilterOutline size={14} />
            {showPanel ? "Hide" : "Filters"}
            <span className="bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{stats.online}</span>
          </button>
        </div>

        {/* Quick stats bar */}
        <div className="flex border-t border-gray-100 divide-x divide-gray-100">
          {[
            { label: "Total",   val: stats.total,   color: "text-gray-800" },
            { label: "Online",  val: stats.online,  color: "text-green-600" },
            { label: "Offline", val: stats.offline, color: "text-red-500" },
            { label: "N/A",     val: stats.na,      color: "text-gray-400" },
          ].map((s) => (
            <div key={s.label} className="flex-1 py-3 text-center">
              <p className={`text-lg font-bold ${s.color}`}>{s.val}</p>
              <p className="text-[10px] text-gray-400 font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Expandable panel */}
        {showPanel && (
          <div className="border-t border-gray-100" style={{ height: "360px" }}>
            <PanelContent />
          </div>
        )}

        {/* Member list always visible on mobile (compact) */}
        {!showPanel && (
          <div className="border-t border-gray-100 p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-gray-700">Members ({stats.total})</p>
              <button onClick={() => { setShowPanel(true); setPanelTab("members"); }}
                className="text-xs text-red-500 font-semibold">See all</button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {MEMBERS.map((m) => (
                <div key={m.name} className="flex-shrink-0 flex flex-col items-center gap-1 w-14">
                  <div className="relative w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm"
                    style={{ background: m.color }}>
                    {m.initials}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white"
                      style={{ background: STATUS_COLOR[m.status] }} />
                  </div>
                  <p className="text-[10px] text-gray-600 text-center leading-tight truncate w-full">{m.name.split(" ")[0]}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllUserMap;
