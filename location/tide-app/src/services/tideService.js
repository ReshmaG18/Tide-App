// src/services/tideService.js
import axios from "axios";

export async function fetchTides(lat, lon, hours = 48) {
  const apiKey = import.meta.env.VITE_WORLDTIDES_KEY;

  if (!apiKey) throw new Error("Missing API key");

  const url = `https://www.worldtides.info/api/v3?extremes&lat=${lat}&lon=${lon}&length=${hours}&key=${apiKey}`;

  const res = await axios.get(url);
  return res.data;
}
