# Hospital Desktop App

This Windows Forms application receives bookings from the MSAD web app.

## Requirements

- Windows
- .NET 8 SDK

## Run

From this folder:

```powershell
dotnet run
```

The app listens on:

```text
http://127.0.0.1:5050/api/bookings
```

Keep this desktop app open before clicking **OK** on the web app booking details page. Each received booking appears in the table and must be confirmed with its **Confirm** button. The web app receives `Appointment booked successfully.` only after confirmation.

A doctor can attend a maximum of five patients per day. A sixth booking for the same doctor and day receives HTTP `409` with the message `Please book for another doctor. This doctor can attend only 5 patients per day.`

The same user cannot apply for the same specialist more than once on the same day. A duplicate receives HTTP `409` with the message `You already applied for this specialist on this day.`

The web app saves the booking in its SQLite database first, then forwards it to this receiver. If this app is closed, the web app reports that the booking was saved but the desktop receiver was unavailable.
