// Pattern that will be used to check whether the user has entered a valid email address.
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Storing HTML elements in consts so they are easier to access.
const form = document.querySelector("#login");
const emailField = document.querySelector("#email");
const passwordField = document.querySelector("#password");
const passwordButton = document.querySelector("#toggle-password-button");
const loginButton = document.querySelector("#login-button");
const emailError = document.querySelector("#email-error");
const loginError = document.querySelector("#login-error");
const passwordError = document.querySelector("#password-error");

// Conditions that will control whether the login button can be clicked or not.
let isValidEmail = false;
let passwordNotEmpty = false;

// This function checks the user has entered a valid email input and returns an error message if not.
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
    toggleLoginButton(); 
  
}

// This function checks whether the password field is empty and returns an error message if so.
function passwordValidation() {
    if (passwordField.value === "") {
        passwordNotEmpty = false;
        passwordError.textContent = "Password required.";
    } else {
        passwordNotEmpty = true;
        passwordError.textContent = "";
    }
    toggleLoginButton();

}

// This function checks whether valid inputs have been entered before allowing the login form to be submit.
function toggleLoginButton() {
    if (isValidEmail && passwordNotEmpty) {
      loginButton.removeAttribute("disabled");
    } else {
      loginButton.setAttribute("disabled", "true");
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
    passwordButton.textContent = "Hi";
    passwordButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-fill" viewBox="0 0 16 16">
                                        <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                                        <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
                                    </svg>`
  }
}

// EVENT LISTENERS
emailField.addEventListener("input", emailValidation);
passwordButton.addEventListener("click", togglePasswordButton);
passwordField.addEventListener("input", passwordValidation);
form.addEventListener("input", () => {    // Clears login error message on input.
  loginError.textContent = "";
});
// This event listener will be used to handle the login attempt and sends the data to the '/login' endpoint on the server side.
form.addEventListener("submit", async (event) => {
  event.preventDefault(); 
  const email = emailField.value;
  const password = passwordField.value;
  try {
      const response = await fetch("http://localhost:3000/login", {
          method: "POST",
          headers: {
              "Content-Type": "application/json"
          },
          body: JSON.stringify({
              email: email,
              password: password
          })
      });
      const data = await response.json();
      if (data.message) {
          loginError.textContent = data.message;
      }
      if (data.userID) {
        sessionStorage.setItem("userID", data.userID);
        console.log("userID has been stored succesfully");
      } 
      if (data.redirect) {
        window.location.href = data.redirect;
      }
  } catch (error) {
      console.error(error);
  }
});

window.onload = () => {
  sessionStorage.removeItem("accountCreationEmail");
  sessionStorage.removeItem("accountCreationDisplayName");
}