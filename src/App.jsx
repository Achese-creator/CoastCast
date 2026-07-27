import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [meals, setMeals] = useState([])
  const [showAllMeals, setShowAllMeals] = useState(false)
  const [showForecast, setShowForecast] = useState(false)
  const [history, setHistory] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [videos, setVideos] = useState([])
  const [showAllVideos, setShowAllVideos] = useState(false)
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  async function fetchWeather() {
    try {
      setError("");
      setLoading(true);

      // If we're editing an existing record, send a PUT instead
      if (editingId) {
        const updateResponse = await fetch(
          `${API_URL}/weather/${editingId}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              location: city,
              start_date: startDate,
              end_date: endDate,
            }),
          }
        );

        const updateData = await updateResponse.json();

        if (!updateResponse.ok) {
          setError(updateData.message || "Unable to update record.");
          setLoading(false);
          return;
        }

        alert("Record updated successfully!");
        setEditingId(null);
        setCity("");
        setStartDate("");
        setEndDate("");
        loadHistory();
        setLoading(false);
        return;
      }

      // Otherwise, do a normal weather search (CREATE)
      const url = `${API_URL}/weather/current?location=${encodeURIComponent(
        city
      )}&start_date=${startDate}&end_date=${endDate}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        setWeather(null);
        setMeals([]);
        setVideos([]);
        setError(data.message);
        setLoading(false);
        return;
      }

      setWeather(data.weather);
      setMeals(data.meals || []);
      setVideos(data.videos || []);
      setShowAllVideos(false);
      setShowAllMeals(false);
      setShowForecast(false);
      loadHistory();
      setLoading(false);
    } catch (err) {
      console.error(err);
      setWeather(null);
      setMeals([]);
      setVideos([]);
      setLoading(false);
      setError("Something went wrong. Please try again.");
    }
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.")
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords

        const apiKey = import.meta.env.VITE_WEATHER_API_KEY

        const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${latitude},${longitude}&days=5`

        setLoading(true)
        const response = await fetch(url)
        const data = await response.json()

        setError('')
        setWeather(data)
        setCity(data.location.name)
        setLoading(false)
      },
      () => {
        setError("Unable to retrieve your location.")
        setLoading(false)
      }
    )
  }
  async function loadHistory() {
    try {
      const response = await fetch(`${API_URL}/weather/history`);
      const data = await response.json();

      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  }
  useEffect(() => {
    loadHistory();
  }, []);

  async function deleteRecord(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this record?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/weather/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to delete record.");
        return;
      }

      loadHistory();

      alert("Record deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    }
  }

  function editRecord(record) {
    setEditingId(record.id);

    setCity(record.location);
    setStartDate(record.start_date);
    setEndDate(record.end_date);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <div className="app">
      <h1>🌤️ CoastCast</h1>
      <p>Search for a city to get the current weather.</p>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter a city..."
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />

        <button onClick={fetchWeather} disabled={loading}>
          {loading
            ? "Loading..."
            : editingId
              ? "💾 Save Changes"
              : "Search"}
        </button>

        {editingId && (
          <button
            onClick={() => {
              setEditingId(null);
              setCity("");
              setStartDate("");
              setEndDate("");
            }}
          >
            ✖ Cancel Edit
          </button>
        )}

        <button onClick={getCurrentLocation} disabled={loading}>
          {loading ? "Loading..." : "Use My Location"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {weather && (
        <div className="weather-card">
          <h2>{weather.location.name}, {weather.location.country}</h2>

          <img
            src={weather.current.condition.icon}
            alt={weather.current.condition.text}
          />

          <h3>{weather.current.temp_c}°C</h3>

          <p>{weather.current.condition.text}</p>

          <p>Humidity: {weather.current.humidity}%</p>

          <p>Wind: {weather.current.wind_kph} km/h</p>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              weather.location.name
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button>📍 View on Google Maps</button>
          </a>
          <button
            onClick={() => setShowForecast(!showForecast)}
          >
            {showForecast ? "📅 Hide Forecast" : "📅 Show Forecast"}
          </button>
        </div>
      )}
      {weather && showForecast && (
        <div className="forecast">
          <h2>Future Forecast</h2>

          <div className="forecast-list">
            {weather.forecast.forecastday.map((day) => (
              <div key={day.date} className="forecast-card">
                <p>
                  {new Date(day.date).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </p>

                <img
                  src={day.day.condition.icon}
                  alt={day.day.condition.text}
                />

                <p>{day.day.condition.text}</p>

                <p><strong>{day.day.maxtemp_c}°C</strong></p>

                <p>Low: {day.day.mintemp_c}°C</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(meals) && meals.length > 0 && (
        <div className="meals-section">
          <h2>🍜 Popular Local Foods</h2>

          <div className="meal-list">
            {(showAllMeals ? meals : meals.slice(0, 4)).map((meal) => (
              <div key={meal.id} className="meal-card">
                <img src={meal.image} alt={meal.name} width="150" />
                <p>{meal.name}</p>
              </div>
            ))}
          </div>

          {meals.length > 4 && (
            <button onClick={() => setShowAllMeals(!showAllMeals)}>
              {showAllMeals ? "Show Less" : "See More"}
            </button>
          )}
        </div>
      )}

      {Array.isArray(videos) && videos.length > 0 && (
        <div className="videos-section">
          <h2>🎥 Explore This Location</h2>

          <div className="video-list">
            {(showAllVideos ? videos : videos.slice(0, 3)).map((video) => (
              <div key={video.id} className="video-card">
                <a
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={video.thumbnail} alt={video.title} />
                  <p>{video.title}</p>
                  <small>{video.channel}</small>
                </a>
              </div>
            ))}
          </div>

          {videos.length > 3 && (
            <button onClick={() => setShowAllVideos(!showAllVideos)}>
              {showAllVideos ? "Show Less" : "See More"}
            </button>
          )}
        </div>
      )}

      <div className="export-section">
        <h2>📥 Export Weather History</h2>

        <div className="export-buttons">
          <a
            href={`${API_URL}/weather/export`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button>⬇ Download CSV</button>
          </a>

          <a
            href={`${API_URL}/weather/export/pdf`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button>📄 Download PDF</button>
          </a>

          <a
            href={`${API_URL}/weather/export/json`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button>🧾 Download JSON</button>
          </a>
        </div>
      </div>

      <div className="history-section">
        <h2>📜 Weather History</h2>

        {history.length === 0 ? (
          <p>No records found.</p>
        ) : (
          history.map((record) => (
            <div key={record.id} className="history-card">
              <h3>{record.location}</h3>

              <p>
                {record.start_date} → {record.end_date}
              </p>

              <p>Created: {record.created_at}</p>

              <button onClick={() => editRecord(record)}>
                ✏ Edit
              </button>

              <button onClick={() => deleteRecord(record.id)}>
                🗑 Delete
              </button>
            </div>
          ))
        )}
      </div>

      <footer className="footer">
        <hr />

        <p>
          <strong>Developed by:</strong> Achesomie Goni Yifieyeh
        </p>

        <p>
          <strong>About PM Accelerator:</strong> PM Accelerator is a career
          development platform that helps aspiring professionals gain practical,
          real-world experience through hands-on projects, mentorship, and
          collaboration with industry experts in Product Management, AI, and
          Software Engineering.
        </p>
      </footer>
    </div>
  )
}

export default App