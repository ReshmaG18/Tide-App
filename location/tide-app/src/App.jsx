// import React, { useEffect, useState, useRef } from "react";
//  import { fetchTides } from "./services/tideService";
// import MapView from "./components/MapView";
// import dayjs from "dayjs";
// import TideChart from "./components/TideChart";


// function formatCountdown(ms) {
//   if (ms <= 0) return "Now";
//   const totalSeconds = Math.floor(ms / 1000);
//   const hours = Math.floor(totalSeconds / 3600);
//   const minutes = Math.floor((totalSeconds % 3600) / 60);
//   const seconds = totalSeconds % 60;
//   return `${hours}h ${minutes}m ${seconds}s`;
// }

// export default function App() {
//   const [manualLat, setManualLat] = useState("21.7928561");
// const [manualLon, setManualLon] = useState("77.934432");

//   const [loc, setLoc] = useState(null); // {lat, lon}
//   const [tides, setTides] = useState([]); // extremes
//   const [place, setPlace] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [now, setNow] = useState(new Date());
//   const [reminderMinutes, setReminderMinutes] = useState(15);
//   const reminderTimerRef = useRef(null);

//   // clock tick
//   useEffect(() => {
//     const id = setInterval(() => setNow(new Date()), 1000);
//     return () => clearInterval(id);
//   }, []);

//   // On first load: use saved location or ask geolocation
//   useEffect(() => {
//     const saved = localStorage.getItem("lastLocation");
//     if (saved) {
//       try {
//         const parsed = JSON.parse(saved);
//         if (parsed.lat && parsed.lon) {
//           setLoc(parsed);
//           return;
//         }
//       } catch {}
//     }

//     // ask user for geolocation
//     if (navigator.geolocation) {
//       navigator.geolocation.getCurrentPosition(
//         (pos) => {
//           const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
//           setLoc(coords);
//           localStorage.setItem("lastLocation", JSON.stringify(coords));
//         },
//         (err) => {
//           setError("Geolocation denied or unavailable. Enter location manually or allow location.");
//         },
//         { enableHighAccuracy: true }
//       );
//     } else {
//       setError("Geolocation not supported in this browser.");
//     }
//   }, []);

//   // whenever loc changes -> fetch tides + reverse geocode
//   useEffect(() => {
//     if (!loc) return;
//     setLoading(true);
//     setError("");
//     (async () => {
//       try {
//         const data = await fetchTides(loc.lat, loc.lon, 72);
//         // very often the API returns data.extremes array
//         const extremes = data.extremes ?? data.extremes ?? [];
//         setTides(extremes || []);
//         try {
//           const r = await reverseGeocode(loc.lat, loc.lon);
//           setPlace(r.display_name || null);
//         } catch { /* ignore reverse geocode failure */ }
//       } catch (err) {
//         console.error(err);
//         setError("Failed to fetch tide data. Check API key or network.");
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, [loc]);

//   // compute next high/low
//   const nextHigh = tides.find(t => new Date(t.date) > new Date() && /high/i.test(t.type || t.height ? "High":""));
//   // robust approach: find first extreme where type contains 'High' (case-insensitive)
//   const nextHigh2 = tides.find(t => new Date(t.date) > new Date() && /high/i.test(String(t.type || "")));
//   const nextLow = tides.find(t => new Date(t.date) > new Date() && /low/i.test(String(t.type || "")));
//   const nextHighFinal = nextHigh2 || nextHigh;

//   // schedule a browser notification X minutes before next high tide
//   const setTideReminder = async (minutesBefore = 15) => {
//     if (!nextHighFinal) {
//       alert("No upcoming high tide found to set a reminder for.");
//       return;
//     }

//     if (!("Notification" in window)) {
//       alert("Notifications are not supported in this browser.");
//       return;
//     }

//     let perm = Notification.permission;
//     if (perm === "default") {
//       perm = await Notification.requestPermission();
//     }

//     if (perm !== "granted") {
//       alert("Notification permission denied. Cannot set reminder.");
//       return;
//     }

//     // clear existing timer
//     if (reminderTimerRef.current) {
//       clearTimeout(reminderTimerRef.current);
//       reminderTimerRef.current = null;
//     }

//     const tideTime = new Date(nextHighFinal.date).getTime();
//     const reminderAt = tideTime - minutesBefore * 60 * 1000;
//     const nowTs = Date.now();
//     const msUntil = reminderAt - nowTs;

//     if (msUntil <= 0) {
//       alert("Reminder time already passed. Choose a smaller minutesBefore or wait for next tide.");
//       return;
//     }

