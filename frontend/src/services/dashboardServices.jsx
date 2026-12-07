import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API =
  "https://chargingportal.onrender.com/api/dashboard/stats";

export async function getDashboardStats() {
  const token = localStorage.getItem("token");

  try {
    const res = await fetch(API, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const error = await res.json();
      toast.error(error.message || "Data not fetched from API");
      throw new Error(error.message || "Failed to fetch dashboard stats");
    }

    return await res.json();

  } catch (err) {
    console.error("Dashboard stats error:", err);
    throw err;
  }
}


const searchApi =
  "https://chargingportal.onrender.com/api/dashboard/chargeStats";

export async function getChargingStats(search = "") {
  const token = localStorage.getItem("token");

  const url = search
    ? `${searchApi}?search=${encodeURIComponent(search)}`
    : searchApi;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to fetch charging records");
  }

  return res.json();
}
