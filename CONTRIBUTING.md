# Add a startup, fix a pin

All the startup pins live in [`data/startups.json`](data/startups.json). Add yours or fix one, then open a pull request.

```json
{
  "name": "Your Startup",
  "sector": "Fintech",
  "founded": 2021,
  "lat": 12.9150,
  "lon": 77.6449,
  "address": "Building, street, area",
  "fact": "One short line that's fun and true.",
  "source": "Where the location comes from"
}
```

- Use the lat/lon of your actual office. Right-click the spot on openstreetmap.org and pick "Show address" to get it.
- Keep the fact to one or two short sentences, and make sure it's true.
- No logos, no marketing copy.
- Pins inside Indiranagar, Koramangala or HSR Layout land on the islands. Anything else gets its own little floating rock at its real spot.

CI checks that the file parses and that every entry has the fields it needs.

Want a café or pub fixed? Those come from OpenStreetMap. Fix them on openstreetmap.org and they'll be picked up the next time the map is rebuilt.
