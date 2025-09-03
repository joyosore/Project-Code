// Defining the patterns that will be used for email validation and password validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;

const form = document.querySelector("#create-account");
const createAccountButton = document.querySelector("#create-account-button");
const passwordButton = document.querySelector("#toggle-password-button");
const confirmPasswordButton = document.querySelector("#toggle-confirm-password-button");
const emailError = document.querySelector("#email-error");
const passwordError = document.querySelector("#password-error");
const confirmPasswordError = document.querySelector("#confirm-password-error");
const displayNameError = document.querySelector("#display-name-error");
const internalError = document.querySelector("#internal-error");
const emailField = document.querySelector("#email");
const passwordField = document.querySelector("#password");
const confirmPasswordField = document.querySelector("#confirm-password");
const displayNameField = document.querySelector("#display-name");

// Boolean variables that track which conditions have been met
let isValidEmail = false;
let isValidPassword = false;
let passwordMatch = false;
let isDisplayNameInput = false;

// These boolean variables are used to track whether the user has interacted with the form yet before displaying error messages.
let emailHasInteracted = false;
let passwordHasInteracted = false;
let confirmPasswordHasInteracted = false;
let displayNameHasInteracted = false;

// This function is used to validate the email input and display error messages accordingly.
function emailValidation(){
  if (emailHasInteracted) {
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
}

// This function is used to check whether the password input by the user meets security requirements and display error messages accordingly.
function passwordValidation(){
  if (passwordHasInteracted) {
    if (passwordField.value === "") {
      isValidPassword = false;
      passwordError.textContent = "Password is required.";
    }
    else if (passwordRegex.test(passwordField.value) === false){
      isValidPassword = false;
      passwordError.textContent = "Password must have at least one letter, one number and minimum 8 characters. ";
    } else {
      isValidPassword = true;
      passwordError.textContent = "";
    }
    toggleSubmitButton();
  }
}

// This function is used to check whether the input in the password field is the same as the input in the confirm password field.
function doesPasswordMatch(){
  if (confirmPasswordHasInteracted) {
    if (passwordField.value !== confirmPasswordField.value) {
      passwordMatch = false;
      confirmPasswordError.textContent = "Passwords do not match.";
    } else {
      passwordMatch = true;
      confirmPasswordError.textContent = "";
    }
    toggleSubmitButton();
  }
}

// This function is used to check whether a display name has been input.
function displayNameCheck(){
  if (displayNameHasInteracted) {
    if (displayNameField.value === "") {
      isDisplayNameInput = false;
      displayNameError.textContent = "Please enter a display name.";
    } else {
      isDisplayNameInput = true;
      displayNameError.textContent = "";
    }
    toggleSubmitButton();
    
  }
}

// These functions are used to toggle the visibility of the password when a button is clicked.
function togglePasswordButton() {
  var type = passwordField.type;
  if (type === "password") {
    passwordField.type = "text";
    passwordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-slash-fill" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z"/>
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z"/>
    </svg>`;
  } else {
    passwordField.type = "password";
    passwordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-fill" viewBox="0 0 16 16">
                                        <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                                        <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
                                    </svg>`
  }
}
function toggleConfirmPasswordButton() {
  var type = confirmPasswordField.type;
  if (type === "password") {
    confirmPasswordField.type = "text";
    confirmPasswordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-slash-fill" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z"/>
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z"/>
    </svg>`;
  } else {
    confirmPasswordField.type = "password";
    confirmPasswordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-fill" viewBox="0 0 16 16">
                                        <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                                        <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
                                    </svg>`;
  }

}

// Checks valid inputs have been entered before allowing the user to submit the form.
function toggleSubmitButton(){
  if (isValidEmail && isValidPassword && passwordMatch && isDisplayNameInput) {
    createAccountButton.removeAttribute("disabled");
  } else {
    createAccountButton.setAttribute("disabled", "true");
  }
}



// Adding event listeners
emailField.addEventListener("input", () => {
  emailHasInteracted = true;
  emailValidation();
});
passwordField.addEventListener("input", () => {
  passwordHasInteracted = true;
  passwordValidation();
  doesPasswordMatch();
});
confirmPasswordField.addEventListener("input", () => {
  confirmPasswordHasInteracted = true;
  doesPasswordMatch();
});

displayNameField.addEventListener("input", () => {
  displayNameHasInteracted = true;
  displayNameCheck();
});
passwordButton.addEventListener("click", togglePasswordButton);
confirmPasswordButton.addEventListener("click", toggleConfirmPasswordButton);

// Stores the non-sensitive account details in session storage which can be held in the form in case the user decides to go back during the process.
window.addEventListener("beforeunload", () => {
  sessionStorage.setItem("accountCreationEmail", emailField.value);
  sessionStorage.setItem("accountCreationDisplayName", displayNameField.value);
});

// Clears the temporarily saved inputs on page load if the user specifically reloads the page.
window.addEventListener("load", () => {
  const navigationEntries = performance.getEntriesByType("navigation");
  if (navigationEntries.length > 0) {
      const navigationType = navigationEntries[0].type;

    // Clearing the saved inputs from session storage on reload.
    if (navigationType === "reload") {
      sessionStorage.removeItem("accountCreationEmail");
      sessionStorage.removeItem("accountCreationDisplayName");
      emailField.value = "";
      displayNameField.value = "";
    }
  }
  // This loads the user's previous inputs if the user decides to return to the account creation page during the process to avoid having to re enter too many details.
    if (sessionStorage.accountCreationEmail && sessionStorage.accountCreationDisplayName) {
      emailField.value = sessionStorage.getItem("accountCreationEmail");
      displayNameField.value = sessionStorage.getItem("accountCreationDisplayName");
      emailHasInteracted = true;
      displayNameHasInteracted = true;
      emailValidation();
      displayNameCheck();
    }
});

// Sends data to server for processing once submit.
form.addEventListener("submit", (event) => {
  event.preventDefault(); 
  const email = emailField.value;
  const password = passwordField.value;
  const displayName = displayNameField.value;
  fetch("http://localhost:3000/check_email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: email,
      password: password,
      displayName: displayName
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.message) {
      emailError.textContent = data.message; // Displays error message.
    }
    if (data.redirect) {
      window.location.href = data.redirect; // Redirects user to email verification page.
    }
  })
  .catch(error => {
    console.error(error);
    internalError.textContent = "There was an error processing your request. Please try again later.";
  });
});