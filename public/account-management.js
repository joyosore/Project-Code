const currentEmailField = document.querySelector("#current-email");
const newEmailField = document.querySelector("#new-email");
const emailError = document.querySelector("#email-error");
const changeEmailButton = document.querySelector("#change-email-button");

const currentPasswordField = document.querySelector("#current-password");
const currentPasswordError = document.querySelector("#current-password-error");
const newPasswordField = document.querySelector("#new-password");
const newPasswordError = document.querySelector("#new-password-error");
const confirmPasswordField = document.querySelector("#confirm-password");
const confirmPasswordError = document.querySelector("#confirm-password-error");
const changePasswordButton = document.querySelector("#change-password-button");

const currentDisplayNameField = document.querySelector("#current-display-name");
const newDisplayNameField = document.querySelector("#new-display-name");
const newDisplayNameError = document.querySelector("#display-name-error");
const changeDisplayNameButton = document.querySelector("#change-display-name-button");

const deleteAccountButton = document.querySelector("#delete-account-button");

const toggleCurrentPasswordButton = document.querySelector("#toggle-current-password-button");
const toggleNewPasswordButton = document.querySelector("#toggle-new-password-button");
const toggleConfirmPasswordButton = document.querySelector("#toggle-confirm-password-button");

const modal = document.querySelector("#info-modal");
const modalMessage = document.querySelector("#modal-message");
const modalCancelButton = document.querySelector("#modal-cancel");
const modalConfirmButton = document.querySelector("#modal-confirm");
const modalCloseButton = document.querySelector("#modal-close");

const verificationModal = document.querySelector("#verification-code-modal");
const verificationLabel = document.querySelector("#verification-code-label");
const verificationCodeField = document.querySelector("#verification-code");
const submitVerificationCodeButton = document.querySelector("#submit-verification-code");
const verificationError = document.querySelector("#verification-error");
const verificationModalCloseButton = document.querySelector("#verification-modal-close");

const accountMenu = document.querySelector("#account-menu");
const userName = document.querySelector("#user-name");
const logoutButton = document.querySelector("#logout");
const loginButton = document.querySelector("#login");
const createAccountButton = document.querySelector("#create-account");

// Pattern that will be used to check whether the user has entered a valid email address.
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Pattern that will be used to check whether the user has entered a password meeting security requirements.
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;

// Flags to check whether the user has entered valid inputs for the various fields.
let isValidEmail = false; 
let isValidNewPassword = false; 
let isValidCurrentPassword = false; 
let passwordMatch = false; 
let validChangePasswordForm = false; 
let isDisplayNameInput = false;
let sixDigits = false;
let confirmPasswordHasInteracted = false; // Tracks whether user has interacted with the confirm password field.
// Retrieves the user's ID.
const userID = sessionStorage.getItem("userID");

// Used to populate current email and current display name fields when page loaded.
document.addEventListener("DOMContentLoaded", () => {
    // Checks for any success messages from previous processes to render to the user.
    const emailChangeSuccess = sessionStorage.getItem("emailChangeSuccess");
    const displayNameChangeSuccess = sessionStorage.getItem("displayNameChangeSuccess");
    if (emailChangeSuccess) {
        showModal("Your email has been changed successfully!", null, "success");
        // Remove the flag from session storage.
        sessionStorage.removeItem("emailChangeSuccess");
    }
    if (displayNameChangeSuccess) {
        showModal("Your display name has been changed successfully!", null, "success");
        // Remove the flag from session storage.
        sessionStorage.removeItem("displayNameChangeSuccess");
    }
    // Retrieves the user's display name and populates the current display name field.
    fetch(`http://localhost:3000/getDisplayName?userID=${userID}`)
        .then(response => response.json())
        .then(data => {
            if (data.displayName) {
                currentDisplayNameField.value = data.displayName;
                userName.textContent = data.displayName;
            } else {
                console.error("No display name found for user.");
                currentDisplayNameField.value = "undefined"; // Sets field to 'undefined' if error occurs.
            }
        })
        .catch(error => {
            console.error("Error fetching display name:", error);
        });
    // Retrieves the user's email and populates the current email field.
    fetch(`http://localhost:3000/getUserEmail?userID=${userID}`)
        .then(response => response.json())
        .then(data => {
            if (data.userEmail) {
                currentEmailField.value = data.userEmail;
            } else {
                console.error("No email found for user.");
                currentEmailField.value = "undefined";
            }
        })
        .catch(error => {
            console.error("Error fetching email:", error);
            currentEmailField.value = "undefined"; // Sets field to undefined if error occurs.
        })
        if (userID) {
            createAccountButton.setAttribute("hidden", "true");
            loginButton.setAttribute("hidden","true");
        }
}) 


