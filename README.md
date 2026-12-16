# Osmon Ob-havo

Create a modern, fully functional and responsive Weather Information Web Application.

Project name: Weather Dashboard

Main goal:
Build a professional weather information platform that allows users to search for cities, view real-time weather conditions, check hourly and 7-day forecasts, and access cached weather data.

1. Design and UI

Create a beautiful, modern and minimalist weather dashboard.

Use a clean glassmorphism design with soft gradients.

Use blue, white and light sky colors.

Add weather-related icons and subtle animations.

Support desktop, tablet and mobile devices.

Add light and dark mode.

Interface language: Uzbek.

2. Weather API Integration

Use Open-Meteo API:

Geocoding API: https://geocoding-api.open-meteo.com/v1/search

Forecast API: https://api.open-meteo.com/v1/forecast

Retrieve:

Current temperature.

Feels-like temperature.

Weather conditions.

Relative humidity.

Wind speed and direction.

Atmospheric pressure.

Visibility.

Sunrise and sunset.

Hourly forecast.

7-day weather forecast.

Precipitation probability.

Use real API data. Do not use hardcoded weather information.

3. City Search

Create a search bar with autocomplete.

Allow users to search for cities worldwide.

Display city name and country.

Show search suggestions.

Allow users to select a city.

Save recently searched cities.

Add favorite cities functionality.

4. Weather Dashboard

Display:

Selected city and country.

Current date and local time.

Large temperature indicator.

Weather condition icon.

Feels-like temperature.

Humidity.

Wind speed.

Atmospheric pressure.

Sunrise and sunset times.

5. Forecast Section

Create two forecast sections:

Hourly forecast:

Display the next 24 hours.

Show temperature and weather icons.

Show precipitation probability.

Weekly forecast:

Display the next 7 days.

Show minimum and maximum temperatures.

Show weather conditions.

Show precipitation probability.

Add interactive temperature charts.

6. Cache System

Implement a reliable caching system:

Cache API responses using localStorage.

Use city coordinates as cache keys.

Set cache expiration to 15 minutes.

Check cache before making API requests.

Update expired cache automatically.

Display cached data if the API is temporarily unavailable.

Display the last updated timestamp.

Avoid unnecessary API requests.

7. API Error Handling

Handle network errors.

Handle invalid city searches.

Show loading indicators.

Show friendly error messages.

Provide retry functionality.

Never display fake weather data as real information.

8. Additional Features

Detect the user's location with browser geolocation permission.

Add favorite cities.

Add temperature unit conversion (Celsius/Fahrenheit).

Add weather condition descriptions in Uzbek.

Add a refresh weather button.

Save user preferences locally.

9. Technical Requirements

Use React and TypeScript.

Use Tailwind CSS.

Use reusable components.

Use clean and maintainable code.

Use async/await for API requests.

Implement proper loading and error states.

Optimize API calls.

Store user preferences and favorites in localStorage.

10. Important Requirements

All buttons and controls must work.

City search must use the real Geocoding API.

Weather information must come from the real Open-Meteo API.

Cache functionality must work correctly.

All displayed weather information must be dynamically updated.

Do not create a static prototype.

Build a complete, working application.

Make the final application visually polished, intuitive, fast and production-ready.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8a2d17be-b562-5aab-ae45-72781d08260d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
