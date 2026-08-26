const availabilityBySpecialist = {
    Dermatologist: [["Monday", "09:00 AM - 12:00 PM"], ["Thursday", "02:00 PM - 05:00 PM"]],
    Cardiologist: [["Tuesday", "08:00 AM - 11:00 AM"], ["Friday", "01:00 PM - 04:00 PM"]],
    Pediatrician: [["Monday", "10:00 AM - 01:00 PM"], ["Wednesday", "03:00 PM - 06:00 PM"]],
    Ophthalmologist: [["Tuesday", "09:00 AM - 12:00 PM"], ["Saturday", "10:00 AM - 01:00 PM"]],
    Dentist: [["Wednesday", "08:00 AM - 11:00 AM"], ["Friday", "02:00 PM - 05:00 PM"]],
    Gynecologist: [["Monday", "01:00 PM - 04:00 PM"], ["Thursday", "09:00 AM - 12:00 PM"]],
    Neurologist: [["Tuesday", "02:00 PM - 05:00 PM"], ["Saturday", "08:00 AM - 11:00 AM"]],
    "Otolaryngologist (ENT Specialist)": [["Wednesday", "09:00 AM - 12:00 PM"], ["Friday", "10:00 AM - 01:00 PM"]],
    "General Practitioner": [["Monday", "08:00 AM - 11:00 AM"], ["Thursday", "03:00 PM - 06:00 PM"]]
};

const hospitalDoctorNames = {
    "Aga Khan Hospital": ["Dr. Amina Hassan", "Dr. Neema Joseph", "Dr. Daniel Mushi", "Dr. Rehema Said", "Dr. Grace Peter", "Dr. John Mbise", "Dr. Halima Omar", "Dr. Peter Kimaro", "Dr. Sofia Ally", "Dr. Michael Elias", "Dr. Zainab Ahmed", "Dr. Esther Lucas", "Dr. Ibrahim Hassan", "Dr. Mary James", "Dr. Kelvin George", "Dr. Asha Musa", "Dr. Lucas Emmanuel", "Dr. Fatma Yusuf"],
    "The Nairobi Hospital": ["Dr. Wanjiku Mwangi", "Dr. Akinyi Otieno", "Dr. Kamau Njoroge", "Dr. Zuri Maina", "Dr. Faith Wambui", "Dr. Brian Ochieng", "Dr. Leah Kilonzo", "Dr. Eric Kiptoo", "Dr. Mercy Njeri", "Dr. Allan Kariuki", "Dr. Susan Adhiambo", "Dr. Peter Mutua", "Dr. Ruth Chebet", "Dr. David Onyango", "Dr. Jane Muthoni", "Dr. Kevin Barasa", "Dr. Anne Wekesa", "Dr. Mark Omondi"],
    "Muhimbili National Hospital": ["Dr. Salma Juma", "Dr. Hassan Ali", "Dr. Baraka Mrema", "Dr. Joyce Mwakaleli", "Dr. Patrick Sanga", "Dr. Hawa Said", "Dr. Rehema Kweka", "Dr. Emmanuel Magesa", "Dr. Agnes Mushi", "Dr. Robert Mollel", "Dr. Khadija Omar", "Dr. Stephen Paulo", "Dr. Anna Mtei", "Dr. Joseph Mlay", "Dr. Sofia Msuya", "Dr. Charles Massawe", "Dr. Beatrice Kato", "Dr. Leonard John"],
    "TMJ Hospital": ["Dr. Asha Mollel", "Dr. Nuru Bakari", "Dr. Kelvin Mushi", "Dr. Tunu Juma", "Dr. Esther Mrema", "Dr. George Massawe", "Dr. Neema Kileo", "Dr. Omari Said", "Dr. Rose Mhando", "Dr. Victor Lema", "Dr. Yasmin Ali", "Dr. Simon Peter", "Dr. Zawadi Msuya", "Dr. Amos Joseph", "Dr. Clara Magesa", "Dr. Hamisi Kweka", "Dr. Lydia Paul", "Dr. Musa Ibrahim"],
    "Bochi Hospital": ["Dr. Diana Mushi", "Dr. Elias John", "Dr. Faraja Paulo", "Dr. Gloria Mrema", "Dr. Harun Juma", "Dr. Irene Said", "Dr. James Kileo", "Dr. Khadija Mushi", "Dr. Lucy Mtei", "Dr. Martin Mlay", "Dr. Nadia Omar", "Dr. Oscar Magesa", "Dr. Paula Kweka", "Dr. Richard Sanga", "Dr. Stella Mollel", "Dr. Thomas Msuya", "Dr. Upendo Ali", "Dr. William Massawe"],
    "Mloganzila Hospital": ["Dr. Amani Kato", "Dr. Bahati Joseph", "Dr. Celestine Mushi", "Dr. Daudi Mrema", "Dr. Eliza Magesa", "Dr. Fred Mlay", "Dr. Godwin Kweka", "Dr. Helena Paulo", "Dr. Isaya Sanga", "Dr. Jamila Omar", "Dr. Keren Said", "Dr. Lucas Msuya", "Dr. Maria Mollel", "Dr. Noel Juma", "Dr. Olivia Mtei", "Dr. Paul Mushi", "Dr. Queen Kato", "Dr. Richard Ali"]
};

