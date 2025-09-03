// Pattern that will be used to check whether the user has entered a valid email address.
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const form = document.querySelector("#forgot-password");
const emailField = document.querySelector("#email");
const emailError = document.querySelector("#email-error");
const submitButton = document.querySelector("#submit-button");
const modal = document.querySelector("#info-modal");
const modalMessage = document.querySelector("#modal-message");
const modalCloseButton = document.querySelector("#modal-close");
const modalXButton = document.querySelector("#modal-close-x");

// Condition used to check if user has input a valid email address.
let isValidEmail = false;

function emailValidation() {
    if (emailField.value === "") {
      isValidEmail = false;
      emailError.textContent = "Email is required.";
    }
    else if (emailRegex.test(emailField.value) === false) {
      isValidEmail = false;
      emailError.textContent = "Please enter a valid email address.";
    } else {
      isValidEmail = true;
      emailError.textContent = "";
    }
    toggleSubmitButton(); 
  
}

// This function checks whether valid inputs have been entered before allowing the form to be submit.
function toggleSubmitButton() {
    if (isValidEmail) {
      submitButton.removeAttribute("disabled");
    } else {
      submitButton.setAttribute("disabled", "true");
    }
}

// This function is used to show the success message pop-up when the user has successfully submitted the password reset request.
function showModal(message) {
  modalMessage.innerHTML = message; 
  const modalInstance = new bootstrap.Modal(modal); 
  modalInstance.show(); 
}

// Adding event listeners
emailField.addEventListener("input", emailValidation);
form.addEventListener("submit", (event) => {
    event.preventDefault(); 
    console.log("triggered")
    const email = emailField.value;
    fetch("http://localhost:3000/forgot-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: email
        })
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showModal(`If an account with the email <strong>'${email}'</strong> exists, a password reset link will be sent shortly. You can close this pop-up to return to the home page.`); // Shows the success message pop-up.
      }
    })
    .catch(error => {
      console.error(error);
    })
    
});

modalCloseButton.addEventListener("click", () => {
  window.location.href = "./index.html"
})
modalXButton.addEventListener("click", () => {
  window.location.href = "./index.html"
})