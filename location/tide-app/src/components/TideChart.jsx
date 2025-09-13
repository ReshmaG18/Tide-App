import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function TideChart({ extremes = [] }) {
  // extremes: [{date: "...", height: X, type: "High"/"Low"}]
  const sorted = [...extremes].sort((a, b) => new Date(a.date) - new Date(b.date));

  const labels = sorted.map(e => new Date(e.date).toLocaleString());
  const data = sorted.map(e => (e.height ?? 0));

  const chartData = {
    labels,
    datasets: [
      {
        label: "Tide height (m)",
        data,
        fill: false,
        tension: 0.3,
      },
    ],
  };

  return (
    <div className="chart">
      <h4>Upcoming Tide Extremes</h4>
      <Line data={chartData} />
    </div>
  );
}
