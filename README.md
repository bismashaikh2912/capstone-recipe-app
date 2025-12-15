# Capstone: Recipe Management App with Nutrition Insights

A full-stack personalized cookbook app with Google OAuth login, recipe CRUD, nutrition insights, image uploads, animations, and automated testing.

## Live Links
- Frontend: https://recipe-backend-1040479325820.us-central1.run.app
- Backend: https://recipe-backend-1040479325820.us-central1.run.app
- Video Demo: https://drive.google.com/file/d/1DjKhvuo1QYhiX7k1TJdzU4oDADtiqXIW/view?usp=drivesdk

Below files are located in Screenshot-and-diagram folder:
playwright Test Screenshort: playwrightTest.PNG
Database: phpMyAdmin.png

## Design artifact
Sequence-diagram: sequence-diagram.png

## Features
- Google Auth login (OAuth)
- CRUD for recipes (Create, Read, Update, Delete)
- External nutrition API integration (with loading + error handling)
- Image upload support (Cloudinary)
- Animated recipe-card transitions (Framer Motion)
- Automated UI test (Playwright)

## Tech Stack
**Frontend:** React (Vite), Tailwind, SWR, Framer Motion  
**Backend:** Node.js, Express  
**Database:** MySQL  
**Auth:** Google OAuth + JWT  
**Uploads:** Cloudinary  
**Testing:** Playwright  


# Attribution

## Libraries / Tools
- React (frontend framework)
- Vite (build tool)
- Express (backend framework)
- mysql2 (MySQL driver)
- @react-oauth/google (Google OAuth client)
- google-auth-library (Google token verification)
- Cloudinary (image hosting)
- Multer (file uploads)
- Axios (HTTP client)
- SWR (data fetching)
- Framer Motion (animations)
- Playwright (end-to-end testing)
- Tailwind CSS (styling)

## External APIs
- Nutrition API (Edamam or configured API endpoint) used to retrieve nutrition data.
  - If not configured, app falls back to mock nutrition for demo/testing.


## Test File and Run Instructions
Test File Location: frontend/tests/recipes.spec.js
Run Playwright Tests: cd frontend
npx playwright test
View Test Report: npx playwright show-report

## Architecture Overview
React frontend communicates with Express backend via REST APIs
Google OAuth handles user authentication
Backend verifies Google token and issues JWT
JWT secures protected API routes
MySQL stores users and recipes
Cloudinary manages image uploads

---

