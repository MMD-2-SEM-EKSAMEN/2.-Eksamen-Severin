const url = import.meta.env.PUBLIC_SUPABASE_URL;
const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const bookingEnabled = import.meta.env.PUBLIC_BOOKING_ENABLED === "true" && Boolean(url && key);

export async function getBookingTimes() {
  // Tidspunkter fra desktopdesignet, til lokal afprøvning uden database.
  const demoTimes = ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"];
  if (!url || !key) return { times: demoTimes, demo: true };

  try {
    const response = await fetch(url + "/rest/v1/booking_time?select=time&order=time.asc", {
      headers: { apikey: key },
    });
    if (!response.ok) throw new Error("Kunne ikke hente tider");
    const data = await response.json();
    const times = data.filter((row) => row.time).map((row) => row.time.slice(0, 5));
    return { times: times, demo: false };
  } catch (error) {
    console.error("Kunne ikke hente tider fra Supabase", error);
    return { times: demoTimes, demo: true };
  }
}

export async function sendBooking(booking) {
  const response = await fetch(url + "/rest/v1/booking_request", {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(booking),
  });
  if (!response.ok) throw new Error("Forespørgslen kunne ikke sendes");
}
