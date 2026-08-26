using System.Net;
using System.Text;
using System.Text.Json;

namespace HospitalDesktopApp;

public sealed class MainForm : Form
{
    private readonly HttpListener listener = new();
    private readonly DataGridView bookingsGrid = new();
    private readonly Label statusLabel = new();
    private readonly CancellationTokenSource shutdown = new();
    private readonly object capacityLock = new();
    private readonly Dictionary<string, int> dailyDoctorBookings = new(StringComparer.OrdinalIgnoreCase);
    private readonly HashSet<string> dailyUserDoctorBookings = new(StringComparer.OrdinalIgnoreCase);

    public MainForm()
    {
        Text = "Hospital Booking Receiver";
        Width = 1250;
        Height = 600;
        StartPosition = FormStartPosition.CenterScreen;

        var heading = new Label
        {
            Text = "Hospital appointment bookings",
            Dock = DockStyle.Top,
            Height = 46,
            Font = new Font("Segoe UI", 16, FontStyle.Bold),
            Padding = new Padding(16, 10, 0, 0)
        };

        statusLabel.Text = "Listening for web bookings on http://127.0.0.1:5050";
        statusLabel.Dock = DockStyle.Bottom;
        statusLabel.Height = 32;
        statusLabel.Padding = new Padding(16, 7, 0, 0);
        statusLabel.ForeColor = Color.DarkGreen;

        bookingsGrid.Dock = DockStyle.Fill;
        bookingsGrid.ReadOnly = true;
        bookingsGrid.AllowUserToAddRows = false;
        bookingsGrid.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        bookingsGrid.RowHeadersVisible = false;
        bookingsGrid.Columns.Add("FullName", "Name");
        bookingsGrid.Columns.Add("Email", "Email");
        bookingsGrid.Columns.Add("PhoneNumber", "Phone");
        bookingsGrid.Columns.Add("Specialist", "Specialist");
        bookingsGrid.Columns.Add("Hospital", "Hospital");
        bookingsGrid.Columns.Add("Doctor", "Doctor");
        bookingsGrid.Columns.Add("Day", "Day");
        bookingsGrid.Columns.Add("Time", "Time");
        var confirmColumn = new DataGridViewButtonColumn
        {
            Name = "Confirm",
            HeaderText = "Action",
            Text = "Confirm",
            UseColumnTextForButtonValue = true
        };
        bookingsGrid.Columns.Add(confirmColumn);
        bookingsGrid.CellContentClick += ConfirmBooking;

        Controls.Add(bookingsGrid);
        Controls.Add(statusLabel);
        Controls.Add(heading);

        FormClosing += (_, _) =>
        {
            shutdown.Cancel();
            listener.Close();
        };

        StartReceiver();
    }

    private async void StartReceiver()
    {
        listener.Prefixes.Add("http://127.0.0.1:5050/");
        try
        {
            listener.Start();
            while (!shutdown.IsCancellationRequested)
            {
                var context = await listener.GetContextAsync();
                _ = HandleRequestAsync(context);
            }
        }
        catch (HttpListenerException) when (shutdown.IsCancellationRequested)
        {
        }
        catch (ObjectDisposedException) when (shutdown.IsCancellationRequested)
        {
        }
        catch (Exception error)
        {
            SetStatus($"Receiver stopped: {error.Message}", Color.DarkRed);
        }
    }

