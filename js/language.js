const translations = {
    en: {
        languageLabel: "Language",
        welcome: "Welcome to",
        appName: "MEDICAL SPECIALIST APPOINTMENT DESK (MSAD)",
        login: "Login",
        loginPrompt: "If you Already registered then Login",
        register: "Register",
        deviceAccessTitle: "Test on another device",
        deviceAccessText: "Use this link on a phone, tablet, or computer connected to the same Wi-Fi.",
        deviceAccessLoading: "Preparing access link...",
        phoneNumber: "Phone Number",
        phonePlaceholder: "Enter phone number",
        password: "Password",
        passwordPlaceholder: "Enter password",
        fullName: "Full Name",
        fullNamePlaceholder: "Enter full name",
        email: "Email",
        emailPlaceholder: "Enter email",
        createPasswordPlaceholder: "Create password",
        confirmPassword: "Confirm Password",
        confirmPasswordPlaceholder: "Confirm password",
        backHome: "Back to home",
        specialistsTitle: "Choose a specialist",
        specialistsSubtitle: "Find the right medical specialist for your needs.",
        skinSpecialist: "Dermatologist",
        heartSpecialist: "Cardiologist",
        childSpecialist: "Pediatrician",
        eyeSpecialist: "Ophthalmologist",
        dentalSpecialist: "Dentist",
        gynecologist: "Gynecologist",
        neurologist: "Neurologist",
        entSpecialist: "Otolaryngologist (ENT Specialist)",
        generalSpecialist: "General Practitioner",
        hospitalsTitle: "Choose a hospital",
        hospitalsSubtitle: "Select a hospital for your specialist appointment.",
        selectedHospital: "Selected hospital: None",
        continueButton: "Continue",
        hospitalBack: "Back to specialists",
        cityHospital: "Dar es Salaam",
        centralHospital: "Nairobi",
        muhimbiliHospital: "Dar es Salaam",
        doctorBack: "Back to hospitals",
        doctorsTitle: "Choose a doctor",
        doctorsSubtitle: "Review available doctors and choose a time that works for you.",
        selectedDoctor: "Selected appointment: None",
        bookAppointment: "Book appointment",
        bookingTitle: "Booking details",
        bookingSubtitle: "Review your appointment information before attending.",
        bookingBack: "Back to doctors",
        bookingName: "Name",
        bookingEmail: "Email",
        bookingPhone: "Phone number",
        bookingSpecialist: "Specialist category",
        bookingHospital: "Hospital",
        bookingDoctor: "Doctor",
        bookingDay: "Available day",
        bookingTime: "Available time",
        bookingConfirmed: "Appointment details selected",
        bookingOk: "OK"
    },
    sw: {
        languageLabel: "Lugha",
        welcome: "Karibu kwenye",
        appName: "MFUMO WA MIADI YA MADAKTARI BINGWA (MSAD)",
        login: "Ingia",
        loginPrompt: "Ikiwa tayari umejisajili, ingia",
        register: "Jisajili",
        deviceAccessTitle: "Jaribu kwenye kifaa kingine",
        deviceAccessText: "Tumia kiungo hiki kwenye simu, tableti au kompyuta iliyounganishwa kwenye Wi-Fi hiyo hiyo.",
        deviceAccessLoading: "Inaandaa kiungo cha kufikia...",
        phoneNumber: "Nambari ya Simu",
        phonePlaceholder: "Ingiza nambari ya simu",
        password: "Nenosiri",
        passwordPlaceholder: "Ingiza nenosiri",
        fullName: "Jina Kamili",
        fullNamePlaceholder: "Ingiza jina kamili",
        email: "Barua pepe",
        emailPlaceholder: "Ingiza barua pepe",
        createPasswordPlaceholder: "Tengeneza nenosiri",
        confirmPassword: "Thibitisha Nenosiri",
        confirmPasswordPlaceholder: "Thibitisha nenosiri",
        backHome: "Rudi mwanzo",
        specialistsTitle: "Chagua mtaalamu",
        specialistsSubtitle: "Pata mtaalamu sahihi wa afya kwa mahitaji yako.",
        skinSpecialist: "Daktari wa Ngozi",
        heartSpecialist: "Daktari wa Moyo",
        childSpecialist: "Daktari wa Watoto",
        eyeSpecialist: "Daktari wa Macho",
        dentalSpecialist: "Daktari wa Meno",
        gynecologist: "Daktari wa Magonjwa ya Wanawake",
        neurologist: "Daktari wa Mfumo wa Neva",
        entSpecialist: "Daktari wa Masikio, Pua na Koo (ENT)",
        generalSpecialist: "Daktari wa Jumla",
        hospitalsTitle: "Chagua hospitali",
        hospitalsSubtitle: "Chagua hospitali kwa miadi yako ya mtaalamu.",
        selectedHospital: "Hospitali iliyochaguliwa: Hakuna",
        continueButton: "Endelea",
        hospitalBack: "Rudi kwa wataalamu",
        cityHospital: "Dar es Salaam",
        centralHospital: "Nairobi",
        muhimbiliHospital: "Dar es Salaam",
        doctorBack: "Rudi kwa hospitali",
        doctorsTitle: "Chagua daktari",
        doctorsSubtitle: "Kagua madaktari waliopo na uchague muda unaokufaa.",
        selectedDoctor: "Miadi iliyochaguliwa: Hakuna",
        bookAppointment: "Weka miadi",
        bookingTitle: "Maelezo ya miadi",
        bookingSubtitle: "Kagua maelezo ya miadi yako kabla ya kuhudhuria.",
        bookingBack: "Rudi kwa madaktari",
        bookingName: "Jina",
        bookingEmail: "Barua pepe",
        bookingPhone: "Nambari ya simu",
        bookingSpecialist: "Aina ya mtaalamu",
        bookingHospital: "Hospitali",
        bookingDoctor: "Daktari",
        bookingDay: "Siku inayopatikana",
        bookingTime: "Muda unaopatikana",
        bookingConfirmed: "Maelezo ya miadi yamechaguliwa",
        bookingOk: "Sawa"
    }
};

function applyLanguage(language) {
    const selectedTranslations = translations[language] || translations.en;
    document.documentElement.lang = language === "sw" ? "sw" : "en";

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        element.textContent = selectedTranslations[element.dataset.i18n];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
        element.placeholder = selectedTranslations[element.dataset.i18nPlaceholder];
    });

    const languageSelect = document.querySelector("#language-select");
    if (languageSelect) languageSelect.value = language;
}

const savedLanguage = localStorage.getItem("msad-language") || "en";
applyLanguage(savedLanguage);

document.querySelector("#language-select").addEventListener("change", (event) => {
    localStorage.setItem("msad-language", event.target.value);
    applyLanguage(event.target.value);
});