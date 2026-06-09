Project screencast: https://youtu.be/4Uk-kHtTuUw
Code demonstration screencast: https://youtu.be/_61Ioue1Bpg

/
/
/
/
/
/
/

# Project Specification: VeloSync (Interactive Cycling Platform)

# Functional Specification

## Project Vision:

This is an advanced, highly interactive training platform for cyclists. Its a bridge between physical hardware execution, historical data aggregation, and AI training planning built around real-time interaction and live data streaming.

## Core Functions & Scope:

#### Data Aggregation & Dashboarding:

As a core feature there will be a dashboard with

The backend will pull and merge data from external web APIs (Strava and Intervals.icu) both recorded workputs and future planned workouts.

Calculations for CTL, TSS, STL, TSB and other fitness/training metrics will be performed and stored, allowing users to interactively filter and analyze their fitness trends over time.

All of this will be visualized with graphs and tables so the user can get a clear understanding of their progress and to help future planning.

#### Live Workout Execution Engine:

The core interactive feature is a live workout interface that connects to external hardware (heart-rate monitors, power meters and Smart Trainers) via the Web Bluetooth API.

Users will stream data directly into the browser, which will be visualized in real-time without page reloads.

Users perform structured intervals which can actively be adjusted on the fly (changing trainer target power and future interval durations), directly commuunication with physical hardware from the web client.

#### Interactive AI Training Planner:

The system will use Generative AI (RAG) to propose structured training blocks based on the user's historical data, their input and data on how to create training plans.

The AI generates a structured JSON plan, which is rendered as an interactive UI. The user can manually edit specific intervals and sessions. The plan are then saved in the database and the workputs can be executed in the live workout page.

## Technological Specification

#### Client Framework and Frontend Setup:

- Framework: Next.js with TypeScript.

- UI Components & Styling: Tailwind CSS & shadcn/ui. Tailwind provides rapid and easy styling. shadcn is utilized for component primitives, allowing me to focus on logic rather than boilerplate CSS.

- Data Visualization: D3.js & Visx. Visx takes D3's math into react components. This creates and enables highly interactive, performant charts with brushing and linking and other nice functionality.

#### Server Framework, Backend & Database:

- Backend-as-a-Service: Supabase. Provides robust PostgreSQL hosting, built-in Authentication, and Realtime WebSockets.

- Database ORM: Drizzle ORM. A modern, lightweight, edge-compatible ORM. It provides type safety between the database and Next.js TypeScript backend.

- Schema Validation: Zod. Used as the single source of truth for data validation. Zod ensures type safety for data entering the database via Drizzle, and guarantees the structural integrity of the JSON payloads streaming back from the Gen AI integration.