// Function used to validate the inputs in the email fields.
function emailValidation() {
    if (newEmailField.value === "") {
      isValidEmail = false;
      emailError.textContent = "Email is required.";
    }
    else if (emailRegex.test(newEmailField.value) === false) {
      isValidEmail = false;
      emailError.textContent = "Please enter a valid email address.";
    } 
    else if (newEmailField.value === currentEmailField.value) {
        isValidEmail = false;
      emailError.textContent = "New email cannot be the same as the current email."

    }  else {
      isValidEmail = true;
      emailError.textContent = "";
    }
    toggleSubmitButton(changeEmailButton, isValidEmail); 
}

// This function checks whether a condition has been met before enabling a submit button to be pressed.
function toggleSubmitButton(button, condition) {
    if (condition) {
      button.removeAttribute("disabled");
    } else {
      button.setAttribute("disabled", "true");
    }
}

// This function is used to check whether the new password input by the user meets security requirements.
function newPasswordValidation(){
    if (newPasswordField.value === "") {
    isValidNewPassword = false;
    newPasswordError.textContent = "Password is required"; // Sets error message if field is empty.
    }
    if (passwordRegex.test(newPasswordField.value) === false){
    isValidNewPassword = false;
    newPasswordError.textContent = "Password must have at least one letter, one number and minimum 8 characters. ";
    } // Sets error message if password doesn't meet security requirements.
    else {
    isValidNewPassword = true;
    newPasswordError.textContent = ""; // Clears error message on valid input.
    }
    validateChangePasswordForm(); // Calls function to validate the change password form.
    toggleSubmitButton(changePasswordButton, validChangePasswordForm);
}

// This function is used to check whether the current password field is empty. 
function currentPasswordValidation(){
    if (currentPasswordField.value === "") {
      isValidCurrentPassword = false;
      currentPasswordError.textContent = "Password required."; // Displays error message if field is empty.
    } else {
      isValidCurrentPassword = true;
      currentPasswordError.textContent = ""; // Clears error message once there is an input.
    }
    validateChangePasswordForm();
    toggleSubmitButton(changePasswordButton, validChangePasswordForm);
}

// This function is used to check whether the input in the new password field is identical to the confirm password field.
function doesPasswordMatch(){
    if (confirmPasswordHasInteracted) { // Flag ensures error message is only displayed once the field is interacted with.
        if (newPasswordField.value !== confirmPasswordField.value) {
        passwordMatch = false;
        confirmPasswordError.textContent = "Passwords do not match."; // Sets error message if not identical.
        } else {
        passwordMatch = true;
        confirmPasswordError.textContent = ""; // Clears error message if identical.
        }
        validateChangePasswordForm();
        toggleSubmitButton(changePasswordButton, validChangePasswordForm);        
    }
    else {
        confirmPasswordError.textContent = ""; 
    }
}

// This function is used to determine whether all the inputs in the change password form are valid before the user can submit the request.
function validateChangePasswordForm() {
    // Checks whether valid password inputs have been entered and the confirm password field is identical to the new password field.
    if (isValidNewPassword && isValidCurrentPassword && passwordMatch) {
        validChangePasswordForm = true;
    }
    else {
        validChangePasswordForm = false;
    }
}

// These functions are used to toggle the visibility of the password when the Show/Hide button is clicked.
function togglePasswordVisibility(button, passwordField) {
    if (passwordField.type === "password") {
      passwordField.type = "text";
      // Changes icon to hide password icon.
      button.innerHTML =  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-slash-fill" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z"/>
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z"/>
    </svg>`;
    } else {
      passwordField.type = "password";
      // Changes icon to reveal password icon.
      button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-fill" viewBox="0 0 16 16">
                                        <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                                        <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
                                    </svg>`;
    }
}