//     reminderTimerRef.current = setTimeout(() => {
//       new Notification("Tide reminder", {
//         body: `High tide at ${new Date(nextHighFinal.date).toLocaleString()}`,
//       });
//     }, msUntil);

//     alert(`Reminder set ${minutesBefore} minutes before next high tide (${new Date(nextHighFinal.date).toLocaleString()}).`);
//   };

//   const clearSavedLocation = () => {
//     localStorage.removeItem("lastLocation");
//     setLoc(null);
//     setTides([]);
//     setPlace(null);
//     setError("Saved location cleared. Reload or allow geolocation to set new location.");
//   };

//   return (
//     <div className="app">
//       <div className="header">
//         <h2>📍 Tides Information</h2>
//         <div className="small">{now.toLocaleString()}</div>
//       </div>

//       <div className="controls">
//         <button className="btn" onClick={() => {
//           // trigger manual location re-request
//           if (navigator.geolocation) {
//             navigator.geolocation.getCurrentPosition(
//               (pos) => {
//                 const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
//                 setLoc(coords);
//                 localStorage.setItem("lastLocation", JSON.stringify(coords));
//               },
//               (err) => setError("Geolocation denied or unavailable."),
//               { enableHighAccuracy: true }
//             );
//           } else alert("Geolocation not supported.");
//         }}>Use my current location</button>

//         <button className="btn secondary" onClick={clearSavedLocation}>Clear saved location</button>

//         <div style={{marginLeft:"auto"}} className="small">
//           {place ? <div><strong>Nearest:</strong> {place}</div> : null}
//         </div>
//       </div>

//       {error && <div className="tide-card" style={{color:"crimson"}}>{error}</div>}

//       {loc && (
//         <>
//           <div style={{marginTop:12}}>
//             <strong>Coordinates:</strong> {loc.lat.toFixed(4)}, {loc.lon.toFixed(4)}
//           </div>

//           <MapView lat={loc.lat} lon={loc.lon} title={place || "Nearest coast"} />

//           <div className="tide-card">
//             <h3>Tide Summary</h3>
//             {loading && <div className="small">Loading tide data...</div>}
//             {!loading && tides.length === 0 && <div className="small">No tide data available.</div>}

//             {!loading && tides.length > 0 && (
//               <>
//                 <div style={{display:"flex", gap:20, flexWrap:"wrap"}}>
//                   <div>
//                     <div className="small">Next High Tide</div>
//                     <div><strong>{nextHighFinal ? new Date(nextHighFinal.date).toLocaleString() : "—"}</strong></div>
//                     <div className="small">In: {nextHighFinal ? formatCountdown(new Date(nextHighFinal.date) - new Date()) : "—"}</div>
//                   </div>

//                   <div>
//                     <div className="small">Next Low Tide</div>
//                     <div><strong>{nextLow ? new Date(nextLow.date).toLocaleString() : "—"}</strong></div>
//                     <div className="small">In: {nextLow ? formatCountdown(new Date(nextLow.date) - new Date()) : "—"}</div>
//                   </div>

//                   <div>
//                     <div className="small">Saved Location</div>
//                     <div>{localStorage.getItem("lastLocation") ? "Yes" : "No"}</div>
//                   </div>
//                 </div>

//                 <div style={{marginTop:12}}>
//                   <label className="small">Reminder minutes before high tide: </label>
//                   <input
//                     className="input"
//                     type="number"
//                     min={1}
//                     value={reminderMinutes}
//                     onChange={e => setReminderMinutes(Number(e.target.value))}
//                     style={{width:80, marginLeft:8}}
//                   />
//                   <button
//                     className="btn"
//                     style={{marginLeft:8}}
//                     onClick={() => setTideReminder(reminderMinutes)}
//                   >
//                     Set tide reminder
//                   </button>
//                 </div>
//               </>
//             )}
//           </div>

//           <TideChart extremes={tides} />
//         </>
//       )}
//     </div>
//   );
// }

import React, { useEffect, useState, useRef } from "react";
import { fetchTides } from "./services/tideService";
import MapView from "./components/MapView";
import TideChart from "./components/TideChart";

function formatCountdown(ms) {
  if (ms <= 0) return "Now";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}

export default function App() {
  const [loc, setLoc] = useState(null); // {lat, lon}
  const [tides, setTides] = useState([]); // extremes
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());
  const [reminderMinutes, setReminderMinutes] = useState(15);
  const reminderTimerRef = useRef(null);

  // New state for manual inputs
  // const [manualLat, setManualLat] = useState("");
  // const [manualLon, setManualLon] = useState("");
  const [manualLat, setManualLat] = useState("21.7928561");
