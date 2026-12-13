
// ====================================
// 1. SHARED APPLICATION NAVIGATION
// ====================================

let currentPage = "dashboard";
let previousPage = "dashboard";

function navigateTo(page) {

    const target = document.getElementById(page);

    if (!target || !target.classList.contains("page")) {
        speak("Sorry, that page is unavailable.");
        return;
    }

    if (page !== currentPage) {
        previousPage = currentPage;
    }

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    target.classList.add("active");
    currentPage = page;

    const pageNames = {
        dashboard: "Dashboard",
        browse: "Browse Web",
        search: "Search",
        keyboard: "Virtual Keyboard",
        settings: "Accessibility Settings",
        help: "Help"
    };

    updateResponse("Opening " + pageNames[page]);

    speak("Opening " + pageNames[page]);
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.page);
    });
});


// ====================================
// 2. VOICE FEEDBACK
// ====================================

function speak(message) {

    if (!("speechSynthesis" in window)) {
        updateResponse(message);
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-AU";
    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);
}

function updateResponse(message) {

    document.getElementById("systemResponse").textContent = message;
}


// ====================================
// 3. WEB SPEECH API
// ====================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;

const micButton = document.getElementById("micButton");
const voiceStatus = document.getElementById("voiceStatus");
const voiceMessage = document.getElementById("voiceMessage");

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "en-AU";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {

        isListening = true;

        micButton.textContent = "🔴 Listening...";
        micButton.classList.add("listening");

        voiceStatus.textContent = "Listening";
        voiceMessage.textContent = "Speak your command now.";
    };

    recognition.onresult = (event) => {

        const command =
            event.results[0][0].transcript.toLowerCase().trim();

        document.getElementById("recognisedText").textContent = command;

        console.log("Recognised command:", command);

        handleVoiceCommand(command);
    };

    recognition.onerror = (event) => {

        console.error("Recognition error:", event.error);

        if (event.error === "not-allowed") {
            voiceMessage.textContent =
                "Please allow microphone access in your browser.";
        } else if (event.error === "no-speech") {
            voiceMessage.textContent =
                "No speech detected. Please try again.";
        } else {
            voiceMessage.textContent =
                "Voice recognition error: " + event.error;
        }
    };

    recognition.onend = () => {

        isListening = false;

        micButton.textContent = "🎤 Start Listening";
        micButton.classList.remove("listening");

        voiceStatus.textContent = "Voice control inactive";
    };

} else {

    micButton.disabled = true;

    voiceMessage.textContent =
        "Speech recognition is not supported in this browser.";
}


// Start and stop listening

micButton.addEventListener("click", () => {

    if (!recognition) return;

    if (isListening) {

        recognition.stop();

    } else {

        try {
            recognition.start();
        } catch (error) {
            console.error(error);
            voiceMessage.textContent =
                "Unable to start microphone. Please try again.";
        }
    }
});


// ====================================
// 4. VOICE COMMAND NAVIGATION
// ====================================

let awaitingConfirmation = false;
let pendingAction = null;

function handleVoiceCommand(command) {

    // Handle yes/no confirmation first

    if (awaitingConfirmation) {

        if (command === "yes" || command === "confirm") {

            awaitingConfirmation = false;

            document.getElementById("confirmationBox").hidden = true;

            if (pendingAction === "stopTracking") {
                trackingActive = false;
                updateResponse("Eye tracking stopped (prototype demo).");
                speak("Eye tracking has been stopped.");
            }

            pendingAction = null;
            return;

        }

        if (command === "no" || command === "cancel") {

            awaitingConfirmation = false;
            pendingAction = null;

            document.getElementById("confirmationBox").hidden = true;

            updateResponse("Action cancelled.");
            speak("Action cancelled.");
            return;
        }

        speak("Please say yes or no.");
        return;
    }


    // Dashboard

    if (
        command.includes("open dashboard") ||
        command.includes("go to dashboard") ||
        command.includes("home")
    ) {
        navigateTo("dashboard");
    }

    // Browse

    else if (
        command.includes("browse web") ||
        command.includes("open browser")
    ) {
        navigateTo("browse");
    }

    // Search

    else if (
        command === "search" ||
        command.includes("open search")
    ) {
        navigateTo("search");
    }

    // Virtual keyboard

    else if (
        command.includes("open keyboard") ||
        command.includes("virtual keyboard")
    ) {
        navigateTo("keyboard");
    }

    // Settings

    else if (
        command.includes("open settings") ||
        command.includes("accessibility settings")
    ) {
        navigateTo("settings");
    }

    // Help

    else if (
        command === "help" ||
        command.includes("open help")
    ) {
        navigateTo("help");
    }

    // Go back

    else if (
        command === "go back" ||
        command === "previous page"
    ) {
        navigateTo(previousPage);
    }

    // Contrast

    else if (command.includes("high contrast")) {
        toggleContrast();
    }

    // Text size

    else if (command.includes("increase text")) {
        changeFontSize(2);
    }

    else if (command.includes("decrease text")) {
        changeFontSize(-2);
    }

    // Stop tracking confirmation

    else if (command.includes("stop tracking")) {

        awaitingConfirmation = true;
        pendingAction = "stopTracking";

        document.getElementById("confirmationText").textContent =
            "Are you sure you want to stop eye tracking?";

        document.getElementById("confirmationBox").hidden = false;

        updateResponse("Waiting for confirmation.");

        speak("Are you sure you want to stop eye tracking? Say yes or no.");
    }

    // Stop listening

    else if (
        command === "stop listening" ||
        command === "stop voice control"
    ) {
        if (recognition && isListening) {
            recognition.stop();
        }
        speak("Voice control stopped.");
    }

    // Unknown command

    else {

        updateResponse("Command not recognised.");
        speak("Sorry, I did not understand that command.");
    }
}


