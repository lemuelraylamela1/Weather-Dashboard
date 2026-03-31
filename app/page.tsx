"use client";

import { useState } from "react";

type WeatherData = {
  temperature: number;
  windspeed: number;
  weathercode: number;
};

const weatherMap: Record<number, { label: string; icon: string }> = {
  0: { label: "Clear Sky", icon: "☀️" },
  1: { label: "Mainly Clear", icon: "🌤️" },
  2: { label: "Partly Cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Fog", icon: "🌫️" },
  51: { label: "Light Drizzle", icon: "🌦️" },
  61: { label: "Rain", icon: "🌧️" },
  71: { label: "Snow", icon: "❄️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
};

export default function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!city) return;

    try {
      setLoading(true);
      setError("");
      setWeather(null);

      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`,
      );
      const geoData = await geoRes.json();

      if (!geoData.results) throw new Error("City not found");

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
      );
      const weatherData = await weatherRes.json();

      setWeather(weatherData.current_weather);
      setCity(`${name}, ${country}`);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    } finally {
      setLoading(false);
    }
  };

  const current = weather ? weatherMap[weather.weathercode] : null;

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 p-6">
      <div className="backdrop-blur-lg bg-white/20 border border-white/30 shadow-2xl rounded-2xl p-8 w-full max-w-md text-white">
        <h1 className="text-3xl font-bold text-center mb-6 tracking-wide">
          Weather Dashboard
        </h1>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Enter city (e.g. Manila)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchWeather()}
            className="w-full p-3 rounded-lg bg-white/30 placeholder-white text-white focus:outline-none"
          />
          <button
            onClick={fetchWeather}
            className="bg-white text-blue-600 px-4 rounded-lg font-semibold hover:scale-105 transition">
            Search
          </button>
        </div>

        {loading && (
          <p className="text-center animate-pulse">Fetching weather data...</p>
        )}

        {error && (
          <p className="text-center bg-red-500/40 p-2 rounded">{error}</p>
        )}

        {weather && current && (
          <div className="text-center mt-6 space-y-3">
            <div className="text-6xl">{current.icon}</div>
            <p className="text-xl font-semibold">{current.label}</p>

            <div className="grid grid-cols-2 gap-4 mt-4 text-lg">
              <div className="bg-white/20 p-4 rounded-lg">
                <p>🌡 Temp</p>
                <p className="font-bold">{weather.temperature}°C</p>
              </div>
              <div className="bg-white/20 p-4 rounded-lg">
                <p>💨 Wind</p>
                <p className="font-bold">{weather.windspeed} km/h</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
