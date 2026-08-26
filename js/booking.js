const bookingQuery = new URLSearchParams(window.location.search);
const bookingDetails = {
    specialist: bookingQuery.get("specialist") || "Not provided",
    hospital: bookingQuery.get("hospital") || "Not provided",
    doctor: bookingQuery.get("doctor") || "Not provided",
    day: bookingQuery.get("day") || "Not provided",
    time: bookingQuery.get("time") || "Not provided"
};
const bookingButton = document.querySelector("#booking-ok");
const bookingMessage = document.querySelector("#booking-message");

document.querySelector("#booking-specialist").textContent = bookingDetails.specialist;
document.querySelector("#booking-hospital").textContent = bookingDetails.hospital;
document.querySelector("#booking-doctor").textContent = bookingDetails.doctor;
document.querySelector("#booking-day").textContent = bookingDetails.day;
document.querySelector("#booking-time").textContent = bookingDetails.time;
document.querySelector("#booking-back").href = `doctors.html?specialist=${encodeURIComponent(bookingDetails.specialist)}&hospital=${encodeURIComponent(bookingDetails.hospital)}`;

async function loadUserDetails() {
    try {
        const response = await fetch("/api/me");
        if (!response.ok) throw new Error("Not authenticated");
        const user = await response.json();
        sessionStorage.setItem("msad-user", JSON.stringify(user));
        document.querySelector("#booking-name").textContent = user.fullName;
        document.querySelector("#booking-email").textContent = user.email;
        document.querySelector("#booking-phone").textContent = user.phoneNumber;
    } catch (error) {
        const savedUser = JSON.parse(sessionStorage.getItem("msad-user") || "null");
        const profile = savedUser || { fullName: "Please log in", email: "Please log in", phoneNumber: "Please log in" };
        document.querySelector("#booking-name").textContent = profile.fullName;
        document.querySelector("#booking-email").textContent = profile.email;
        document.querySelector("#booking-phone").textContent = profile.phoneNumber;
    }
}

loadUserDetails();

bookingButton.addEventListener("click", async () => {
    bookingButton.disabled = true;
    bookingMessage.textContent = "";

    try {
        const response = await fetch("/api/hospital-bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bookingDetails)
        });
        const result = await response.json();
        if (!response.ok) {
            if (response.status === 409) alert(result.error);
            throw new Error(result.error);
        }

        sessionStorage.setItem("msad-success-message", result.message || "Appointment booked successfully.");
        window.location.href = "success.html";
    } catch (error) {
        bookingMessage.textContent = error.message || "Unable to send booking.";
        bookingButton.disabled = false;
    }
});