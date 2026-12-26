import React, { useState, useEffect } from "react";
import axios from "axios";

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    phone_no: "",
    password: "",
    manager_id: "",
    location: "",
    total_leads: "",
    campaigns_handled: "",
    total_working_hours: "",
    assigned_leads: [],
    assigned_campaigns: [],
    status: ""
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Utility: Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      role: "",
      phone_no: "",
      password: "",
      manager_id: "",
      location: "",
      total_leads: "",
      campaigns_handled: "",
      total_working_hours: "",
      assigned_leads: [],
      assigned_campaigns: [],
      status: ""
    });
    setIsEditing(false);
    setEditId(null);
  };

  // Fetch users, leads, and campaigns on load
  useEffect(() => {
    fetchUsers();
    fetchLeadsAndCampaigns();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/api/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(response.data.data || []);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.error("Token expired or invalid. Redirecting to login.");
        localStorage.removeItem("token"); // Clear the token
        window.location.href = "/login"; // Redirect to login page
      } else {
        console.error("Error fetching users:", error);
        setErrorMessage("Failed to load users.");
      }
    }
  };

  const fetchLeadsAndCampaigns = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch all leads
      const leadsResponse = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/api/leads`, { headers });
      setLeads(leadsResponse.data.data || []);

      // Fetch all campaigns
      const campaignsResponse = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/api/campaigns`, { headers });
      setCampaigns(campaignsResponse.data.data || []);
    } catch (error) {
      console.error("Error fetching leads and campaigns:", error);
      setErrorMessage("Failed to load leads and campaigns.");
    }
  };

  const handleEditUser = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      
      const user = users.find((u) => u.id === id);
      if (!user) return;

      // Fetch user's assigned leads
      const userLeadsResponse = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/api/users/${id}/leads`, { headers });
      const assignedLeads = userLeadsResponse.data.data || [];

      // Fetch user's assigned campaigns
      const userCampaignsResponse = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/api/users/${id}/campaigns`, { headers });
      const assignedCampaigns = userCampaignsResponse.data.data || [];

      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "",
        phone_no: user.phone_no || "",
        password: "",
        manager_id: user.manager_id || "",
        location: user.location || "",
        total_leads: user.total_leads || "",
        campaigns_handled: user.campaigns_handled || "",
        total_working_hours: user.total_working_hours || "",
        assigned_leads: assignedLeads.map(lead => lead.id),
        assigned_campaigns: assignedCampaigns.map(campaign => campaign.id),
        status: user.status || ""
      });
      setIsEditing(true);
      setEditId(id);

      // Scroll to top of the page smoothly
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Error fetching user assignments:", error);
      setErrorMessage("Failed to load user assignments.");
    }
  };

  // Uncomment and use this function for updating users
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.put(
         `${process.env.REACT_APP_API_BASE_URL}/api/users/${editId}`,
        {
          ...formData,
          assigned_leads: formData.assigned_leads,
          assigned_campaigns: formData.assigned_campaigns
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchUsers();
      resetForm();
      setSuccessMessage("User updated successfully!");
    } catch (error) {
      console.error("Error updating user:", error);
      setErrorMessage("Failed to update user.");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${process.env.REACT_APP_API_BASE_URL}/api/users/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchUsers();
      setSuccessMessage("User deleted successfully!");
    } catch (error) {
      console.error("Error deleting user:", error);
      setErrorMessage("Failed to delete user.");
    }
  };

  // Success & Error notification timeout
  useEffect(() => {
    const timer = setTimeout(() => {
      setSuccessMessage("");
      setErrorMessage("");
    }, 3000);
    return () => clearTimeout(timer);
  }, [successMessage, errorMessage]);

  // Manager name nikalne ka function
  const getManagerName = (manager_id) => {
    const manager = users.find((u) => u.id === manager_id);
    return manager ? manager.name : "N/A";
  };

  return (
    <main className="users-page">
      <div className="users-page-inner">
        <header className="users-page-header">
          <div>
            <div className="users-eyebrow">WORKSPACE / PEOPLE</div>
            <h1>Manage users</h1>
            <p>Manage your team, review access and keep everyone moving.</p>
          </div>
          <button type="button" className="users-back-button" onClick={() => window.history.back()}>
            <span aria-hidden="true">←</span> Back
          </button>
        </header>

        {successMessage && <div className="users-alert success" role="status">{successMessage}</div>}
        {errorMessage && <div className="users-alert error" role="alert">{errorMessage}</div>}

        {isEditing && (
          <section className="users-edit-panel">
            <div className="users-section-heading">
              <div><span className="users-eyebrow">TEAM SETTINGS</span><h2>Edit user</h2></div>
              <button type="button" className="users-cancel-button" onClick={resetForm}>Cancel</button>
            </div>
            <form onSubmit={handleUpdateUser} className="users-edit-form">
              <div className="users-form-grid">
                <input type="text" className="form-control" name="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Name" required />
                <input type="email" className="form-control" name="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="Email" required />
                <input type="text" className="form-control" name="phone_no" value={formData.phone_no} onChange={(e) => setFormData({ ...formData, phone_no: e.target.value })} placeholder="Phone Number" />
                <select className="form-control" name="role" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} required>
                  <option value="">Select Role</option><option value="admin">Admin</option><option value="manager">Manager</option><option value="caller">Caller</option><option value="field_employee">Field Employee</option>
                </select>
                <input type="text" className="form-control" name="status" value={formData.status || ""} readOnly disabled aria-label="Status" />
                <input type="text" className="form-control" name="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Location" />
                <select className="form-control" name="manager_id" value={formData.manager_id} onChange={(e) => setFormData({ ...formData, manager_id: e.target.value })}>
                  <option value="">Select Manager</option>
                  {users.filter(user => user.role === "manager" && user.id !== editId).map(manager => <option key={manager.id} value={manager.id}>{manager.name}</option>)}
                </select>
              </div>
              <div className="users-assignment-grid">
                <div className="users-assignment-panel"><h3>Assigned leads</h3><div className="users-assignment-list">
                  {leads.map(lead => <label key={lead.id} className="users-assignment-item"><input type="checkbox" checked={formData.assigned_leads.includes(lead.id)} onChange={(e) => { const next = e.target.checked ? [...formData.assigned_leads, lead.id] : formData.assigned_leads.filter(id => id !== lead.id); setFormData({ ...formData, assigned_leads: next }); }} /><span><strong>{lead.name}</strong><small>{lead.title}</small></span></label>)}
                </div></div>
                <div className="users-assignment-panel"><h3>Assigned campaigns</h3><div className="users-assignment-list">
                  {campaigns.map(campaign => <label key={campaign.id} className="users-assignment-item"><input type="checkbox" checked={formData.assigned_campaigns.includes(campaign.id)} onChange={(e) => { const next = e.target.checked ? [...formData.assigned_campaigns, campaign.id] : formData.assigned_campaigns.filter(id => id !== campaign.id); setFormData({ ...formData, assigned_campaigns: next }); }} /><span><strong>{campaign.name}</strong><small>{campaign.description}</small></span></label>)}
                </div></div>
              </div>
              <div className="users-form-actions"><button type="submit" className="users-primary-button">Save changes</button><button type="button" className="users-cancel-button" onClick={resetForm}>Discard</button></div>
            </form>
          </section>
        )}

        <section className="users-list-section">
          <div className="users-section-heading">
            <div><span className="users-eyebrow">YOUR ORGANISATION</span><h2>Team members <span className="users-count">{users.length}</span></h2></div>
            <span className="users-section-note">People with access to this workspace</span>
          </div>
          {users.length === 0 ? (
            <div className="users-empty-state"><div className="users-empty-icon">♙</div><h3>No team members yet</h3><p>Add a user to start building your workspace.</p></div>
          ) : (
            <div className="users-grid">
              {users.map((user) => (
                <article key={user.id} className="user-card">
                  <div className="user-card-top">
                    <div className="user-avatar">{(user.name || "U").split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()}</div>
                    <span className={`user-role-badge role-${(user.role || "user").toLowerCase().replace(/[^a-z]+/g, "-")}`}>{(user.role || "User").replace(/_/g, " ")}</span>
                  </div>
                  <h3>{user.name}</h3>
                  <p className="user-email">{user.email}</p>
                  <div className="user-details-list">
                    <div><span>Phone</span><strong>{user.phone_no || "Not added"}</strong></div>
                    <div><span>Location</span><strong>{user.location || "Not set"}</strong></div>
                    <div><span>Manager</span><strong>{getManagerName(user.manager_id)}</strong></div>
                  </div>
                  <div className="user-metrics">
                    <div><strong>{user.total_leads ?? 0}</strong><span>Leads</span></div>
                    <div><strong>{user.campaigns_handled ?? 0}</strong><span>Campaigns</span></div>
                    <div><strong>{Number(user.total_working_hours || 0).toFixed(1)}</strong><span>Hours</span></div>
                  </div>
                  <div className="user-card-actions">
                    <button type="button" className="users-primary-button" onClick={() => handleEditUser(user.id)}>Edit user</button>
                    <button type="button" className="users-delete-button" onClick={() => handleDeleteUser(user.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default AllUsers;