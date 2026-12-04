# Civic Roadwatch Reporter

Build a polished, mobile-first website for **citizens to report road problems by uploading a photo and sharing the location**.

### Main user flow

1. Let a citizen describe the problem (for example, a pothole, damaged road, flooding, or broken streetlight).

2. Let them upload a photo and add a location using a map pin or address field. Include a clear manual location option if map access is unavailable.

3. Collect only essential details, then show a confirmation screen with a report reference number.

4. Include a simple “Track a report” page where users can check status using that reference number.

### Pages and design

Create a welcoming landing page, a report form, a submission confirmation, and a basic report-tracking page. Use clear calls to action and concise, accessible text.

Use a modern civic-tech look: deep navy and bright teal, with a warm amber accent for urgent reports. Use **two complementary fonts**—a distinctive heading font and a highly readable body font. Add subtle, purposeful animations for page entry, button hover, and form progress. Keep animations lightweight and respect reduced-motion settings.

Make the layout responsive, accessible, and easy to use on a phone. Provide helpful validation, upload guidance, and clear loading, success, and error states.

### Build efficiently

Keep the first version focused. Reuse components, avoid unnecessary pages and decorative effects, and do not add features beyond this scope. Use sample data only where a backend is unavailable, and clearly indicate when a feature is a prototype. Don’t claim a report was sent to a city authority unless that integration is actually configured.

Implement the working interface, then summarize the pages and any backend or map setup still needed.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://civic-roadwatch-reporter.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/dc7f9cf2-aa4b-445b-8ccf-3fbc3ff78796).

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
