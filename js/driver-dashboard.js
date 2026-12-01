

/* ================= CONFIG ================= */

const BASE_URL = "https://drivers-backend-4spp.onrender.com";
const token = localStorage.getItem("token");

/* ================= AUTH CHECK ================= */

if (!token) {
  window.location.href = "login.html";
}

/* ================= GLOBALS ================= */

const statusBox = document.getElementById("registrationStatus");
const carsContainer = document.getElementById("availableCars");
const requestBox = document.getElementById("requestStatus");

let currentPage = 1;
const perPage = 4;
let totalPages = 1;
let requestState = null;

/* ================= REGISTRATION CHECK ================= */

async function checkRegistration() {

  try {

    const res = await fetch(`${BASE_URL}/check-driver-status`, {
      headers: {
        "Authorization": "Bearer " + token
      }
    });

    if (res.status === 401) {

      localStorage.removeItem("token");
      window.location.href = "login.html";

      return false;
    }

    const data = await res.json();

    if (data.fully_registered) {

      statusBox.className =
        "status-box status-complete";

      statusBox.innerHTML =
        "✔ Fully Registered";

      return true;

    } else {

      statusBox.className =
        "status-box status-incomplete";

      statusBox.innerHTML = `
        ⚠ Not Fully Registered<br>

        <a href="continue-form.html">
          Complete registration
        </a>

        <a href="partner-login.html"
           class="partner-login-link">
          Login as Partner
        </a>
      `;

      return false;
    }

  } catch {

    statusBox.className =
      "status-box status-incomplete";

    statusBox.innerHTML = `
      ⚠ Unable to verify registration<br>

      <a href="continue-form.html">
        Click to complete registration
      </a>
    `;

    return false;
  }
}


/* ================= REQUEST STATUS ================= */

async function checkRequestStatus() {

  requestBox.innerHTML = `
    <div class="status-box">
      Loading request status...
    </div>
  `;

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

    /* ================= AUTH ================= */

    if (res.status === 401) {

      localStorage.removeItem("token");
      window.location.href = "login.html";

      return;
    }

    /* ================= SERVER ERROR ================= */

    if (!res.ok) {
      throw new Error(
        "Server returned " + res.status
      );
    }

    /* ================= READ RESPONSE ================= */

    const data = await res.json();

    console.log("STATUS DATA:", data);

    /* ================= NO REQUEST ================= */

    if (!data.success) {

      requestState = null;

      requestBox.innerHTML = `
        <div class="status-box status-incomplete">
          No active request found
        </div>
      `;

      return;
    }

    /* ================= CONNECTION CHECK ================= */

    if (!data.connection) {
      throw new Error(
        "Connection object missing"
      );
    }

    const connection = data.connection;

    requestState = connection.status;

    /* ================= STATUS ================= */

    let statusText = "⏳ Pending";
    let statusClass = "status-pending";

    if (
      connection.status === "approved"
    ) {

      statusText = "✔ Approved";
      statusClass = "status-accepted";

    }

    if (
      connection.status === "rejected"
    ) {

      statusText = "❌ Rejected";
      statusClass = "status-rejected";

    }


    /* =====================================================
       DISPLAY REQUEST / CONTRACT
    ===================================================== */

    requestBox.innerHTML = `

      <div class="contract-card">

        <div class="contract-header">

          <strong class="${statusClass}">
            ${statusText}
          </strong>

        </div>


        <!-- CAR IMAGE -->

        <div style="margin-top:10px;">

          <img
            src="${
              connection.car_image_url ||
              'https://via.placeholder.com/100'
            }"

            style="
              width:100px;
              height:100px;
              object-fit:cover;
              border-radius:10px;
              border:2px solid #1b8f2a;
            "
          >

        </div>


        <!-- CAR -->

        <div style="margin-top:10px;">

          <strong>Car:</strong>

          ${
            connection.car_make || ''
          }

          ${
            connection.car_model || ''
          }

        </div>


        <!-- OWNER -->

        <div style="margin-top:6px;">

          <strong>Owner:</strong>

          ${
            connection.owner_full_name ||
            'N/A'
          }

        </div>


        <!-- PHONE -->

        <div style="margin-top:6px;">

          <strong>Phone:</strong>

          ${
            connection.owner_phone_number ||
            'N/A'
          }

        </div>


        <!-- SEE CONTRACT -->

        ${
          connection.contract_status === "active"
          ? `
            <button
              class="connect-btn"
              id="seeContractBtn"
              style="margin-top:12px;"
            >
              See Contract
            </button>
          `
          : ""
        }

      </div>


      <!-- ================= CONTRACT OVERLAY ================= -->

      <div
        id="contractOverlay"
        style="
          display:none;
          position:fixed;
          top:0;
          left:0;
          width:100%;
          height:100%;
          background:rgba(0,0,0,0.6);
          z-index:999;
          justify-content:center;
          align-items:center;
        "
      >

        <div
          style="
            background:white;
            width:90%;
            max-width:400px;
            padding:20px;
            border-radius:12px;
          "
        >

          <h3
            style="
              color:#1b8f2a;
              text-align:center;
              margin-bottom:20px;
            "
          >
            Contract Details
          </h3>


          <!-- DAILY AMOUNT -->

          <p>

            <strong>
              Daily Amount:
            </strong>

            KES ${
              connection.contract_amount || 0
            }

          </p>


          <!-- WORK DAYS -->

          <p>

            <strong>
              Work Days:
            </strong>

            ${
              connection.work_days || 0
            }
            days/week

          </p>


          <!-- STATUS -->

          <p>

            <strong>
              Status:
            </strong>

            ${
              connection.contract_status ||
              "inactive"
            }

          </p>


          <!-- CANCEL -->

          <button
            class="small-btn"
            id="cancelContractBtn"
          >
            Cancel Contract
          </button>


          <!-- CLOSE -->

          <button
            class="connect-btn"
            id="closeOverlayBtn"
            style="margin-left:10px;"
          >
            Close
          </button>

        </div>

      </div>

    `;


    /* =====================================================
       OVERLAY EVENTS
    ===================================================== */

    const overlay =
      document.getElementById(
        "contractOverlay"
      );

    const seeBtn =
      document.getElementById(
        "seeContractBtn"
      );


    /* ================= SEE CONTRACT ================= */

    if (seeBtn) {

      seeBtn.onclick = () => {

        overlay.style.display = "flex";

      };

    }


    /* ================= CLOSE CONTRACT ================= */

    const closeBtn =
      document.getElementById(
        "closeOverlayBtn"
      );

    if (closeBtn) {

      closeBtn.onclick = () => {

        overlay.style.display = "none";

      };

    }


    /* ================= CANCEL CONTRACT ================= */

    const cancelBtn =
      document.getElementById(
        "cancelContractBtn"
      );

    if (cancelBtn) {

      cancelBtn.onclick = async () => {

        const confirmed = confirm(
          "Are you sure you want to cancel this contract?"
        );

        if (!confirmed) return;


        try {

          const res = await fetch(
            `${BASE_URL}/cancel-contract`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                "Authorization":
                  "Bearer " + token
              },

              body: JSON.stringify({
                connection_id:
                  connection.id
              })
            }
          );


          const result =
            await res.json();


          if (res.ok) {

            alert(
              "Contract cancelled"
            );

            overlay.style.display =
              "none";

            checkRequestStatus();

          } else {

            alert(
              result.error ||
              "Failed"
            );

          }

        } catch {

          alert(
            "Network error"
          );

        }

      };

    }

  } catch (err) {

    console.error(
      "REQUEST STATUS ERROR:",
      err
    );

    requestBox.innerHTML = `
      <div class="status-box status-incomplete">

        ${err.message}

      </div>
    `;
  }

}


