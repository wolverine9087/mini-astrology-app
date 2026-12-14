import axios from "axios";

function getTimezoneOffset(timeZone, date, time) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const localTime = Date.UTC(year, month - 1, day, hour, minute);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "longOffset",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });

  // Recalculate at the resolved instant so daylight saving transitions use
  // the offset that applied at the local birth time.
  let offsetMinutes = 0;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const instant = new Date(localTime - offsetMinutes * 60_000);
    const offsetText = formatter.formatToParts(instant)
      .find(part => part.type === "timeZoneName")?.value || "GMT";
    const match = offsetText.match(/GMT(?:(\+|-)(\d{2}):(\d{2}))?/);
    if (!match) throw new Error("Could not determine the birth location's timezone.");
    const absoluteMinutes = Number(match[2] || 0) * 60 + Number(match[3] || 0);
    offsetMinutes = match[1] === "-" ? -absoluteMinutes : absoluteMinutes;
  }

  return offsetMinutes / 60;
}

async function geocode(place) {
  const { data } = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
    params: { name: place, count: 1, language: "en", format: "json" },
    timeout: 10000
  });
  const location = data.results?.[0];
  if (!location) throw new Error("We couldn't find that birth place. Try a nearby city name.");
  return location;
}

export async function generateAstrologyReport({ birthDate, birthTime, placeOfBirth }) {
  if (!process.env.ASTROLOGY_API_KEY) {
    throw new Error("Astrology API key is missing. Add ASTROLOGY_API_KEY to server/.env.");
  }
  const location = await geocode(placeOfBirth);
  const [year, month, date] = birthDate.split("-").map(Number);
  const [hours, minutes] = birthTime.split(":").map(Number);
  const timezone = getTimezoneOffset(location.timezone || "Asia/Kolkata", birthDate, birthTime);

  const payload = {
    year,
    month,
    date,
    hours,
    minutes,
    seconds: 0,
    latitude: location.latitude,
    longitude: location.longitude,
    timezone,
    config: {
      observation_point: "topocentric",
      ayanamsha: "lahiri",
      language: "en"
    }
  };

  try {
    const { data } = await axios.post(
      process.env.ASTROLOGY_API_URL || "https://json.freeastrologyapi.com/planets/extended",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ASTROLOGY_API_KEY
        },
        timeout: 20000
      }
    );
    if (!data || (data.statusCode && data.statusCode !== 200) || !data.output) {
      throw new Error(data?.message || "The astrology service returned an unexpected response.");
    }
    return {
      data,
      location: {
        name: location.name,
        country: location.country,
        timezone: location.timezone
      },
      timezone
    };
  } catch (err) {
    if (err.response) {
      const message = err.response.data?.message
        || err.response.data?.error
        || `Astrology API error (${err.response.status}). Check your API key and endpoint.`;
      throw new Error(message);
    }
    throw err;
  }
}
