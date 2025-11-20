import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import io from "socket.io-client";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

const Dashboard = () => {
  const { user, token, signOut } = useAuth();
  const navigate = useNavigate();
  const [webhooks, setWebhooks] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    sourceUrl: "",
    callbackUrl: "",
  });
  const [realtimeLogs, setRealtimeLogs] = useState([]);

  useEffect(() => {
    fetchWebhooks();
    fetchEvents();

    // Setup Socket.IO connection
    const newSocket = io(API_URL, {
      auth: { token },
    });

    newSocket.on("connect", () => {
      console.log("Connected to server");
    });

    newSocket.on("webhook:event", (data) => {
      const logEntry = {
        id: Date.now(),
        type: "event",
        status: "pending",
        webhookId: data.webhookId,
        payload: data.payload,
        timestamp: new Date(data.timestamp),
      };
      setRealtimeLogs((prev) => [logEntry, ...prev.slice(0, 99)]);
      fetchEvents(); // Refresh events list
    });

    newSocket.on("webhook:delivered", (data) => {
      const logEntry = {
        id: Date.now(),
        type: "delivered",
        status: "delivered",
        eventId: data.eventId,
        webhookId: data.webhookId,
        attempts: data.attempts,
        timestamp: new Date(),
      };
      setRealtimeLogs((prev) => [logEntry, ...prev.slice(0, 99)]);
      fetchEvents(); // Refresh events list
    });

    newSocket.on("webhook:failed", (data) => {
      const logEntry = {
        id: Date.now(),
        type: "failed",
        status: "failed",
        eventId: data.eventId,
        webhookId: data.webhookId,
        attempts: data.attempts,
        error: data.error,
        timestamp: new Date(),
      };
      setRealtimeLogs((prev) => [logEntry, ...prev.slice(0, 99)]);
      fetchEvents(); // Refresh events list
    });

    return () => {
      newSocket.close();
    };
  }, [token]);

  const fetchWebhooks = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/webhooks`);
      setWebhooks(response.data);
    } catch (error) {
      console.error("Error fetching webhooks:", error);
      setError("Failed to fetch webhooks");
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/events`);
      setEvents(response.data);
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await axios.post(`${API_URL}/api/webhooks`, formData);
      setSuccess("Webhook subscribed successfully!");
      setFormData({ sourceUrl: "", callbackUrl: "" });
      setShowForm(false);
      fetchWebhooks();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to subscribe webhook");
    }
  };

  const handleCancel = async (webhookId) => {
    if (!window.confirm("Are you sure you want to cancel this webhook?")) {
      return;
    }

    try {
      await axios.put(`${API_URL}/api/webhooks/${webhookId}/cancel`);
      setSuccess("Webhook cancelled successfully!");
      fetchWebhooks();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to cancel webhook");
    }
  };

  const handleLogout = () => {
    signOut();
    navigate("/signin");
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Webhook Service Dashboard</h1>
          <p>Welcome, {user?.name || user?.email}!</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Subscribe Webhook Form */}
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h2>Webhook Subscriptions</h2>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "+ Subscribe Webhook"}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="sourceUrl">Source URL</label>
              <input
                type="url"
                id="sourceUrl"
                name="sourceUrl"
                value={formData.sourceUrl}
                onChange={(e) =>
                  setFormData({ ...formData, sourceUrl: e.target.value })
                }
                placeholder="https://example.com/webhook-source"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="callbackUrl">Callback URL</label>
              <input
                type="url"
                id="callbackUrl"
                name="callbackUrl"
                value={formData.callbackUrl}
                onChange={(e) =>
                  setFormData({ ...formData, callbackUrl: e.target.value })
                }
                placeholder="https://your-app.com/webhook-callback"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Subscribe
            </button>
          </form>
        )}

        {webhooks.length === 0 ? (
          <div className="empty-state">
            <p>No webhooks subscribed yet.</p>
            <p>Click "Subscribe Webhook" to add one.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Source URL</th>
                <th>Callback URL</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {webhooks.map((webhook) => (
                <tr key={webhook.id}>
                  <td>{webhook.sourceUrl}</td>
                  <td>{webhook.callbackUrl}</td>
                  <td>
                    <span className={`status-badge status-${webhook.status}`}>
                      {webhook.status}
                    </span>
                  </td>
                  <td>{new Date(webhook.createdAt).toLocaleString()}</td>
                  <td>
                    {webhook.status === "active" && (
                      <button
                        className="btn btn-danger"
                        onClick={() => handleCancel(webhook.id)}
                        style={{ padding: "4px 8px", fontSize: "12px" }}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Real-time Event Log */}
      <div className="card">
        <h2>Real-time Event Log</h2>
        {realtimeLogs.length === 0 ? (
          <div className="empty-state">
            <p>No events yet. Events will appear here in real-time.</p>
          </div>
        ) : (
          <div className="log-container">
            {realtimeLogs.map((log) => (
              <div key={log.id} className={`log-entry ${log.status}`}>
                [{log.timestamp.toLocaleTimeString()}] [
                {log.status.toUpperCase()}]
                {log.type === "event" && ` Webhook ID: ${log.webhookId}`}
                {log.type === "delivered" &&
                  ` Event ${log.eventId} delivered after ${log.attempts} attempt(s)`}
                {log.type === "failed" &&
                  ` Event ${log.eventId} failed after ${log.attempts} attempt(s): ${log.error}`}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Webhook Events History */}
      <div className="card">
        <h2>Webhook Events History</h2>
        {events.length === 0 ? (
          <div className="empty-state">
            <p>No events yet.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Webhook ID</th>
                <th>Status</th>
                <th>Attempts</th>
                <th>Created At</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    {typeof event.webhookId === "object"
                      ? event.webhookId._id || event.webhookId
                      : event.webhookId}
                    {event.webhook && (
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#666",
                          marginTop: "4px",
                        }}
                      >
                        {event.webhook.sourceUrl}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge status-${event.status}`}>
                      {event.status}
                    </span>
                  </td>
                  <td>{event.attempts}</td>
                  <td>{new Date(event.createdAt).toLocaleString()}</td>
                  <td>
                    <details>
                      <summary style={{ cursor: "pointer", color: "#007bff" }}>
                        View Payload
                      </summary>
                      <pre
                        style={{
                          marginTop: "10px",
                          padding: "10px",
                          background: "#f5f5f5",
                          borderRadius: "4px",
                          overflow: "auto",
                          maxHeight: "200px",
                        }}
                      >
                        {JSON.stringify(event.payload, null, 2)}
                      </pre>
                      {event.error && (
                        <div style={{ marginTop: "10px", color: "#dc3545" }}>
                          Error: {event.error}
                        </div>
                      )}
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
