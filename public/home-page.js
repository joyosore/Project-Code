// HTML elements stored in constants.
const welcomeMessage = document.querySelector("#welcome-message");
const logoutButton = document.querySelector("#logout");
const loginButton = document.querySelector("#login");
const createAccountButton = document.querySelector("#create-account");
const manageFormsButton = document.querySelector("#manage-forms");
const manageAccountButton = document.querySelector("#manage-account"); 
const codeEntryField = document.querySelector("#code-entry");
const submitCodeButton = document.querySelector(".submit-code");
const codeErrorMessage = document.querySelector("#code-error");
const modal = document.querySelector("#info-modal");
const modalMessage = document.querySelector("#modal-message");
const modalCancelButton = document.querySelector("#modal-cancel");
const modalConfirmButton = document.querySelector("#modal-confirm");
const modalCloseButton = document.querySelector("#modal-close");
const accountMenu = document.querySelector("#account-menu");
const userName = document.querySelector("#user-name");
// Obtain the userID from session.
const userID = sessionStorage.getItem("userID");

// Function to display appropriate welcome message based on the user's display name.
window.onload = function() {
  if (userID) { // If the user is logged in.
    const url = new URL('/getDisplayName', 'http://localhost:3000');
    url.searchParams.set("userID", userID);
    logoutButton.removeAttribute("hidden");
    createAccountButton.setAttribute("hidden", "true");
    loginButton.setAttribute("hidden","true");
    manageFormsButton.removeAttribute("hidden");
    manageAccountButton.removeAttribute("hidden"); 
    accountMenu.removeAttribute("hidden");

    fetch(url)
      .then(response => response.json())
      .then(data => {
        // Renders the user's display name on the home page
        welcomeMessage.textContent = "Welcome, " + data.displayName;
        userName.textContent = data.displayName;
      })
      .catch(error => console.error(error));
  } else { // Displays general welcome message if user isn't logged in.
    console.error("No user ID found in session storage");
    welcomeMessage.textContent = "Welcome, Guest"
    logoutButton.setAttribute("hidden", "true"); // Hides the log out button if  user isn't logged in.
    createAccountButton.removeAttribute("hidden");
    manageFormsButton.setAttribute("hidden", "true");
    manageAccountButton.setAttribute("hidden", "true");
    accountMenu.setAttribute("hidden", "true");
  }
  // Checks when the page is loaded to render any success messages when a user is redirected to the page (e.g. after account deletion).
  const successMessage = sessionStorage.getItem("successMessage");
  if (successMessage) {
      showModal(successMessage, null, "success");
      sessionStorage.removeItem("successMessage");
  }
  // Clears any account creation data from session storage.
  sessionStorage.removeItem("accountCreationEmail");
  sessionStorage.removeItem("accountCreationDisplayName");
  console.log(sessionStorage);
}

let sixDigits = false; // Tracks whether a 6 digit code has been entered in the input box.

// This function validates the code input before it can be submit.
function codeValidation() {
  codeEntryField.value = codeEntryField.value.replace(/\D/g, ''); // Prevents non-numerical input.
  if ((codeEntryField.value).length < 6) {
      sixDigits = false;
      toggleSubmitCodeButton();
  } else if ((codeEntryField.value).length === 6) {
      sixDigits = true;
      toggleSubmitCodeButton();
  } else {
      sixDigits = false;
      toggleSubmitCodeButton();
  }
}

// This function enables the submit code button to be pressed once the 6 digit condition has been met.
function toggleSubmitCodeButton() {
  if (sixDigits) {
      submitCodeButton.removeAttribute("disabled"); // Enables the submit code button.
  } else {
      submitCodeButton.setAttribute("disabled", "true"); // Disables the submit code button.
  }
}

// This function is responsible for displaying any information or confirmation pop-ups to the user.
function showModal(message, onConfirm, type) {
  modalMessage.innerHTML  = message;  // Sets the message to be displayed in the pop-up.
  const modalInstance = new bootstrap.Modal(modal);
  modalInstance.show();
  // Resetting any hidden button visibility.
  modalConfirmButton.removeAttribute("hidden");
  modalCancelButton.removeAttribute("hidden");
  // Hides the confirm and cancel button if it is a success/error/info message.
  if (type === "success" || type === "error" || type === "info") {
      modalConfirmButton.setAttribute("hidden", "true"); 
      modalCancelButton.setAttribute("hidden", "true");
  }
  modalConfirmButton.addEventListener("click", () => { // Executes the action passed to the function on confirmation.
      if (onConfirm) {
          onConfirm();
      }
      modalInstance.hide();
  });
  modalCancelButton.addEventListener("click", () => {
      modalInstance.hide();
  })
  modalCloseButton.addEventListener("click", () => {
      modalInstance.hide();
  })
}

// EVENT LISTENERS
logoutButton.addEventListener("click", function() {
    sessionStorage.clear(); // Clears  the user's session storage when they log out.
    window.location.href = "./index.html"; // Reloads the home page after logging out.
})
// Event listener for the code field to validate the input.
codeEntryField.addEventListener("input", codeValidation);

// Event listener for the submit code button to send the code to the server for verification.
submitCodeButton.addEventListener("click", () => {
  const code = codeEntryField.value;
  fetch("http://localhost:3000/check_form_code" , {
    method: "POST",
    headers: {
      'Content-Type' : 'application/json'
    },
    body: JSON.stringify({code: code})
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      sessionStorage.setItem("Form Details", JSON.stringify(data.formDetails)); // Temporarily stores the form details in session storage to be extracted and rendered on the form display page.
      window.location.href = "./form-display.html"; // Redirects to form display page.
    } else {
      codeErrorMessage.textContent = data.message; // Displays error message from the server.
    }
  })
  .catch(error => {
    console.error('Error:', error);
    codeErrorMessage.textContent = "❗An error occured, please try again later."
  })
})