/* ================= SEARCH DRIVER ================= */

async function searchDriver() {

  const plate =
    document
      .getElementById("search_plate")
      .value
      .trim();

  const msg =
    document.getElementById("msg");

  const result =
    document.getElementById("result");


  result.innerHTML = "";

  msg.textContent = "";


  if (!plate) {

    msg.textContent =
      "Please enter a number plate.";

    return;
  }


  try {

    const res = await fetch(
      `${BASE_URL}/search-driver?number_plate=${encodeURIComponent(plate)}`
    );


    const data =
      await res.json();


    if (!data.success) {

      msg.textContent =
        data.error ||
        "Driver not found.";

      return;
    }


    const driver =
      data.driver;


    result.innerHTML = `

      <div class="driver-card">

        <img
          src="${
            driver.profile_pic_url ||
            'https://via.placeholder.com/60'
          }"
        >

        <div>

          <strong>
            ${driver.full_name}
          </strong>

          <br>

          ${driver.number_plate}

        </div>

      </div>

    `;

  } catch {

    msg.textContent =
      "Network error.";

  }

}

document.getElementById("searchButton")
    ?.addEventListener("click", searchDriver);


/* ================= MENU ================= */

const menuToggle =
  document.getElementById(
    "menuToggle"
  );

const navMenu =
  document.getElementById(
    "navMenu"
  );


menuToggle.addEventListener(
  "click",
  () => {

    navMenu.classList.toggle(
      "active"
    );


    menuToggle.innerHTML =
      navMenu.classList.contains(
        "active"
      )

      ? '<i class="fas fa-times"></i>'

      : '<i class="fas fa-bars"></i>';

  }
);


/* ================= LOAD CARS ================= */