const [manualLon, setManualLon] = useState("77.934432");

  // clock tick
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // On first load: use saved location or ask geolocation
  useEffect(() => {
    const saved = localStorage.getItem("lastLocation");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.lat && parsed.lon) {
          setLoc(parsed);
          return;
        }
      } catch {}
    }

    // ask user for geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          setLoc(coords);
          localStorage.setItem("lastLocation", JSON.stringify(coords));
        },
        (err) => {
          setError("Geolocation denied or unavailable. Enter location manually or allow location.");
        },
        { enableHighAccuracy: true }
      );
    } else {
      setError("Geolocation not supported in this browser.");
    }
  }, []);

  // whenever loc changes -> fetch tides
  useEffect(() => {
    if (!loc) return;
    setLoading(true);
    setError("");
    (async () => {
      try {
        const data = await fetchTides(loc.lat, loc.lon, 72);
        const extremes = data.extremes ?? [];
        setTides(extremes || []);
        // Optionally, you can fetch place name here too if you have reverseGeocode implemented
      } catch (err) {
        console.error(err);
        setError("Failed to fetch tide data. Check API key or network.");
      } finally {
        setLoading(false);
      }
    })();
  }, [loc]);

  // Function to set manual location
  const setManualLocation = () => {
    const latNum = parseFloat(manualLat);
    const lonNum = parseFloat(manualLon);
    if (
      isNaN(latNum) ||
      isNaN(lonNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lonNum < -180 ||
      lonNum > 180
    ) {
      alert("Please enter valid latitude (-90 to 90) and longitude (-180 to 180).");
      return;
    }
    const coords = { lat: latNum, lon: lonNum };
    setLoc(coords);
    localStorage.setItem("lastLocation", JSON.stringify(coords));
    setError(""); // clear error on manual set
  };

  // ... Keep your other logic as is ...

  return (
    <div className="app">
      <div className="header">
        <h2>📍 Tides Information</h2>
        <div className="small">{now.toLocaleString()}</div>
      </div>

      <div className="controls">
        <button className="btn" onClick={() => {
          // trigger manual location re-request
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
                setLoc(coords);
                localStorage.setItem("lastLocation", JSON.stringify(coords));
                setError("");
              },
              (err) => setError("Geolocation denied or unavailable."),
              { enableHighAccuracy: true }
            );
          } else alert("Geolocation not supported.");
        }}>Use my current location</button>

        <button className="btn secondary" onClick={() => {
          localStorage.removeItem("lastLocation");
          setLoc(null);
          setTides([]);
          setPlace(null);
          setError("Saved location cleared. Reload or allow geolocation to set new location.");
        }}>Clear saved location</button>

        {/* Show manual input if no loc or error */}
        {(!loc || error) && (
          <div style={{marginTop: 12}}>
            <label>
              Latitude:{" "}
              <input
                type="number"
                value={manualLat}
                onChange={e => setManualLat(e.target.value)}
                placeholder="e.g. 21.7928561"
                step="any"
              />
            </label>
            <label style={{marginLeft: 12}}>
              Longitude:{" "}
              <input
                type="number"
                value={manualLon}
                onChange={e => setManualLon(e.target.value)}
                placeholder="e.g. 77.934432"
                step="any"
              />
            </label>
            <button
              className="btn"
              style={{marginLeft: 12}}
              onClick={setManualLocation}
            >
              Set Location Manually
            </button>
          </div>
        )}

        <div style={{marginLeft:"auto"}} className="small">
          {place ? <div><strong>Nearest:</strong> {place}</div> : null}
        </div>
      </div>

      {error && <div className="tide-card" style={{color:"crimson"}}>{error}</div>}

      {loc && (
        <>
          <div style={{marginTop:12}}>
            <strong>Coordinates:</strong> {loc.lat.toFixed(4)}, {loc.lon.toFixed(4)}
          </div>

          <MapView lat={loc.lat} lon={loc.lon} title={place || "Nearest coast"} />

          <div className="tide-card">
            <h3>Tide Summary</h3>
            {loading && <div className="small">Loading tide data...</div>}
            {!loading && tides.length === 0 && <div className="small">No tide data available.</div>}

            {/* Your existing tide display logic here */}
          </div>

          <TideChart extremes={tides} />
        </>
      )}
    </div>
  );

}
