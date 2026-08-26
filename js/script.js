function openLogin() {

    window.location.href = "login.html";

}


function openRegister() {

    window.location.href = "register.html";

}

const deviceAccessLink = document.querySelector("#device-access-link");
if (deviceAccessLink) {
    fetch("/api/access-link")
        .then((response) => response.json())
        .then(({ url }) => {
            deviceAccessLink.href = url;
            deviceAccessLink.textContent = url;
        })
        .catch(() => {
            deviceAccessLink.textContent = "Start the app with npm start to get a device link.";
        });
}