async function loadAvailableCars(
  page = 1
) {

  carsContainer.innerHTML =
    "<p>Loading...</p>";


  try {

    const res = await fetch(
      `${BASE_URL}/available-cars?page=${page}&limit=${perPage}`
    );


    const data =
      await res.json();


    if (
      !data.success ||
      !data.cars.length
    ) {

      carsContainer.innerHTML =
        "<p>No available cars.</p>";

      return;
    }


    currentPage =
      data.pagination.page;

    totalPages =
      data.pagination.total_pages;


    renderPage(
      data.cars
    );


  } catch {

    carsContainer.innerHTML =
      "<p>Failed to load cars.</p>";

  }

}


/* ================= RENDER PAGE ================= */

function renderPage(cars) {

  carsContainer.innerHTML = "";


  cars.forEach(car => {

    const card =
      createCarCard(car);

    carsContainer.appendChild(
      card
    );

  });


  renderPagination();

}


/* ================= CAR CARD ================= */

function createCarCard(car) {

  const card =
    document.createElement("div");

  card.className =
    "car-card";


  /* ================= BUTTON STATE ================= */

  let btnText =
    "Send Request";

  let disabled =
    false;


  if (
    requestState === "pending"
  ) {

    btnText =
      "Pending";

    disabled =
      true;

  }


  if (
    requestState === "approved"
  ) {

    btnText =
      "Approved";

    disabled =
      true;

  }


  /* ================= CARD HTML ================= */

  card.innerHTML = `

    <img
      src="${
        car.car_image_url ||
        'https://via.placeholder.com/60'
      }"
    >

    <div style="flex:1">

      <strong>

        ${car.car_make}
        ${car.car_model}

      </strong>

      <br>

      ${car.number_plate}

    </div>


    <button
      class="connect-btn"
      ${disabled ? "disabled" : ""}
    >

      ${btnText}

    </button>

  `;


  const btn =
    card.querySelector(
      ".connect-btn"
    );


  if (disabled)
    return card;


  /* ================= SEND REQUEST ================= */

  btn.onclick = async () => {

    if (
      !confirm(
        `Send request for ${car.number_plate}?`
      )
    ) {

      return;
    }


    const location =
      prompt(
        "Enter your residential area:"
      );


    if (
      !location ||
      !location.trim()
    ) {

      alert(
        "Location required"
      );

      return;
    }


    btn.disabled =
      true;

    btn.textContent =
      "Sending...";


    try {

      alert(
        "SENDING REQUEST:\n\n" +

        "Plate: " +
        car.number_plate +

        "\n" +

        "Location: " +
        location.trim()
      );


      const res =
        await fetch(
          `${BASE_URL}/send-request`,
          {
            method: "POST",

            headers: {

              "Content-Type":
                "application/json",

              "Authorization":
                "Bearer " + token

            },

            body:
              JSON.stringify({

                number_plate:
                  car.number_plate,

                location:
                  location.trim()

              })

          }
        );


      const data =
        await res.json();


      alert(
        "SEND REQUEST RESPONSE:\n\n" +

        "Status Code: " +
        res.status +

        "\n" +

        "Response: " +
        JSON.stringify(data)
      );


      if (res.ok) {

        btn.textContent =
          "Request Sent";

        requestState =
          "pending";


        checkRequestStatus();

      } else {

        alert(
          data.error ||
          "Failed"
        );


        btn.disabled =
          false;

        btn.textContent =
          "Send Request";

      }


    } catch (err) {

      alert(
        "SEND REQUEST ERROR:\n\n" +

        "Message: " +
        err.message
      );


      btn.disabled =
        false;

      btn.textContent =
        "Send Request";

    }

  };


  return card;

}


/* ================= PAGINATION ================= */

function renderPagination() {

  const nav =
    document.createElement(
      "div"
    );

  nav.className =
    "pagination";


  nav.innerHTML = `

    <button
      class="page-btn"
      ${currentPage === 1 ? "disabled" : ""}
    >

      <i class="fas fa-chevron-left"></i>

    </button>


    <span class="page-info">

      Page
      ${currentPage}
      of
      ${totalPages}

    </span>


    <button
      class="page-btn"
      ${
        currentPage === totalPages
        ? "disabled"
        : ""
      }
    >

      <i class="fas fa-chevron-right"></i>

    </button>

  `;


  const buttons =
    nav.querySelectorAll(
      "button"
    );


  /* ================= PREVIOUS ================= */

  buttons[0].onclick = () => {

    if (
      currentPage > 1
    ) {

      loadAvailableCars(
        currentPage - 1
      );

    }

  };


  /* ================= NEXT ================= */

  buttons[1].onclick = () => {

    if (
      currentPage < totalPages
    ) {

      loadAvailableCars(
        currentPage + 1
      );

    }

  };


  carsContainer.appendChild(
    nav
  );

}


/* ================= APP START ================= */

window.addEventListener(
  "DOMContentLoaded",
  async () => {

    /* ================= REGISTRATION ================= */

    await checkRegistration();


    /* ================= REQUEST STATUS ================= */

    await checkRequestStatus();


    /* ================= AVAILABLE CARS ================= */

    await loadAvailableCars(1);

  }
);

