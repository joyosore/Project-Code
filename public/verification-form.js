const codeField = document.querySelector("#verification-code");
const emailField = document.querySelector("#email");
const verifyButton = document.querySelector("#verify-button");
const form = document.querySelector("#verify-form");
const verificationError = document.querySelector("#verification-error");
const sentTo = document.querySelector("#users-email");
const modal = document.querySelector("#info-modal");
const modalCloseButton = document.querySelector("#modal-close-button"); 
const modalXButton = document.querySelector("#modal-close-x");

let sixDigits = false;

// This function is used to show the success message pop-up when the user has successfully submitted the password reset request.
function showModal() {
    const modalInstance = new bootstrap.Modal(modal);
    modalInstance.show(); // Shows the modal.
}

// This function only allows the form to be submit once a 6-digit code has been input.
function toggleVerifyButton() {
    if (sixDigits) {
        verifyButton.removeAttribute("disabled");
    } else {
        verifyButton.setAttribute("disabled", "true");
    }
}

// This function validates the code input and prevents the entry on non-numerical input.
function codeValidation() {
    codeField.value = codeField.value.replace(/\D/g, ''); // Removes non-numerical input.
    if ((codeField.value).length < 6) {
        sixDigits = false;
        toggleVerifyButton();
    } else if ((codeField.value).length === 6) {
        sixDigits = true;
        toggleVerifyButton();
    } else {
        sixDigits = false;
        toggleVerifyButton();
    }
}

// EVENT LISTENERS
codeField.addEventListener("input", codeValidation); 
document.addEventListener("DOMContentLoaded", () => {
    // Extracts email from URL and enter it into hidden email field so it can be retrieved again and sent with request.
    const params = new URLSearchParams(window.location.search);
    const userEmail = params.get('email'); 
        emailField.value = userEmail; 
        sentTo.innerHTML = `<strong>${userEmail}</strong>`;
    }
);

// Sends data to server for processing once submit.
form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = emailField.value;
    const code = codeField.value;
    fetch("http://localhost:3000/verify_otp", {
        method: "POST",
        headers: {
            "Content-Type": "application/json" 
        },
        body: JSON.stringify({ 
            email: email,
            code: code,
            process: "newUser"
        }),
    })
    .then (response => response.json())
    .then (data => {
        if (data.success) {
            showModal(); 
        }
        else {
            verificationError.textContent = data.message;
        }
    })
    .catch(error => {
        console.error(error);
        verificationError.textContent = "There was an error processing your request. Please try again later."
    });
});

modalCloseButton.addEventListener("click", () => {
    window.location.href = "./index.html"
  })
  modalXButton.addEventListener("click", () => {
    window.location.href = "./index.html"
  })