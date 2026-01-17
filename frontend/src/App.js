import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./index.css";
import { addLead } from "./features/leads/leadsSlice.js";

export default function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState({});
  const [success, setSuccess] = useState("");
  const dispatch = useDispatch();
  const status = useSelector((state) => state.leads.status);

  const validate = () => {
    const errs = {};
    if (!name) errs.name = "Name is required";
    else if (!/^[a-zA-Z\s]+$/.test(name)) errs.name = "Name can only contain letters";
    if (!email) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Invalid email";
    setError(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async () => {
    setSuccess("");
    if (!validate()) return;

    try {
      await dispatch(addLead({ name, email })).unwrap();
      setSuccess("Lead created successfully!");
      setName("");
      setEmail("");
      setError({});
    } catch (err) {
      setError({ form: "Failed to create lead" });
    }
  };

  return (
    <div className="app-container" style={{ display: "flex", justifyContent: "center", padding: 50 }}>
      <div style={{ width: 400, padding: 20, border: "1px solid #ccc", borderRadius: 8 }}>
        <h2 style={{ textAlign: "center", marginBottom: 20 }}>SalesPad Demo</h2>

        <div style={{ marginBottom: 15 }}>
          <label>Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 4 }}
          />
          {error.name && <div style={{ color: "red", fontSize: 12 }}>{error.name}</div>}
        </div>

        <div style={{ marginBottom: 15 }}>
          <label>Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 4 }}
          />
          {error.email && <div style={{ color: "red", fontSize: 12 }}>{error.email}</div>}
        </div>

        {error.form && <div style={{ color: "red", fontSize: 12, marginBottom: 10 }}>{error.form}</div>}
        {success && <div style={{ color: "green", fontSize: 12, marginBottom: 10 }}>{success}</div>}

        <button onClick={submit} style={{ width: "100%", padding: 10 }}>
          {status === "loading" ? "Creating..." : "Create Lead"}
        </button>
      </div>
    </div>
  );
}
