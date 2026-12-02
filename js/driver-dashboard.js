/* =====================================================
   CONFIG
===================================================== */

const BASE_URL = "https://drivers-backend-4spp.onrender.com";
const TOKEN_KEY = "token";
const token = localStorage.getItem(TOKEN_KEY);


/* =====================================================
   AUTH CHECK
===================================================== */

if (!token) {
    window.location.href = "login.html";
}


/* =====================================================
   GLOBAL ELEMENTS
===================================================== */

const statusBox = document.getElementById("registrationStatus");
const carsContainer = document.getElementById("availableCars");
const requestBox = document.getElementById("requestStatus");

let currentPage = 1;
const perPage = 4;
let totalPages = 1;
let requestState = null;


/* =====================================================
   HELPER FUNCTIONS
===================================================== */

// Create an HTML element safely.
function createElement(tag, className = "", text = "") {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = String(text);
    }

    return element;
}


// Safely validate image URLs.
function safeImageURL(url, fallback) {

    if (typeof url !== "string" || !url.trim()) {
        return fallback;
    }

    try {

        const parsedURL = new URL(url, window.location.origin);

        if (parsedURL.protocol === "https:") {
            return parsedURL.href;
        }

    } catch {
        // Invalid URL.
    }

    return fallback;
}


// Read JSON responses safely.
async function readJSON(response) {

    try {
        return await response.json();
    } catch {
        throw new Error("Invalid server response.");
    }

}


// Handle expired authentication.
function handleUnauthorized(response) {

    if (response.status === 401) {

        localStorage.removeItem(TOKEN_KEY);

        window.location.href = "login.html";

        return true;
    }

    return false;
}


/* =====================================================
   REGISTRATION CHECK
===================================================== */

