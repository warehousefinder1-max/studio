# **App Name**: Deal Insights

## Core Features:

- CSV Upload and Parsing: Allows users to upload CSV files containing deal data and automatically parses the data using `papaparse` to extract key information.
- Data Enrichment: Enables users to manually input missing Activity Data, such as Tour Count, Offer Count, and Last Contact Date, for each deal.
- Smart Sync (Merge Logic): Merges uploaded CSV data with data stored in `localStorage`. On matching `Deal_ID`, updates `Stage` and `Price` from the CSV, while preserving manually entered `TourCount`, `OfferCount`, and `LastContactDate`.
- Health Diagnosis Calculation: Calculates the health status of each deal based on predefined rules, returning a status object with color, diagnosis, and prescription properties.
- Diagnosis Card Display: Presents deal data in a grid of cards, each displaying `Property_Client`, `Broker_Name`, a colored Diagnosis Badge (Red/Orange/Yellow/Green), input fields for `Tours` and `Offers`, and a prescription text in bold.
- Report Export: Enables users to export the enriched and diagnosed data as a report. 
- Suggested Outreach: Based on the diagnosis, provides a button that prefills an email or text message to send the 'Break-up Email' as a tool for immediate action.

## Style Guidelines:

- Primary color: Deep indigo (#4F46E5) to convey trust and professionalism. 
- Background color: Light gray (#F9FAFB), a slightly desaturated indigo to give a calm feeling
- Accent color: Teal (#14B8A6) for a vibrant highlight.
- Font pairing: 'Space Grotesk' for headlines and 'Inter' for body text. 'Space Grotesk' is a sans-serif with a computerized feel and 'Inter' is a grotesque-style sans-serif. 
- Use Lucide-React icons for a consistent and modern look.
- Responsive grid layout for cards to ensure usability on different screen sizes.
- Subtle transitions and hover effects to enhance user interaction.