// This function is used to check whether a display name has been input.
function displayNameCheck() {
      if (newDisplayNameField.value === "") {
        isDisplayNameInput = false;
        newDisplayNameError.textContent = "Please enter a display name."; // Displays error message if field is empty.
      } else {
        isDisplayNameInput = true;
        newDisplayNameError.textContent = ""; // Clears error message if not empty.
      }
      toggleSubmitButton(changeDisplayNameButton, isDisplayNameInput);
}

// This function is responsible for displaying any information or confirmation pop-ups to the user.
function showModal(message, onConfirm, type) {
    modalMessage.innerHTML = message; // Set the message in the modal
    const modalInstance = new bootstrap.Modal(modal); // Creates a new modal instance.
    modalInstance.show(); // Shows the modal.
    // Resetting any hidden button visibility.
    modalConfirmButton.removeAttribute("hidden");
    modalCancelButton.removeAttribute("hidden");
    // Hides the confirm and cancel button if it is a success/error/info message.
    if (type === "success" || type === "error" || type === "info") {
        modalConfirmButton.setAttribute("hidden", "true"); 
        modalCancelButton.setAttribute("hidden", "true");
    }
    modalConfirmButton.addEventListener("click", () => {
        if (onConfirm) {
            onConfirm(); // Executes the action passed to the function on confirmation.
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

// This function submits a request to the server to delete the user's account.
async function deleteAccount(userID) {
    try {
        const response = await fetch("http://localhost:3000/delete_user", {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ userID: userID })
        });
        const result = await response.json();
        if (result.success) {
            // If successful a success message is created which displays once the user has been redirected.
            sessionStorage.setItem("successMessage", "Your account has been successfully deleted. We're sorry to see you go!");
            sessionStorage.removeItem("userID");
            window.location.href = "./index.html"; // Redirects user to home page.
        }
        else {
            showModal("There was an error deleting your account. Please try again later." , null, "error");
        }
    } catch (error) {
        showModal("There was an error deleting your account. Please try again later.", null, "error");
    }
}

// This function is used to make a request to the server to send a verification code to the user's new email.
function sendVerificationCode(newEmail) {
    fetch("http://localhost:3000/send-verification-code", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ 
            email: newEmail,  // The new email the user wants to change to.
            verificationType: "user", 
            process: "change-email" // Specifies the type of verification for the server.
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            verificationLabel.innerHTML = `Please enter the verification code sent to <strong>${newEmail}</strong>: `
            const modalInstance = new bootstrap.Modal(verificationModal);
            modalInstance.show(); // Displays the input box to enter the verification code.
            return;
        }
        if (data.message) {
            emailError.textContent = data.message; // Sets the error message.
            return;
        } 
        else {
            showModal("There was an error updating your email. Please try again later.", null, "error");
        }
    })
    .catch(error => {
        alert("This error");
        showModal("There was an error updating your email. Please try again later.", null, "error");
    });
}

// This function is used to validate the user's code input before it can be submit.
function codeValidation() {
    verificationCodeField.value = verificationCodeField.value.replace(/\D/g, ''); // Prevents non-numerical input.
    // Ensures the user has entered a 6 digit code.
    if ((verificationCodeField.value).length < 6) {
        sixDigits = false; // Set flag to false if the code is less than 6 digits.
        toggleSubmitButton(submitVerificationCodeButton, sixDigits);
    } else if ((verificationCodeField.value).length === 6) {
        sixDigits = true;   // Sets flag to true if the code is 6 digits.
        toggleSubmitButton(submitVerificationCodeButton, sixDigits);
    } else {
        sixDigits = false;
        toggleSubmitButton(submitVerificationCodeButton, sixDigits);
    }
}

// This function is responsible for sending a request to the server to verify the code input and change the user's email.
function verifyCodeAndChangeEmail() {
    const newEmail = newEmailField.value;
    const verificationCode = verificationCodeField.value;
    // Sends a request to the server to verify the user's verification code and change their email.  
    fetch("http://localhost:3000/verify_otp", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: newEmail, // The new email the user wants to change to.
            code: verificationCode, // Code entered by the user.
            process: "emailChange", // Specifies the type of process for the server to execute.
            userID: userID 
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Sets flag to true to prompt the displaying of the success message.
            sessionStorage.setItem("emailChangeSuccess", "true");
            // Reload page to display success message and update current email field.
            window.location.href = "./account-management.html";
        }
        if (data.message) {
            verificationError.textContent = data.message; // Sets error message.
        }
        if (data.success === false) {
            showModal("There was an error changing your email. Please try again later.", null, "error");
        }
    })
    .catch(error => {
        showModal("There was an error changing your email. Please try again later.", null, "error");
    })
}

