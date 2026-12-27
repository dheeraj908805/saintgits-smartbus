const routeInfo = {
    kottayam: {
        "St Mary": {
            name: "Via Mandiram",
            stops: ["Saintgits", "Mandiram (route landmark)", "Kottayam"]
        },
        "Benny": {
            name: "Via Mandiram",
            stops: ["Saintgits", "Mandiram (route landmark)", "Kottayam"]
        },
        "Bestin": {
            name: "Via Mandiram",
            stops: ["Saintgits", "Mandiram (route landmark)", "Kottayam"]
        },
        "Crystal": {
            name: "Via Parakkulam",
            stops: ["Saintgits", "Parakkulam (route landmark)", "Kottayam"]
        },
        "Rising Sun": {
            name: "Via Parakkulam",
            stops: ["Saintgits", "Parakkulam (route landmark)", "Kottayam"]
        },
        "Thandapra": {
            name: "Via Parakkulam",
            stops: ["Saintgits", "Parakkulam (route landmark)", "Kottayam"]
        },
        "Orient": {
            name: "Via Parakkulam, Kollad and Kanjikuzhy",
            stops: ["Saintgits", "Parakkulam", "Kollad", "Kanjikuzhy", "Kottayam"]
        }
    }
};

const params = new URLSearchParams(window.location.search);
const destination = params.get("destination");

const title = document.getElementById("destination-title");
const summaryDestination = document.getElementById("summary-destination");
const summaryCount = document.getElementById("summary-count");
const serviceList = document.getElementById("service-list");
const search = document.getElementById("search");

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function renderBus(bus, index, standLabel, routes) {
    const [operator, standTime, saintgitsTime] = bus;
    const route = routes[operator];

    let routeHTML = "";

    if (route) {
        const stopsHTML = route.stops.map((stop, i) => `
            <li class="${i === 0 || i === route.stops.length - 1 ? "route-endpoint" : ""}">
                <span class="route-dot"></span>
                <span>${escapeHTML(stop)}</span>
                ${i === 0 ? "<small>START</small>" :
                  i === route.stops.length - 1 ? "<small>DESTINATION</small>" : ""}
            </li>
        `).join("");

        routeHTML = `
            <details class="route-details">
                <summary>
                    <span>View route</span>
                    <b>${escapeHTML(route.name)}</b>
                </summary>
                <div class="route-status">
                    Historical route classification, verify current service.
                    This route reference is from the Saintgits 2023–24 handbook,
                    not a live confirmation.
                </div>
                <ol class="route-timeline">${stopsHTML}</ol>
            </details>
        `;
    } else {
        routeHTML = `
            <div class="route-unavailable">
                Individual intermediate stops have not been verified for this service.
            </div>
        `;
    }

    const card = document.createElement("article");
    card.className = "service-card";
    card.dataset.search = `${operator} ${standTime} ${saintgitsTime}`.toLowerCase();

    card.innerHTML = `
        <div class="service-top">
            <div>
                <span class="service-number">SERVICE ${String(index + 1).padStart(2, "0")}</span>
                <h2>${escapeHTML(operator)}</h2>
            </div>
            <div class="departure">
                <small>AT SAINTGITS</small>
                <strong>${escapeHTML(saintgitsTime)}</strong>
            </div>
        </div>
        <div class="service-meta">
            <span>${escapeHTML(standLabel)}:
                <b>${standTime ? escapeHTML(standTime) : "Not listed"}</b>
            </span>
            <span class="scheduled-pill">Scheduled</span>
        </div>
        ${routeHTML}
    `;

    return card;
}

async function loadSchedule() {
    if (!["kottayam", "changanacherry"].includes(destination)) {
        title.textContent = "Destination not found";
        serviceList.textContent = "Please return and select a valid destination.";
        return;
    }

    try {
        const response = await fetch("buses.json");

        if (!response.ok) {
            throw new Error("Could not load timetable data.");
        }

        const schedules = await response.json();
        const schedule = schedules[destination];

        if (!schedule) {
            throw new Error("Destination data is unavailable.");
        }

        document.title = `${schedule.label} Bus Timings | Saintgits`;
        title.textContent = `Towards ${schedule.label}`;
        summaryDestination.textContent = schedule.label;
        summaryCount.textContent = `${schedule.buses.length} services`;

        serviceList.innerHTML = "";

        schedule.buses.forEach((bus, index) => {
            serviceList.appendChild(
                renderBus(
                    bus,
                    index,
                    schedule.stand_label,
                    routeInfo[destination] || {}
                )
            );
        });

        search.addEventListener("input", () => {
            const query = search.value.toLowerCase().trim();

            document.querySelectorAll(".service-card").forEach(card => {
                card.hidden = !card.dataset.search.includes(query);
            });
        });

    } catch (error) {
        console.error(error);
        title.textContent = "Unable to load bus schedule";
        serviceList.textContent =
            "Please check your internet connection and reload the page.";
    }
}

loadSchedule();
