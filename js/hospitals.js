const hospitalForm = document.querySelector("#hospital-form");
const hospitalInputs = [...document.querySelectorAll('input[name="hospital"]')];
const selectedHospital = document.querySelector("#selected-hospital");
const continueButton = document.querySelector("#continue-button");

function updateHospitalSelection() {
    const chosenInput = hospitalInputs.find((input) => input.checked);
    const chosenHospital = chosenInput ? chosenInput.value : "None";
    selectedHospital.textContent = `Selected hospital: ${chosenHospital}`;
    continueButton.disabled = !chosenInput;
}

hospitalInputs.forEach((input) => {
    input.addEventListener("change", () => {
        if (input.checked) {
            hospitalInputs.forEach((otherInput) => {
                if (otherInput !== input) otherInput.checked = false;
            });
        }
        updateHospitalSelection();
    });
});

hospitalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const chosenInput = hospitalInputs.find((input) => input.checked);
    if (!chosenInput) return;

    const specialist = new URLSearchParams(window.location.search).get("specialist") || "specialist";
    const doctorPage = new URL("doctors.html", window.location.href);
    doctorPage.searchParams.set("specialist", specialist);
    doctorPage.searchParams.set("hospital", chosenInput.value);
    window.location.href = doctorPage.href;
});