// ====================================
// 5. CONFIRMATION BUTTONS
// ====================================

document.getElementById("confirmYes").addEventListener("click", () => {

    if (pendingAction === "stopTracking") {
        trackingActive = false;
        updateResponse("Eye tracking stopped (prototype demo).");
        speak("Eye tracking has been stopped.");
    }

    awaitingConfirmation = false;
    pendingAction = null;

    document.getElementById("confirmationBox").hidden = true;
});

document.getElementById("confirmNo").addEventListener("click", () => {

    awaitingConfirmation = false;
    pendingAction = null;

    document.getElementById("confirmationBox").hidden = true;

    updateResponse("Action cancelled.");
    speak("Action cancelled.");
});


// ====================================
// 6. HIGH CONTRAST MODE
// ====================================

function toggleContrast() {

    document.body.classList.toggle("high-contrast");

    const enabled =
        document.body.classList.contains("high-contrast");

    document.getElementById("contrastButton").textContent =
        enabled ? "Disable High Contrast" : "Enable High Contrast";

    speak(enabled ? "High contrast enabled." : "High contrast disabled.");
}

document.getElementById("contrastButton")
    .addEventListener("click", toggleContrast);


// ====================================
// 7. TEXT SIZE
// ====================================

const fontSlider = document.getElementById("fontSize");

function changeFontSize(amount) {

    let size = Number(fontSlider.value);

    size = Math.max(14, Math.min(30, size + amount));

    fontSlider.value = size;

    applyFontSize();
}

function applyFontSize() {

    const size = fontSlider.value;

    document.getElementById("fontValue").textContent =
        size + "px";

    document.querySelector(".main-content").style.fontSize =
        size + "px";
}

fontSlider.addEventListener("input", applyFontSize);


// ====================================
// 8. DWELL TIME
// ====================================

const dwellSlider = document.getElementById("dwellTime");

dwellSlider.addEventListener("input", () => {

    document.getElementById("dwellValue").textContent =
        dwellSlider.value + " seconds";

    console.log("Selected dwell time:", dwellSlider.value);
});


// ====================================
// 9. VIRTUAL KEYBOARD
// ====================================

const keyboardKeys = document.getElementById("keyboardKeys");
const keyboardInput = document.getElementById("keyboardInput");

"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(letter => {

    const key = document.createElement("button");

    key.textContent = letter;

    key.addEventListener("click", () => {
        keyboardInput.value += letter;
    });

    keyboardKeys.appendChild(key);
});

document.getElementById("clearKeyboard")
    .addEventListener("click", () => {
        keyboardInput.value = "";
    });


// ====================================
// 10. SEARCH AND BROWSING
// ====================================

document.getElementById("searchButton").addEventListener("click", () => {

    const query = document.getElementById("searchInput").value.trim();

    if (!query) {
        speak("Please enter a search term.");
        return;
    }

    document.getElementById("searchMessage").textContent =
        "Searching for: " + query;

    speak("Searching for " + query);

    window.open(
        "https://www.google.com/search?q=" + encodeURIComponent(query),
        "_blank",
        "noopener,noreferrer"
    );
});

document.getElementById("openWebsite").addEventListener("click", () => {

    let url = document.getElementById("websiteInput").value.trim();

    if (!url) {
        speak("Please enter a website address.");
        return;
    }

    if (!/^https?:\/\//i.test(url)) {
        url = "https://" + url;
    }

    try {
        const parsedURL = new URL(url);

        if (!["http:", "https:"].includes(parsedURL.protocol)) {
            throw new Error("Invalid protocol");
        }

        window.open(parsedURL.href, "_blank", "noopener,noreferrer");

    } catch {
        speak("Please enter a valid website address.");
    }
});


// ====================================
// 11. INITIAL APPLICATION STATE
// ====================================

let trackingActive = true;

console.log("Eye-Gaze Accessibility System loaded.");

speak("Welcome to the Eye-Gaze Accessibility System.");
