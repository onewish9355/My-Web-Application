const form = document.querySelector("form");
const message = document.querySelector("#form-message");
const submitButton = document.querySelector("#submit-button");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    submitButton.disabled = true;

    const formData = Object.fromEntries(new FormData(form));
    const isRegister = form.id === "register-form";

    if (isRegister && formData.password !== formData.confirmPassword) {
        message.textContent = "Passwords do not match.";
        submitButton.disabled = false;
        return;
    }

    try {
        const response = await fetch(`/api/${isRegister ? "register" : "login"}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });
        const result = await response.json();

        if (!response.ok) throw new Error(result.error);
        if (isRegister) {
            alert(result.message);
            window.location.href = "login.html";
        } else {
            sessionStorage.setItem("msad-user", JSON.stringify(result.user));
            message.textContent = result.message;
            window.location.href = "specialists.html";
        }
    } catch (error) {
        message.textContent = error.message || "Unable to connect to the server.";
    } finally {
        submitButton.disabled = false;
    }
});