async function checkRegistration() {

    try {

        const res = await fetch(
            `${BASE_URL}/check-driver-status`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (handleUnauthorized(res)) {
            return false;
        }

        if (!res.ok) {
            throw new Error("Unable to verify registration.");
        }

        const data = await readJSON(res);

        if (data.fully_registered) {

            statusBox.className = "status-box status-complete";

            statusBox.textContent = "✔ Fully Registered";

            return true;

        }

        statusBox.className = "status-box status-incomplete";

        statusBox.replaceChildren();

        statusBox.append(
            document.createTextNode("⚠ Not Fully Registered")
        );

        statusBox.appendChild(document.createElement("br"));

        const completeLink = createElement(
            "a",
            "",
            "Complete registration"
        );

        completeLink.href = "continue-form.html";

        statusBox.appendChild(completeLink);

        const partnerLink = createElement(
            "a",
            "partner-login-link",
            "Login as Partner"
        );

        partnerLink.href = "partner-login.html";

        statusBox.appendChild(partnerLink);

        return false;

    } catch (err) {

        console.error("REGISTRATION CHECK ERROR:", err);

        statusBox.className = "status-box status-incomplete";

        statusBox.replaceChildren();

        statusBox.append(
            document.createTextNode("⚠ Unable to verify registration")
        );

        statusBox.appendChild(document.createElement("br"));

        const link = createElement(
            "a",
            "",
            "Click to complete registration"
        );

        link.href = "continue-form.html";

        statusBox.appendChild(link);

        return false;

    }

}


/* =====================================================
   REQUEST STATUS
===================================================== */

async function checkRequestStatus() {

    requestBox.replaceChildren(
        createElement(
            "div",
            "status-box",
            "Loading request status..."
        )
    );

    try {

        const res = await fetch(
            `${BASE_URL}/my-request-status`,
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        console.log("STATUS RESPONSE:", res);

        /* AUTH */

        if (handleUnauthorized(res)) {
            return;
        }

        /* SERVER ERROR */

        if (!res.ok) {
            throw new Error("Server returned " + res.status);
        }

        /* READ RESPONSE */

        const data = await readJSON(res);

        console.log("STATUS DATA:", data);

        /* NO REQUEST */

        if (!data.success) {

            requestState = null;

            requestBox.replaceChildren(
                createElement(
                    "div",
                    "status-box status-incomplete",
                    "No active request found"
                )
            );

            return;
        }

        /* CONNECTION CHECK */

        if (!data.connection) {
            throw new Error("Connection object missing");
        }

        const connection = data.connection;

        requestState = connection.status;


        /* =====================================================
           REQUEST STATUS LABEL
        ===================================================== */

        let statusText = "⏳ Pending";
        let statusClass = "status-pending";

        if (connection.status === "approved") {

            statusText = "✔ Approved";
            statusClass = "status-accepted";

        }

        if (connection.status === "rejected") {

            statusText = "❌ Rejected";
            statusClass = "status-rejected";

        }


        /* =====================================================
           CONTRACT CARD
        ===================================================== */

        const contractCard = createElement("div", "contract-card");

        const contractHeader = createElement("div", "contract-header");

        const statusLabel = createElement(
            "strong",
            statusClass,
            statusText
        );

        contractHeader.appendChild(statusLabel);

        contractCard.appendChild(contractHeader);


        /* CAR IMAGE */

        const imageWrap = createElement(
            "div",
            "contract-car-image-wrap"
        );

        const carImage = createElement(
            "img",
            "contract-car-image"
        );

        carImage.src = safeImageURL(
            connection.car_image_url,
            "https://via.placeholder.com/100"
        );

        carImage.alt = "Car image";

        carImage.onerror = function () {
            this.onerror = null;
            this.src = "https://via.placeholder.com/100";
        };

        imageWrap.appendChild(carImage);

        contractCard.appendChild(imageWrap);


        /* CAR DETAILS */

        const carRow = createElement(
            "div",
            "contract-info-row"
        );

        carRow.appendChild(
            createElement("strong", "", "Car: ")
        );

        carRow.appendChild(
            document.createTextNode(
                `${connection.car_make || ""} ${connection.car_model || ""}`
            )
        );

        contractCard.appendChild(carRow);


        /* OWNER DETAILS */

        const ownerRow = createElement(
            "div",
            "contract-info-row contract-owner-row"
        );

        ownerRow.appendChild(
            createElement("strong", "", "Owner: ")
        );

        ownerRow.appendChild(
            document.createTextNode(
                connection.owner_full_name || "N/A"
            )
        );

        contractCard.appendChild(ownerRow);


        /* OWNER PHONE */

        const phoneRow = createElement(
            "div",
            "contract-info-row contract-phone-row"
        );

        phoneRow.appendChild(
            createElement("strong", "", "Phone: ")
        );

        phoneRow.appendChild(
            document.createTextNode(
                connection.owner_phone_number || "N/A"
            )
        );

        contractCard.appendChild(phoneRow);


        /* SEE CONTRACT BUTTON */

        if (connection.contract_status === "active") {

            const seeButton = createElement(
                "button",
                "connect-btn see-contract-btn",
                "See Contract"
            );

            seeButton.type = "button";
            seeButton.id = "seeContractBtn";

            contractCard.appendChild(seeButton);

        }


        /* =====================================================
           CONTRACT OVERLAY
        ===================================================== */

        const overlay = createElement(
            "div",
            "contract-overlay"
        );

        overlay.id = "contractOverlay";

        const modal = createElement(
            "div",
            "contract-modal"
        );

        const modalTitle = createElement(
            "h3",
            "contract-modal-title",
            "Contract Details"
        );

        modal.appendChild(modalTitle);


        /* DAILY AMOUNT */

        const amountParagraph = createElement("p");

        amountParagraph.appendChild(
            createElement("strong", "", "Daily Amount: ")
        );

        amountParagraph.appendChild(
            document.createTextNode(
                "KES " + (connection.contract_amount || 0)
            )
        );

        modal.appendChild(amountParagraph);


        /* WORK DAYS */

        const daysParagraph = createElement("p");

        daysParagraph.appendChild(
            createElement("strong", "", "Work Days: ")
        );

        daysParagraph.appendChild(
            document.createTextNode(
                (connection.work_days || 0) + " days/week"
            )
        );

        modal.appendChild(daysParagraph);


        /* CONTRACT STATUS */

        const contractStatusParagraph = createElement("p");

        contractStatusParagraph.appendChild(
            createElement("strong", "", "Status: ")
        );

        contractStatusParagraph.appendChild(
            document.createTextNode(
                connection.contract_status || "inactive"
            )
        );

        modal.appendChild(contractStatusParagraph);


        /* CANCEL BUTTON */

        const cancelButton = createElement(
            "button",
            "small-btn",
            "Cancel Contract"
        );

        cancelButton.type = "button";
        cancelButton.id = "cancelContractBtn";

        modal.appendChild(cancelButton);


        /* CLOSE BUTTON */

        const closeButton = createElement(
            "button",
            "connect-btn close-overlay-btn",
            "Close"
        );

        closeButton.type = "button";
        closeButton.id = "closeOverlayBtn";

        modal.appendChild(closeButton);


        overlay.appendChild(modal);


        /* DISPLAY REQUEST */

        requestBox.replaceChildren(
            contractCard,
            overlay
        );


        /* =====================================================
           OVERLAY EVENTS
        ===================================================== */

        const seeBtn = document.getElementById("seeContractBtn");

        if (seeBtn) {

            seeBtn.addEventListener("click", () => {
                overlay.classList.add("is-open");
            });

        }


        /* CLOSE CONTRACT */

        closeButton.addEventListener("click", () => {

            overlay.classList.remove("is-open");

        });


        /* =====================================================
           CANCEL CONTRACT
        ===================================================== */

        cancelButton.addEventListener("click", async () => {

            const confirmed = confirm(
                "Are you sure you want to cancel this contract?"
            );

            if (!confirmed) return;

            cancelButton.disabled = true;
            cancelButton.textContent = "Cancelling...";

            try {

                const cancelRes = await fetch(
                    `${BASE_URL}/cancel-contract`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + token
                        },

                        body: JSON.stringify({
                            connection_id: connection.id
                        })
                    }
                );

                if (handleUnauthorized(cancelRes)) {
                    return;
                }

                const result = await readJSON(cancelRes);

                if (cancelRes.ok) {

                    alert("Contract cancelled");

                    overlay.classList.remove("is-open");

                    await checkRequestStatus();

                    await loadAvailableCars(currentPage);

                } else {

                    alert(result.error || "Failed");

                    cancelButton.disabled = false;
                    cancelButton.textContent = "Cancel Contract";

                }

            } catch (err) {

                console.error("CANCEL CONTRACT ERROR:", err);

                alert("Network error");

                cancelButton.disabled = false;
                cancelButton.textContent = "Cancel Contract";

            }

        });

    } catch (err) {

        console.error("REQUEST STATUS ERROR:", err);

        requestBox.replaceChildren(
            createElement(
                "div",
                "status-box status-incomplete",
                err.message || "Unable to load request status."
            )
        );

    }

}


