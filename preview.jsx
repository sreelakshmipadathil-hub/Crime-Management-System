import React, { useState, useEffect } from "react";
import {
  Shield,
  AlertTriangle,
  FileText,
  BarChart3,
  MapPin,
  Clock,
  CheckCircle,
  LogOut,
  User
} from "lucide-react";

const GuardianSystem = () => {
  const [page, setPage] = useState("login");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    category: "Theft",
    location: "",
    description: "",
    priority: "Medium"
  });

  // ================= BACKEND SIMULATION =================
  useEffect(() => {
    const savedUser = localStorage.getItem("guardian_user");
    const savedReports = localStorage.getItem("guardian_reports");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setPage("app");
    }

    if (savedReports) setReports(JSON.parse(savedReports));
  }, []);

  useEffect(() => {
    localStorage.setItem("guardian_reports", JSON.stringify(reports));
  }, [reports]);

  // ================= AUTH =================
  const handleAuth = (e, type) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const name = data.get("name");
    const email = data.get("email");

    const newUser = { name, email, role: "Officer", joined: new Date().toLocaleDateString() };
    localStorage.setItem("guardian_user", JSON.stringify(newUser));
    setUser(newUser);
    setPage("app");
  };

  const logout = () => {
    localStorage.removeItem("guardian_user");
    setUser(null);
    setPage("login");
  };

  // ================= REPORT =================
  const handleSubmit = (e) => {
    e.preventDefault();
    const newReport = {
      ...formData,
      id: Date.now(),
      status: "Pending",
      timestamp: new Date().toLocaleString(),
      officer: user?.name
    };

    setReports([newReport, ...reports]);
    setFormData({
      title: "",
      category: "Theft",
      location: "",
      description: "",
      priority: "Medium"
    });

    setActiveTab("reports");
  };

  const updateStatus = (id, status) => {
    setReports(reports.map(r => r.id === id ? { ...r, status } : r));
  };

  const deleteReport = (id) => {
    setReports(reports.filter(r => r.id !== id));
  };

  const filteredReports = reports.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.location.toLowerCase().includes(search.toLowerCase())
  );

  const total = reports.length;
  const pending = reports.filter(r => r.status === "Pending").length;
  const investigating = reports.filter(r => r.status === "Investigating").length;
  const resolved = reports.filter(r => r.status === "Resolved").length;

  // ================= AUTH PAGE =================
  if (page === "login" || page === "register") {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-700">
        <form
          onSubmit={(e) => handleAuth(e, page)}
          className="bg-white p-8 rounded-2xl shadow-2xl w-96 space-y-4"
        >
          <h2 className="text-2xl font-bold text-center">
            {page === "login" ? "GUARDIAN Login" : "Create Account"}
          </h2>

          {page === "register" && (
            <input name="name" required placeholder="Full Name"
              className="w-full p-2 border rounded" />
          )}

          <input name="email" required type="email"
            placeholder="Email"
            className="w-full p-2 border rounded" />

          <input name="password" required type="password"
            placeholder="Password"
            className="w-full p-2 border rounded" />

          <button className="w-full bg-slate-900 text-white py-2 rounded-lg">
            {page === "login" ? "Login" : "Register"}
          </button>

          <p className="text-sm text-center">
            {page === "login" ? "No account?" : "Already registered?"}
            <span
              onClick={() => setPage(page === "login" ? "register" : "login")}
              className="text-blue-600 cursor-pointer ml-1"
            >
              {page === "login" ? "Register" : "Login"}
            </span>
          </p>
        </form>
      </div>
    );
  }

  // ================= MAIN APP =================
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">

      {/* NAVBAR */}
      <nav className="bg-slate-900 text-white p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Shield className="text-blue-400" />
          <h1 className="font-bold text-lg">GUARDIAN v2.0</h1>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <User size={16}/>
          {user?.name}
          <LogOut onClick={logout} className="cursor-pointer hover:text-red-400"/>
        </div>
      </nav>

      <main className="p-6 max-w-7xl mx-auto w-full flex-grow space-y-8">

        {/* TABS */}
        <div className="flex gap-6 font-medium">
          {["dashboard", "report", "reports"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? "text-blue-600" : ""}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <>
            <div className="grid md:grid-cols-4 gap-4">
              <StatCard title="Total Cases" value={total} icon={<FileText/>} color="blue"/>
              <StatCard title="Pending" value={pending} icon={<Clock/>} color="orange"/>
              <StatCard title="Investigating" value={investigating} icon={<BarChart3/>} color="purple"/>
              <StatCard title="Resolved" value={resolved} icon={<CheckCircle/>} color="green"/>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-bold mb-4">Recent Activity</h3>
              {reports.slice(0,5).map(r => (
                <div key={r.id} className="border-b py-2 text-sm">
                  {r.title} – {r.status} – {r.timestamp}
                </div>
              ))}
            </div>
          </>
        )}

        {/* REPORT FORM */}
        {activeTab === "report" && (
          <div className="bg-white p-8 rounded-xl shadow max-w-2xl">
            <h2 className="text-xl font-bold mb-4 flex gap-2">
              <AlertTriangle className="text-orange-500"/> New Incident
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input required value={formData.title}
                onChange={e=>setFormData({...formData,title:e.target.value})}
                placeholder="Incident Title"
                className="w-full p-2 border rounded"/>

              <select value={formData.category}
                onChange={e=>setFormData({...formData,category:e.target.value})}
                className="w-full p-2 border rounded">
                <option>Theft</option>
                <option>Assault</option>
                <option>Cybercrime</option>
                <option>Fraud</option>
              </select>

              <input required value={formData.location}
                onChange={e=>setFormData({...formData,location:e.target.value})}
                placeholder="Location"
                className="w-full p-2 border rounded"/>

              <select value={formData.priority}
                onChange={e=>setFormData({...formData,priority:e.target.value})}
                className="w-full p-2 border rounded">
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>

              <textarea required value={formData.description}
                onChange={e=>setFormData({...formData,description:e.target.value})}
                placeholder="Description"
                className="w-full p-2 border rounded h-24"/>

              <button className="bg-slate-900 text-white px-6 py-2 rounded">
                Submit Report
              </button>
            </form>
          </div>
        )}

        {/* REPORTS TABLE */}
        {activeTab === "reports" && (
          <div className="bg-white p-6 rounded-xl shadow">
            <input
              placeholder="Search by title or location..."
              value={search}
              onChange={(e)=>setSearch(e.target.value)}
              className="border p-2 rounded mb-4 w-full"
            />

            {filteredReports.map(r => (
              <div key={r.id} className="border-b py-3 flex justify-between">
                <div>
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-xs text-gray-500">
                    {r.location} | {r.priority} | Officer: {r.officer}
                  </div>
                </div>

                <div className="flex gap-2 items-center">
                  <select
                    value={r.status}
                    onChange={(e)=>updateStatus(r.id,e.target.value)}
                    className="border p-1 rounded text-sm">
                    <option>Pending</option>
                    <option>Investigating</option>
                    <option>Resolved</option>
                  </select>

                  <button
                    onClick={()=>deleteReport(r.id)}
                    className="text-red-500 text-sm">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-gray-400 p-4">
        Guardian v2.0 – Advanced Hackathon Prototype
      </footer>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-xl shadow flex justify-between items-center">
    <div>
      <div className="text-gray-500 text-sm">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
    {icon}
  </div>
);

export default GuardianSystem;