const doctorsByHospital = Object.fromEntries(
    Object.entries(hospitalDoctorNames).map(([hospitalName, names]) => [
        hospitalName,
        Object.fromEntries(
            Object.entries(availabilityBySpecialist).map(([specialistName, availability], specialistIndex) => [
                specialistName,
                availability.map(([day, time], slotIndex) => [names[specialistIndex * 2 + slotIndex], day, time])
            ])
        )
    ])
);

const query = new URLSearchParams(window.location.search);
const specialist = query.get("specialist") || "General Practitioner";
const hospital = query.get("hospital") || "Selected hospital";
const hospitalDoctors = doctorsByHospital[hospital] || doctorsByHospital["Aga Khan Hospital"];
const doctors = hospitalDoctors[specialist] || hospitalDoctors["General Practitioner"];
const doctorList = document.querySelector("#doctor-list");
const doctorForm = document.querySelector("#doctor-form");
const selectedDoctor = document.querySelector("#selected-doctor");
const continueButton = document.querySelector("#doctor-continue");

document.querySelector("#booking-context").textContent = `${specialist} at ${hospital}`;
document.querySelector("#doctor-back").href = `hospitals.html?specialist=${encodeURIComponent(specialist)}`;

doctorList.innerHTML = doctors.map(([name, day, time], index) => `
    <label class="doctor-option">
        <input type="radio" name="doctor-slot" value="${index}">
        <span class="doctor-details">
            <strong>${name}</strong>
            <span>${day}</span>
            <span>${time}</span>
        </span>
    </label>
`).join("");

function updateDoctorSelection() {
    const chosenInput = document.querySelector('input[name="doctor-slot"]:checked');
    if (!chosenInput) {
        selectedDoctor.textContent = "Selected appointment: None";
        continueButton.disabled = true;
        return;
    }

    const [name, day, time] = doctors[Number(chosenInput.value)];
    selectedDoctor.textContent = `Selected appointment: ${name}, ${day}, ${time}`;
    continueButton.disabled = false;
}

doctorList.addEventListener("change", updateDoctorSelection);

doctorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const chosenInput = document.querySelector('input[name="doctor-slot"]:checked');
    if (!chosenInput) return;

    const [name, day, time] = doctors[Number(chosenInput.value)];
    const bookingPage = new URL("booking.html", window.location.href);
    bookingPage.searchParams.set("specialist", specialist);
    bookingPage.searchParams.set("hospital", hospital);
    bookingPage.searchParams.set("doctor", name);
    bookingPage.searchParams.set("day", day);
    bookingPage.searchParams.set("time", time);
    window.location.href = bookingPage.href;
});