// This function is responsible for sending a request to the server to change the user's display name.
function changeDisplayName() {
    const newDisplayName = newDisplayNameField.value;
    fetch("http://localhost:3000/change_display_name", {
        method: "PUT", 
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            userID: userID,
            displayName: newDisplayName
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Sets flag to true to prompt the displaying of the success message.
            sessionStorage.setItem("displayNameChangeSuccess", "true");
            // Reloads page to display success message and update current display name field.
            window.location.href = "./account-management.html";
        } else {
            showModal("There was an error changing your display name. Please try again later.", null, "error");
        }
    })
    .catch(error => {
        showModal("There was an error changing your display name. Please try again later.", null, "error");
    });
}

// This function sends a request to the server to change the user's password.
function changePassword() {
    fetch("http://localhost:3000/change_password", {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userID: userID, 
          currentPassword: currentPasswordField.value, // Sends current password to authenticate the user before changes are made.
          newPassword: newPasswordField.value
        })
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
            showModal(data.message, null, "success");
            clearPasswordForm();

        } else {
            showModal(data.message, null, "error");
        }
      })
      .catch(error => {
        showModal(data.message, null, "error");
    });
}

// This function clears the password form.
function clearPasswordForm() {
    currentPasswordField.value = "";
    newPasswordField.value = "";
    confirmPasswordField.value = "";
}

// Adding event listeners.
newEmailField.addEventListener("input", emailValidation);
currentPasswordField.addEventListener("input", () => {
    currentPasswordValidation();
});
newPasswordField.addEventListener("input", () => {
    newPasswordValidation();
    doesPasswordMatch();
});
confirmPasswordField.addEventListener("input", () => {
    confirmPasswordHasInteracted = true; // This is used to prevent the error message from showing up before the user first interacts with the confirm
    doesPasswordMatch();
});
toggleCurrentPasswordButton.addEventListener("click", () => {
    togglePasswordVisibility(toggleCurrentPasswordButton, currentPasswordField);
})
toggleNewPasswordButton.addEventListener("click", () => {
    togglePasswordVisibility(toggleNewPasswordButton, newPasswordField);
})
toggleConfirmPasswordButton.addEventListener("click", () => {
    togglePasswordVisibility(toggleConfirmPasswordButton, confirmPasswordField);
})
newDisplayNameField.addEventListener("input", () => {
    displayNameCheck();
})
deleteAccountButton.addEventListener("click", (event) => {
    event.preventDefault();
    // Displays a confirmation message asking the user to confirm their choice to delete their account.
    showModal(`
        <strong>Are you sure you want to delete your account? </strong><br>
        Please note that all forms associated with your account will also be deleted. <br>
        <strong><em>THIS ACTION CANNOT BE UNDONE</em></strong> <br>
        Click 'Confirm' to proceed or 'Cancel' to go back.`, () => {
        deleteAccount(userID);
    }, "confirm");
});

changeEmailButton.addEventListener("click", (event) => {
    event.preventDefault();
    const newEmail = newEmailField.value;
    sendVerificationCode(newEmail);
})

verificationCodeField.addEventListener("input", () => {
    codeValidation();
})

verificationModalCloseButton.addEventListener("click", () => {
    modalInstance.hide();
})

submitVerificationCodeButton.addEventListener("click", () => {
    verifyCodeAndChangeEmail();
})
changeDisplayNameButton.addEventListener("click", (event) => {
    event.preventDefault();
    changeDisplayName();
})
changePasswordButton.addEventListener("click", (event) => {
    event.preventDefault();
    changePassword();
})
logoutButton.addEventListener("click", function() {
    sessionStorage.clear(); // Clears  the user's session storage when they log out.
    window.location.href = "./index.html"; // Reloads the home page after logging out.
})

