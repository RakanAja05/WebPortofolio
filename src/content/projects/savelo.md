---
title: Savelo
summary: Location-based application using external place data
role: Full-stack Developer
duration: TODO(owner): What was the project timeline? (e.g., "3 months", "Jan-Mar 2024")
status: TODO(owner): live | archived | in-progress
stack:
  - Flutter
  - TODO(owner): What backend framework? (FastAPI, Laravel, Node.js?)
  - Google Places API
  - TODO(owner): What database? (PostgreSQL, MySQL, Firebase?)
  - TODO(owner): Any other key technologies?
links:
  repo: TODO(owner): GitHub repository URL
order: 1
draft: true
---

## Problem

TODO(owner): What problem does Savelo solve? Who are the users? What was the specific pain point or need this addresses?

## My Contribution

TODO(owner): What was your specific role and what did you build?
- Was this a solo project or part of a team? If team, what was your responsibility?
- What features or components did you personally implement?

The notable engineering challenge: collecting place data using a grid-based approach to reduce overlap and avoid duplicate places.

TODO(owner): 
- How large was the coverage area?
- What grid size did you use and why?
- How did you detect and handle duplicates?
- What was the data collection strategy (batch processing, incremental, real-time)?

## Architecture

TODO(owner): Describe the system architecture:
- Frontend: Flutter app structure, state management approach
- Backend: API design, endpoints, authentication if any
- Data layer: Database schema for places, how geospatial queries work
- External APIs: How you integrated with Google Places, rate limiting strategy
- Deployment: Where and how is it hosted?

## Engineering Decisions

TODO(owner): Why did you choose this stack?
- Why Flutter over React Native or native development?
- Why this particular backend framework?
- Why Google Places API over OpenStreetMap or other alternatives?

Grid-based collection strategy:
- What alternatives did you consider? (Random sampling, manual curation, full area scan)
- What were the trade-offs? (Cost, coverage, accuracy, time)
- How did this decision affect performance and data quality?

TODO(owner): Any other significant technical decisions? (Caching strategy, data validation, error handling)

## Challenges and Solutions

Duplicate detection and grid overlap:
TODO(owner):
- What duplicate detection algorithm did you implement?
- How did you handle edge cases at grid boundaries?
- What was the false positive/negative rate?

TODO(owner): What other challenges did you face?
- API rate limits or costs?
- Geospatial query performance?
- Mobile app performance with large datasets?
- User experience issues?

## Testing and Results

TODO(owner): How did you validate the system worked?
- How many places were collected?
- What was the duplicate rate before and after your solution?
- How did you test the grid coverage?
- User testing or feedback?
- Performance metrics (API response time, app load time, data accuracy)?

## What I Would Improve

TODO(owner): With more time or different constraints, what would you change?
- Different approach to data collection?
- Better duplicate detection algorithm?
- Performance optimizations?
- Additional features?
