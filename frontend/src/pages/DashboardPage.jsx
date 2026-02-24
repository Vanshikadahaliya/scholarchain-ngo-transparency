import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../state/AuthContext";

export default function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data);
    };
    if (token) fetchData();
  }, [token]);

  if (!data) return <div>Loading dashboard...</div>;

  return (
    <div className="card">
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="stat">
          <h3>Total Donations (ETH)</h3>
          <p>{data.totalDonations}</p>
        </div>
        <div className="stat">
          <h3>Total Allocated (ETH)</h3>
          <p>{data.totalAllocated}</p>
        </div>
        <div className="stat">
          <h3>Donations Count</h3>
          <p>{data.donationsCount}</p>
        </div>
        <div className="stat">
          <h3>Scholarships Count</h3>
          <p>{data.scholarshipsCount}</p>
        </div>
      </div>
    </div>
  );
}

