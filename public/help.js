const accountMenu = document.querySelector("#account-menu");
const userName = document.querySelector("#user-name");
const logoutButton = document.querySelector("#logout");
const loginButton = document.querySelector("#login");
const createAccountButton = document.querySelector("#create-account");
const manageFormsButton = document.querySelector("#manage-forms");
const manageAccountButton = document.querySelector("#manage-account"); 
const userID = sessionStorage.getItem("userID");

document.addEventListener('DOMContentLoaded', () => {
    if (userID) {
        createAccountButton.setAttribute("hidden", "true");
        loginButton.setAttribute("hidden","true");
        logoutButton.removeAttribute("hidden");
        manageFormsButton.removeAttribute("hidden");
        manageAccountButton.removeAttribute("hidden"); 
        accountMenu.removeAttribute("hidden");
        // Retrieves the user's display name.
        fetch(`http://localhost:3000/getDisplayName?userID=${userID}`)
        .then(response => response.json())
        .then(data => {
            if (data.displayName) {
                userName.textContent = data.displayName;

            } else {
                console.error("No display name found for user.");
            }
        })
        .catch(error => {
            console.error("Error fetching display name:", error);
        });
    } else {
        logoutButton.setAttribute("hidden", "true");
        createAccountButton.removeAttribute("hidden");
        manageFormsButton.setAttribute("hidden", "true");
        manageAccountButton.setAttribute("hidden", "true");
        accountMenu.setAttribute("hidden", "true");
    }
});

// This function is responsible for the displaying the answer corresponding to the question selected by the user.
function toggleAnswer(answerId) {
    const answers = document.querySelectorAll(".answer");
    answers.forEach(answer => {
        answer.style.display = "none"; // Hides the previous answer displayed when user selects a question.
    });

    // Shows the selected answer.
    const selectedAnswer = document.querySelector("#"+ answerId);
    selectedAnswer.style.display = "block"; // Reveals the answer corresponding to the selected question.
    questions.forEach(question => {
        question.classList.remove("selected"); // Removes highlight from previous question selected.
    });
    const selectedQuestion = document.querySelector(`.question[data-target="${answerId}"]`);
    if (selectedQuestion) {
        selectedQuestion.classList.add("selected"); // Adds highlight to the question selected.
    }    
}


// EVENT LISTENERS
logoutButton.addEventListener("click", function() {
    sessionStorage.clear(); // Clears the user's session storage when they log out.
    window.location.href = "./index.html"; // Reloads the home page after logging out.
})

// Adds event listener to all the question buttons.
const questions = document.querySelectorAll(".question");
questions.forEach(question => {
    question.addEventListener("click", () => {
        const targetId = question.getAttribute("data-target");
        toggleAnswer(targetId); // Displays answer.
    });
});

