import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "pokemonApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "https://hajjtourapi.sobhoy.com/api/v1",
    prepareHeaders: (headers, { getState }) => { 
      // const token = getState().auth.token;
      const token = localStorage.getItem("token");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["User", "Categories", "ComboBox", "Products", "BuildBox", 'User-2', "Subscription", "Setting", 'Privacy-Policy', "Profile", "Document", "Lawyer", "PromoCode", "Plan", "Groups", "Devices", "Alarms", "Announcements"],
  credentials: "include",
  endpoints: () => ({}),
});