/* =====================================================
   SEARCH DRIVER
===================================================== */

async function searchDriver() {

    const plateInput = document.getElementById("search_plate");

    const msg = document.getElementById("msg");

    const result = document.getElementById("result");

    const plate = plateInput.value.trim();

    result.replaceChildren();

    msg.textContent = "";

    if (!plate) {

        msg.textContent = "Please enter a number plate.";

        return;
    }

    try {

        const res = await fetch(
            `${BASE_URL}/search-driver?number_plate=${encodeURIComponent(plate)}`
        );

        const data = await readJSON(res);

        if (!res.ok || !data.success) {

            msg.textContent = data.error || "Driver not found.";

            return;
        }

        if (!data.driver) {
            throw new Error("Driver information missing.");
        }

        const driver = data.driver;


        /* DRIVER CARD */

        const card = createElement("div", "driver-card");


        /* PROFILE IMAGE */

        const image = createElement("img");

        image.src = safeImageURL(
            driver.profile_pic_url,
            "https://via.placeholder.com/60"
        );

        image.alt = "Driver profile picture";

        image.onerror = function () {
            this.onerror = null;
            this.src = "https://via.placeholder.com/60";
        };

        card.appendChild(image);


        /* DRIVER DETAILS */

        const details = createElement("div");

        details.appendChild(
            createElement(
                "strong",
                "",
                driver.full_name || "N/A"
            )
        );

        details.appendChild(
            document.createElement("br")
        );

        details.appendChild(
            document.createTextNode(
                driver.number_plate || ""
            )
        );

        card.appendChild(details);

        result.appendChild(card);

    } catch (err) {

        console.error("SEARCH DRIVER ERROR:", err);

        msg.textContent = "Network error.";

    }

}


document.getElementById("searchButton")
    ?.addEventListener("click", searchDriver);


/* =====================================================
   MENU
===================================================== */

const menuToggle = document.getElementById("menuToggle");

const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {

        navMenu.classList.toggle("active");

        const isActive = navMenu.classList.contains("active");

        const icon = menuToggle.querySelector("i");

        if (icon) {

            icon.classList.toggle("fa-bars", !isActive);

            icon.classList.toggle("fa-times", isActive);

        }

    });

}


/* =====================================================
   LOAD AVAILABLE CARS
===================================================== */

async function loadAvailableCars(page = 1) {

    carsContainer.replaceChildren(
        createElement("p", "", "Loading...")
    );

    try {

        const res = await fetch(
            `${BASE_URL}/available-cars?page=${page}&limit=${perPage}`
        );

        if (handleUnauthorized(res)) {
            return;
        }

        if (!res.ok) {
            throw new Error("Unable to load available cars.");
        }

        const data = await readJSON(res);

        if (!data.success || !Array.isArray(data.cars) || !data.cars.length) {

            currentPage = 1;
            totalPages = 1;

            carsContainer.replaceChildren(
                createElement("p", "", "No available cars.")
            );

            return;
        }

        currentPage = data.pagination?.page || page;

        totalPages = data.pagination?.total_pages || 1;

        renderPage(data.cars);

    } catch (err) {

        console.error("LOAD CARS ERROR:", err);

        carsContainer.replaceChildren(
            createElement("p", "", "Failed to load cars.")
        );

    }

}


/* =====================================================
   RENDER PAGE
===================================================== */

function renderPage(cars) {

    carsContainer.replaceChildren();

    cars.forEach(car => {

        const card = createCarCard(car);

        carsContainer.appendChild(card);

    });

    renderPagination();

}


