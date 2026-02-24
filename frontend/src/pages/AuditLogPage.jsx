import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../state/AuthContext";

export default function AuditLogPage() {
  const { token } = useAuth();
  const [logs, setLogs] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/audit-logs`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setLogs(res.data);
    };
    if (token) fetchLogs();
  }, [token]);

  if (!logs) return <div>Loading audit logs...</div>;

  return (
    <div className="card">
      <h2>Audit Logs</h2>

      <h3>Donations</h3>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Amount (ETH)</th>
            <th>Tx Hash</th>
          </tr>
        </thead>
        <tbody>
          {logs.donations.map((d) => (
            <tr key={d._id}>
              <td>{new Date(d.createdAt).toLocaleString()}</td>
              <td>{d.amount}</td>
              <td>
                <code>{d.blockchainTxHash}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Scholarship Allocations</h3>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Student</th>
            <th>Amount (ETH)</th>
            <th>Status</th>
            <th>Tx Hash</th>
          </tr>
        </thead>
        <tbody>
          {logs.allocations.map((a) => (
            <tr key={a._id}>
              <td>{new Date(a.createdAt).toLocaleString()}</td>
              <td>{a.student?.studentId}</td>
              <td>{a.amount}</td>
              <td>{a.status}</td>
              <td>
                <code>{a.blockchainTxHash}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