    private async Task HandleRequestAsync(HttpListenerContext context)
    {
        if (context.Request.HttpMethod != "POST" || context.Request.Url?.AbsolutePath != "/api/bookings")
        {
            context.Response.StatusCode = 404;
            context.Response.Close();
            return;
        }

        try
        {
            using var reader = new StreamReader(context.Request.InputStream, context.Request.ContentEncoding);
            var payload = await reader.ReadToEndAsync();
            var booking = JsonSerializer.Deserialize<Booking>(payload, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (booking is null || string.IsNullOrWhiteSpace(booking.FullName) || string.IsNullOrWhiteSpace(booking.Doctor))
            {
                await WriteResponseAsync(context, 400, "Invalid booking details.");
                return;
            }

            var capacityKey = GetCapacityKey(booking);
            var userDoctorKey = GetUserDoctorKey(booking);
            var duplicateSpecialistBooking = false;
            var capacityExceeded = false;
            lock (capacityLock)
            {
                if (!dailyUserDoctorBookings.Add(userDoctorKey))
                {
                    duplicateSpecialistBooking = true;
                }
                else
                {
                    dailyDoctorBookings.TryGetValue(capacityKey, out var bookingCount);
                    if (bookingCount >= 5)
                    {
                        dailyUserDoctorBookings.Remove(userDoctorKey);
                        capacityExceeded = true;
                    }
                    else
                    {
                        dailyDoctorBookings[capacityKey] = bookingCount + 1;
                    }
                }
            }

            if (duplicateSpecialistBooking)
            {
                await WriteResponseAsync(context, 409, "You have already booked an appointment for this specialist and doctor on this day.");
                return;
            }

            if (capacityExceeded)
            {
                await WriteResponseAsync(context, 409, "Please book for another doctor. This doctor can attend only 5 patients per day.");
                return;
            }

            var request = new PendingBooking(booking, capacityKey, userDoctorKey);
            try
            {
                BeginInvoke(() =>
                {
                    var rowIndex = bookingsGrid.Rows.Add(booking.FullName, booking.Email, booking.PhoneNumber, booking.Specialist, booking.Hospital, booking.Doctor, booking.Day, booking.Time, "Confirm");
                    bookingsGrid.Rows[rowIndex].Tag = request;
                    SetStatus($"Booking from {booking.FullName} is waiting for confirmation", Color.DarkOrange);
                });

                var decision = await request.Decision.Task;
                await WriteResponseAsync(context, decision.StatusCode, decision.Message);
            }
            catch
            {
                ReleaseBooking(capacityKey, userDoctorKey);
                throw;
            }
        }
        catch (Exception error)
        {
            await WriteResponseAsync(context, 500, error.Message);
        }
    }

    private void ConfirmBooking(object? sender, DataGridViewCellEventArgs eventArgs)
    {
        if (eventArgs.RowIndex < 0 || eventArgs.ColumnIndex != bookingsGrid.Columns["Confirm"]!.Index)
        {
            return;
        }

        var row = bookingsGrid.Rows[eventArgs.RowIndex];
        if (row.Tag is not PendingBooking request || request.Decision.Task.IsCompleted)
        {
            return;
        }

        row.Cells["Confirm"].Value = "Confirmed";
        row.Cells["Confirm"].ReadOnly = true;
        request.Decision.TrySetResult(new BookingDecision(201, "Appointment booked successfully."));
        SetStatus($"Appointment for {request.Booking.FullName} booked successfully", Color.DarkGreen);
    }

    private static string GetCapacityKey(Booking booking)
    {
        return $"{booking.Doctor.Trim()}|{booking.Day.Trim()}";
    }

    private static string GetUserDoctorKey(Booking booking)
    {
        var userKey = string.IsNullOrWhiteSpace(booking.Email) ? booking.FullName : booking.Email;
        return $"{userKey.Trim()}|{booking.Specialist.Trim()}|{booking.Doctor.Trim()}|{booking.Day.Trim()}";
    }

    private void ReleaseBooking(string capacityKey, string userDoctorKey)
    {
        lock (capacityLock)
        {
            dailyUserDoctorBookings.Remove(userDoctorKey);
            if (dailyDoctorBookings.TryGetValue(capacityKey, out var bookingCount) && bookingCount > 1)
            {
                dailyDoctorBookings[capacityKey] = bookingCount - 1;
            }
            else
            {
                dailyDoctorBookings.Remove(capacityKey);
            }
        }
    }

    private static async Task WriteResponseAsync(HttpListenerContext context, int statusCode, string message)
    {
        var bytes = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(new { message }));
        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";
        context.Response.ContentLength64 = bytes.Length;
        await context.Response.OutputStream.WriteAsync(bytes);
        context.Response.Close();
    }

    private void SetStatus(string message, Color color)
    {
        if (InvokeRequired)
        {
            BeginInvoke(() => SetStatus(message, color));
            return;
        }

        statusLabel.Text = message;
        statusLabel.ForeColor = color;
    }

    private sealed class PendingBooking
    {
        public PendingBooking(Booking booking, string capacityKey, string userDoctorKey)
        {
            Booking = booking;
            CapacityKey = capacityKey;
            UserDoctorKey = userDoctorKey;
        }

        public Booking Booking { get; }
        public string CapacityKey { get; }
        public string UserDoctorKey { get; }
        public TaskCompletionSource<BookingDecision> Decision { get; } = new(TaskCreationOptions.RunContinuationsAsynchronously);
    }

    private sealed record BookingDecision(int StatusCode, string Message);
}
