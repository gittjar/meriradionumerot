# Meriradionumerot WebApp
### FIN ship signal number & register information from Traficom

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 15.1.4.

Small WebApp for boat captains!

## Features

- Check ships signal numbers
- Ship register information
- Signal flags information (FIN)
- ...

## Local ship radio list

The ship radio list is loaded from `src/assets/JSON/Laivaluettelo.json` and served
as a static asset. It is not updated automatically. Replace it with a fresh
Traficom download and convert it to JSON when the list needs updating.

## Local ship registry

The ship registry is loaded from `src/assets/JSON/Alusrekisteri.json`, a
snapshot of Traficom's `Alusrekisteri` OData collection. The list and the
ID-based detail view both use this single file; a detail view finds its record
by `ID`. The snapshot is not updated automatically. To refresh it, replace it
with the JSON response from:

```text
https://opendata.traficom.fi/api/v13/Alusrekisteri
```

The `Alusrekisteri(ID)` endpoint represents one record from that same
collection, so no additional data file or API request is needed for details.