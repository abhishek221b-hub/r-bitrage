export const config = { runtime: "edge" };

const FRANKFURTER = "https://api.frankfurter.dev/v1/latest?from=INR&to=USD,GBP,EUR,CAD";

export default async function handler() {
  try {
    const res = await fetch(FRANKFURTER);
    if (!res.ok) throw new Error(`Frankfurter ${res.status}`);
    const data = await res.json() as {
      date: string;
      rates: { USD: number; GBP: number; EUR: number; CAD: number };
    };

    // Frankfurter gives: 1 INR = X USD. We want: 1 USD = Y INR.
    const rates = {
      USD: +(1 / data.rates.USD).toFixed(2),
      GBP: +(1 / data.rates.GBP).toFixed(2),
      EUR: +(1 / data.rates.EUR).toFixed(2),
      CAD: +(1 / data.rates.CAD).toFixed(2),
      date: data.date,
      source: "frankfurter",
    };

    return new Response(JSON.stringify(rates), {
      headers: {
        "Content-Type": "application/json",
        // Cache at the edge for 6 hours — ECB only updates rates once a day
        "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
}