/* =====================================================
   CAR CARD
===================================================== */

function createCarCard(car) {

    const card = createElement("div", "car-card");


    /* BUTTON STATE */

    let btnText = "Send Request";

    let disabled = false;

    if (requestState === "pending") {

        btnText = "Pending";

        disabled = true;

    }

    if (requestState === "approved") {

        btnText = "Approved";

        disabled = true;

    }


    /* CAR IMAGE */

    const image = createElement("img");

    image.src = safeImageURL(
        car.car_image_url,
        "https://via.placeholder.com/60"
    );

    image.alt = "Car image";

    image.onerror = function () {
        this.onerror = null;
        this.src = "https://via.placeholder.com/60";
    };

    card.appendChild(image);


    /* CAR DETAILS */

    const details = createElement(
        "div",
        "car-card-details"
    );

    const carName = createElement(
        "strong",
        "",
        `${car.car_make || ""} ${car.car_model || ""}`
    );

    details.appendChild(carName);

    details.appendChild(
        document.createElement("br")
    );

    details.appendChild(
        document.createTextNode(
            car.number_plate || ""
        )
    );

    card.appendChild(details);


    /* REQUEST BUTTON */

    const btn = createElement(
        "button",
        "connect-btn",
        btnText
    );

    btn.type = "button";

    btn.disabled = disabled;

    card.appendChild(btn);

    if (disabled) {
        return card;
    }


    /* =====================================================
       SEND REQUEST
    ===================================================== */

    btn.addEventListener("click", async () => {

        if (!confirm(`Send request for ${car.number_plate}?`)) {
            return;
        }

        const location = prompt("Enter your residential area:");

        if (!location || !location.trim()) {

            alert("Location required");

            return;
        }

        btn.disabled = true;

        btn.textContent = "Sending...";

        try {

            alert(
                "SENDING REQUEST:\n\n" +
                "Plate: " + car.number_plate +
                "\n" +
                "Location: " + location.trim()
            );

            const res = await fetch(
                `${BASE_URL}/send-request`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },

                    body: JSON.stringify({
                        number_plate: car.number_plate,
                        location: location.trim()
                    })
                }
            );

            if (handleUnauthorized(res)) {
                return;
            }

            const data = await readJSON(res);

            alert(
                "SEND REQUEST RESPONSE:\n\n" +
                "Status Code: " + res.status +
                "\n" +
                "Response: " + JSON.stringify(data)
            );

            if (res.ok) {

                btn.textContent = "Request Sent";

                requestState = "pending";

                await checkRequestStatus();

                await loadAvailableCars(currentPage);

            } else {

                alert(data.error || "Failed");

                btn.disabled = false;

                btn.textContent = "Send Request";

            }

        } catch (err) {

            console.error("SEND REQUEST ERROR:", err);

            alert(
                "SEND REQUEST ERROR:\n\n" +
                "Message: " + err.message
            );

            btn.disabled = false;

            btn.textContent = "Send Request";

        }

    });

    return card;

}


/* =====================================================
   PAGINATION
===================================================== */

function renderPagination() {

    const nav = createElement("div", "pagination");


    /* PREVIOUS BUTTON */

    const previousButton = createElement("button", "page-btn");

    previousButton.type = "button";

    previousButton.disabled = currentPage === 1;

    const previousIcon = createElement("i", "fas fa-chevron-left");

    previousButton.appendChild(previousIcon);


    /* PAGE INFO */

    const pageInfo = createElement(
        "span",
        "page-info",
        `Page ${currentPage} of ${totalPages}`
    );


    /* NEXT BUTTON */

    const nextButton = createElement("button", "page-btn");

    nextButton.type = "button";

    nextButton.disabled = currentPage === totalPages;

    const nextIcon = createElement("i", "fas fa-chevron-right");

    nextButton.appendChild(nextIcon);


    /* ADD ELEMENTS */

    nav.appendChild(previousButton);

    nav.appendChild(pageInfo);

    nav.appendChild(nextButton);


    /* PREVIOUS EVENT */

    previousButton.addEventListener("click", () => {

        if (currentPage > 1) {

            loadAvailableCars(currentPage - 1);

        }

    });


    /* NEXT EVENT */

    nextButton.addEventListener("click", () => {

        if (currentPage < totalPages) {

            loadAvailableCars(currentPage + 1);

        }

    });


    carsContainer.appendChild(nav);

}


/* =====================================================
   APP START
===================================================== */

window.addEventListener("DOMContentLoaded", async () => {

    if (!token) {
        return;
    }

    /* REGISTRATION */

    await checkRegistration();


    /* REQUEST STATUS */

    await checkRequestStatus();


    /* AVAILABLE CARS */

    await loadAvailableCars(1);

});
