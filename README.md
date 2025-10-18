# Town Incidents (Angular SPA)

## Install & Run
- npm i && npm start
- Open http://localhost:4200

## Project Structure
- src/app/models: TypeScript interfaces (Incident)
- src/app/services: IncidentsService, ToastService
- src/app/components: Reusable UI (filters, table, map, toast)
- src/app/pages/incidents: Main incidents list page
- src/app/pages/incident-detail: Detail page at /incident/:id
- src/app/interceptors: HTTP functional interceptor
- src/app/utils: Pagination/sorting helpers, filter utilities, array utilities
- src/environments: Environment configuration
- public/assets/incidents.json: Mock data

## Features
- List with client-side pagination, sort (createdAt, severity), debounced search
- Leaflet map with markers and popups; live updates from filters
- Reactive filters: category multi-select, severity range, date range
- Detail page with 404 handling and Back nav
- Loading indicator and toast errors via HTTP interceptor
- RxJS: switchMap, debounceTime, catchError
- Standalone components (Angular 20)

## Data Source
- Local mock JSON at public/assets/incidents.json

## Tests (Jasmine/Karma)
- IncidentsService: list(), getById() and filter application
- Filters component: emits filters and search changes
- Filter utilities: unit tests for filtering logic

Run tests: `npm test`

## Known Limitations
- Minimal styling; basic native controls
- Client-side only (no server); OSM tiles require internet
- Simple toast implementation (no animations)
