# Travel-Site 🌍 

![Travel-Site Banner](docs/screenshots/banner.png)

This is a full-stack AI-powered travel planning platform built with React, Supabase, Mapbox and Vercel.

**Live Demo:** https://travel-site-puce-two.vercel.app/

## Overview

Travel-Site is an interactive travel planning platform. Users can explore contries through a 3D globe interface and discover where destinations are located in the world and also understand neighber countries and geographic regions.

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



## System Architecture 

Travel-Site is built as a React frontend application connected to backend services and external APIs.


User
 |
React + Vite Frontend
 |
 |-- Supabase Auth & PostgreSQL Database
 |-- Mapbox / Leaflet / OpenStreetMap
 |-- OpenAI API
 |-- Weather API
 |
Vercel Deployment

Travel-Site is a React single-page application that talks directly to managed backend
services and external APIs — there is no custom server to maintain. Supabase handles
authentication and data, mapping libraries render the geographic views, and the OpenAI
and Weather APIs power trip planning and forecasts. Everything is deployed on Vercel.

```mermaid
flowchart TD
    User([👤 User])
    Frontend["React + Vite Frontend<br/>(React Router · Tailwind CSS)"]

    User --> Frontend

    Frontend --> Supabase["Supabase<br/>Auth + PostgreSQL (RLS)"]
    Frontend --> Maps["Mapbox · Leaflet · OpenStreetMap<br/>(maps & geospatial)"]
    Frontend --> OpenAI["OpenAI API<br/>(AI trip planning)"]
    Frontend --> Weather["Weather API<br/>(forecasts)"]

    Frontend -.deployed on.-> Vercel["▲ Vercel<br/>(hosting & CI/CD)"]
```

## Future Improvements

Planned improvements for future versions:

- Improve AI itinerary generation with more reliable API handling and more personalized travel preferences
- Add real flight and hotel booking API integrations
- Add multi-currency support for travel cost estimation
- Improve mobile responsiveness and accessibility
- Add user reviews, ratings, and personal travel notes
- Improve recommendation logic based on saved destinations and user interests
- Add more admin tools for managing travel content













