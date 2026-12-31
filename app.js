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

// Convert printed timetable times into 24-hour clock values.
// The timetable has no AM/PM labels, so afternoon is inferred
// from the large 12-to-1 rollover in the printed sequence.
function getScheduledBuses(buses) {
    let afternoon = false;
    let previous = null;

    return buses.map((bus, index) => {
        const [operator, standTime, saintgitsTime] = bus;
        const match = String(saintgitsTime || "").match(/^(\d{1,2}):(\d{2})$/);

        if (!match) return null;

        const hour = Number(match[1]);
        const minute = Number(match[2]);

        if (hour < 1 || hour > 12 || minute > 59) return null;

        const raw = (hour % 12) * 60 + minute;

        if (previous !== null && previous - raw > 360) {
            afternoon = true;
        }

        previous = raw;

        return {
            operator,
            standTime,
            saintgitsTime,
            index,
            minutes: ((hour % 12) + (afternoon ? 12 : 0)) * 60 + minute
        };
    }).filter(Boolean).sort((a, b) =>
        a.minutes - b.minutes || a.index - b.index
    );
}

function formatCountdown(seconds) {
    seconds = Math.max(0, seconds);

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    if (hours > 0) {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
    }

    return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function formatTime(minutes) {
    const hour = Math.floor(minutes / 60) % 24;
    const minute = minutes % 60;
    const suffix = hour >= 12 ? "PM" : "AM";

    return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function createCountdown(buses, destinationLabel) {
    const panel = document.createElement("section");
    panel.className = "next-bus-panel";

    panel.innerHTML = `
        <div class="next-bus-copy">
            <span class="next-bus-label">NEXT SCHEDULED BUS</span>
            <h2 id="next-operator">Finding next bus...</h2>
            <p>Towards ${escapeHTML(destinationLabel)}</p>
        </div>

        <div class="next-bus-clock">
            <strong id="next-countdown">--:--</strong>
            <small>TIME REMAINING</small>
        </div>

        <div class="next-bus-time">
            <small>AT SAINTGITS</small>
            <b id="next-arrival">--:--</b>
        </div>

        <p class="next-bus-note">
            Schedule-based estimate. This is not live GPS bus tracking.
        </p>
    `;

    document.querySelector(".summary").after(panel);

    const operator = panel.querySelector("#next-operator");
    const countdown = panel.querySelector("#next-countdown");
    const arrival = panel.querySelector("#next-arrival");

    const scheduled = getScheduledBuses(buses);

    function update() {
        const now = new Date();

        const currentSeconds =
            now.getHours() * 3600 +
            now.getMinutes() * 60 +
            now.getSeconds();

        let next = scheduled.find(bus =>
            bus.minutes * 60 > currentSeconds
        );

        let departure;

        if (next) {
            departure = new Date(now);
            departure.setHours(
                Math.floor(next.minutes / 60),
                next.minutes % 60,
                0,
                0
            );
        } else if (scheduled.length) {
            next = scheduled[0];
            departure = new Date(now);
            departure.setDate(departure.getDate() + 1);
            departure.setHours(
                Math.floor(next.minutes / 60),
                next.minutes % 60,
                0,
                0
            );
        }

        if (!next) {
            operator.textContent = "No scheduled buses";
            countdown.textContent = "--:--";
            arrival.textContent = "Not listed";
            return;
        }

        const remaining = Math.max(
            0,
            Math.floor((departure.getTime() - now.getTime()) / 1000)
        );

        operator.textContent = next.operator;
        countdown.textContent = formatCountdown(remaining);
        arrival.textContent = formatTime(next.minutes);
    }

    update();
    window.setInterval(update, 1000);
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
    card.dataset.search =
        `${operator} ${standTime} ${saintgitsTime}`.toLowerCase();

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
            <span>
                ${escapeHTML(standLabel)}:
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

        createCountdown(schedule.buses, schedule.label);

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