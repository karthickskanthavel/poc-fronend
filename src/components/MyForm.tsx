import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { queueSubmission } from "../lib/db";
import { syncPendingSubmissions } from "../services/syncService";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import "./MyForm.css";

interface FormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  message: string;
}

const initialState: FormData = {
  name: "",
  email: "",
  phone: "",
  address: "",
  message: "",
};

export default function MyForm() {
  const [form, setForm] = useState<FormData>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const isOnline = useOnlineStatus();

  const handleChange =
    (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const id = uuidv4();
    await queueSubmission(form, id);

    if (navigator.onLine) {
      await syncPendingSubmissions();
    }

    setForm(initialState);
    setSubmitting(false);
  };

  return (
    <div className="page">
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-header">
          <div>
            <h2>Contact Details</h2>
            <p>Please fill in your information below.</p>
          </div>

          <span
            className={`badge ${
              isOnline ? "badge-online" : "badge-offline"
            }`}
          >
            {isOnline ? "🟢 Online" : "🔴 Offline"}
          </span>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label>Full Name</label>
            <input
              value={form.name}
              onChange={handleChange("name")}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-field">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-field">
            <label>Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={handleChange("phone")}
              placeholder="Enter your phone number"
              required
            />
          </div>

          <div className="form-field">
            <label>Address</label>
            <input
              value={form.address}
              onChange={handleChange("address")}
              placeholder="Enter your address"
              required
            />
          </div>
        </div>

        <div className="form-field">
          <label>Message</label>
          <textarea
            rows={5}
            value={form.message}
            onChange={handleChange("message")}
            placeholder="Write your message..."
          />
        </div>

        <button
          className="submit-btn"
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Saving..." : "Submit"}
        </button>
      </form>
    </div>
  );
}