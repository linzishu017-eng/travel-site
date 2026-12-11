# Travel-Site 🌍 

![Travel-Site Banner](docs/screenshots/banner.png)

This is a full-stack AI-powered travel planning platform built with React, Supabase, Mapbox and Vercel.

**Live Demo:** https://travel-site-puce-two.vercel.app/

## Overview

Travel-Site is an interactive travel planning platform. Users can explore countries through a 3D globe interface and discover where destinations are located in the world and also understand neighboring countries and geographic regions.

By combining destination discovery, geographic visualization, travel information, and AI-powered trip planning into a single application, Travel Site provides a more engaging and efficient way to explore and plan journeys around the world.



## Problem
While exploring travel website to plan my holiday trips, I noticed that most platforms focus on only one part of the travel planning process.
Some websites provide destination information, while others mainly focus on maps, route planning, weather forecasts, or attraction recommendations. So users have to switch between multiple platform to build their own travel plan.


## Solution

Travel-Site integrates destination exploration, geographic visualization, travel information, and AI-assisted trip planning into a single web application.
Instead of using separate tools for maps, destination research, weather information, and itinerary planning, users can explore countries, view travel-related details, generate trip plans, and save favorite destinations within one platform.
This approach makes the travel planning experience more convenient, visual, and connected.


## Tech Stack

### Frontend
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)

### Backend & Database
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![RLS](https://img.shields.io/badge/RLS-1E293B?style=for-the-badge&logo=supabase&logoColor=3ECF8E)

### Maps & Geospatial
![Mapbox](https://img.shields.io/badge/Mapbox-000000?style=for-the-badge&logo=mapbox&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=for-the-badge&logo=openstreetmap&logoColor=white)

### AI & APIs
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)
![Open-Meteo](https://img.shields.io/badge/Open--Meteo-0EA5E9?style=for-the-badge&logo=openmeteo&logoColor=white)

### Deployment
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

### Styling
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Custom CSS](https://img.shields.io/badge/Custom_CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white)




## Screenshots

| Home Page | Interactive Globe |
|---|---|
| ![Home Page](docs/screenshots/home.png) | ![Interactive Globe](docs/screenshots/Globe.png) |

| Country Details | AI Travel Planner |
|---|---|
| ![Country Details](docs/screenshots/contry-detail.png) | ![AI Travel Planner](docs/screenshots/ai-travel%20plan.png) |

| Favorites | Admin Dashboard |
|---|---|
| ![Favorites](docs/screenshots/favorite.png) | ![Admin Dashboard](docs/screenshots/admin.jpeg) |



## How trip planning works

A traveller chooses a destination, dates, interests, transport and budget. The planner retrieves matching attractions from Supabase and the bundled destination catalogue. It checks Open-Meteo for the trip dates at a named location and can request a walking or driving route from Mapbox. The itinerary shows which dates and transfers have source data. Public transport links open directions for the traveller to check.

The browser sends the travel request and retrieved context to the Vercel function in `api/generate-itinerary.js`. The function calls OpenAI with the server-side API key and validates the response. When that service is unavailable, the planner can generate a labelled local itinerary. A lazily loaded LangGraph.js workflow runs generation, fallback, route checks and the final review. Route checks identify long transfers and geographic backtracking. The planner can revise flexible stops while retaining time-sensitive visits. It saves the route and source details with the itinerary and includes them in its exports.

## Run locally

Use Node.js 22.12 or newer and install dependencies with `npm ci`. Copy `.env.example` to `.env.local` and set the values for the services you want to use. Run `npm run dev` for the frontend, or `vercel dev` for a local frontend with serverless API routes. Use `npm run build` to create the production bundle.

Apply the SQL files in `supabase/` to your own Supabase project. Start with `schema.sql`, then apply `profiles.sql`, `user_favorites.sql` and `saved_trips.sql` for the existing account features. The following additions have separate setup steps.

| Feature | Setup and data |
| --- | --- |
| AI itinerary | Set `OPENAI_API_KEY` in the server environment. The local planner also works with the bundled catalogue. |
| Weather and routes | Open-Meteo provides forecast dates. Set `VITE_MAPBOX_TOKEN` to enable provider estimates for walking and driving. |
| Trip estimates | Ten display currencies. The estimator shows the reference date and source, and labels the fallback when the rate service is unavailable. |
| Personal travel notes | Apply [destination_feedback.sql](supabase/destination_feedback.sql). Signed-in travellers can save, edit and delete a private note for each destination. |
| Flight and stay search | Visitors can open a provider search with their trip details. Signed-in travellers can also request on-site offers when Duffel is configured. See [offer search setup](docs/travel-offers.md). |

## Verification

Run `node --test tests/*.test.js tests/*.test.mjs` for planner and route regressions. The browser smoke test in `tests/planner-smoke.mjs` exercises preference persistence, offline itinerary generation and mobile destination search against a running preview. The SQL fixture in `tests/destination-feedback.psql` checks data permissions in a disposable PostgreSQL database.

For an independent QA and repair pass in Codex, ask the coordinator to run `travel_site_qa` and `travel_site_repair`. The reviewer reproduces each reported issue and retests the fix. The repair agent uses GPT-6.2 Astra with Ultra reasoning.

Against a local preview, `node tests/travel-search-smoke.mjs` checks the guest flight-search handoff, phone layout and language persistence. `node tests/destination-note-smoke.mjs` checks private note editing against a mocked Supabase connection. Set `SMOKE_BASE_URL` to the preview and `PLAYWRIGHT_MODULE` to your Playwright installation.
