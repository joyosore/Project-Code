// This pattern will be used to check the password input meets security requirements.
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;

const form = document.querySelector("#reset-password");
const newPasswordField = document.querySelector("#new-password");
const confirmNewPasswordField = document.querySelector("#confirm-new-password");
const newPasswordButton = document.querySelector("#toggle-password-button");
const confirmPasswordButton = document.querySelector("#toggle-confirm-password-button");
const submitButton = document.querySelector("#submit-button");
const passwordError = document.querySelector("#password-error");
const confirmPasswordError = document.querySelector("#confirm-password-error");
const passwordResetError = document.querySelector("#passwordreset-error");

let isValidPassword = false;
let passwordMatch = false;

// This function is used to check whether the password input by the user meets security requirements and display error messages accordingly.
function passwordValidation(){
    if (newPasswordField.value === "") {
      isValidPassword = false;
      passwordError.textContent = "Password is required";
      
    }
    else if (passwordRegex.test(newPasswordField.value) === false){
      isValidPassword = false;
      passwordError.textContent = "Password must have at least one letter, one number and minimum 8 characters. ";
  
    } else {
      isValidPassword = true;
      passwordError.textContent = "";
    }
    toggleSubmitButton();
  }
  
// This function is used to check whether the input in the password field is the same as the input in the confirm password field.
function doesPasswordMatch(){
  if (newPasswordField.value !== confirmNewPasswordField.value) {
    passwordMatch = false;
    confirmPasswordError.textContent = "Passwords do not match.";
  
  } else {
    passwordMatch = true;
    confirmPasswordError.textContent = "";
  }
  toggleSubmitButton();
}

// This function checks whether valid inputs have been entered before the user can submit the form.
function toggleSubmitButton(){
  if (isValidPassword && passwordMatch) {
    submitButton.removeAttribute("disabled");
  } else {
    submitButton.setAttribute("disabled", "true");
  }
}


// These functions are used to toggle the visibility of the password when a button is clicked.
function togglePasswordButton() {
  var type = newPasswordField.type;
  if (type === "password") {
    newPasswordField.type = "text";
    newPasswordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-slash-fill" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z"/>
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z"/>
    </svg>`;
  } else {
    newPasswordField.type = "password";
    newPasswordButton.textContent = "Hi";
    newPasswordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-fill" viewBox="0 0 16 16">
                                        <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                                        <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
                                    </svg>`
  }
}

// These functions are used to toggle the visibility of the password when a button is clicked.
function toggleConfirmPasswordButton() {
  var type = confirmNewPasswordField.type;
  if (type === "password") {
    confirmNewPasswordField.type = "text";
    confirmPasswordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-slash-fill" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z"/>
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z"/>
    </svg>`;
  } else {
    confirmNewPasswordField.type = "password";
    confirmPasswordButton.textContent = "Hi";
    confirmPasswordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-fill" viewBox="0 0 16 16">
                                        <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                                        <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
                                    </svg>`
  }
}
// Retrieves the token from the URL to send in the request body.
function getTokenFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get("token");
}

// EVENT LISTENERS
newPasswordField.addEventListener("input", passwordValidation);
confirmNewPasswordField.addEventListener("input", doesPasswordMatch);
newPasswordButton.addEventListener("click", togglePasswordButton);
confirmPasswordButton.addEventListener("click", toggleConfirmPasswordButton);

// Sends the data to the server.
form.addEventListener("submit", (event) => {
    event.preventDefault(); 
    const newPassword = newPasswordField.value;
    const token = getTokenFromURL();
    fetch("http://localhost:3000/reset-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        token: token,
        newPassword: newPassword
      })
    })
    .then(response => response.json())
    .then(data => {
      if (data.message) {
        passwordResetError.textContent = data.message;
      }
      if (data.redirect) {
        window.location.href = data.redirect
      }
    })
    .catch(error => {
      console.error(error);
    })
});