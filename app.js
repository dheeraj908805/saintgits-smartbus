const routeInfo = {
    kottayam: {
        "St Mary": "Via Mandiram",
        "Benny": "Via Mandiram",
        "Bestin": "Via Mandiram",
        "Crystal": "Via Parakkulam",
        "Rising Sun": "Via Parakkulam",
        "Thandapra": "Via Parakkulam",
        "Orient": "Via Parakkulam, Kollad and Kanjikuzhy"
    }
};

const params = new URLSearchParams(window.location.search);
const destination = params.get("destination");

const title = document.getElementById("destination-title");
const summaryDestination = document.getElementById("summary-destination");
const summaryCount = document.getElementById("summary-count");
const serviceList = document.getElementById("service-list");
const search = document.getElementById("search");

function createCell(text, className = "") {
    const cell = document.createElement("td");
    cell.textContent = text;
    if (className) cell.className = className;
    return cell;
}

async function loadSchedule() {
    if (!["kottayam", "changanacherry"].includes(destination)) {
        title.textContent = "Destination not found";
        serviceList.textContent = "Please select a valid destination.";
        return;
    }

    try {
        const response = await fetch("buses.json");

        if (!response.ok) {
            throw new Error("Timetable unavailable");
        }

        const schedules = await response.json();
        const schedule = schedules[destination];

        if (!schedule) {
            throw new Error("Destination data unavailable");
        }

        document.title = `${schedule.label} Bus Timings | Saintgits`;
        title.textContent = `Towards ${schedule.label}`;
        summaryDestination.textContent = schedule.label;
        summaryCount.textContent = `${schedule.buses.length} services`;

        const wrapper = document.createElement("div");
        wrapper.className = "table-wrap";

        const table = document.createElement("table");
        table.innerHTML = `
            <thead>
                <tr>
                    <th>No.</th>
                    <th>Bus operator</th>
                    <th>${schedule.stand_label}</th>
                    <th>At Saintgits</th>
                    <th>Route reference</th>
                </tr>
            </thead>
        `;

        const tbody = document.createElement("tbody");
        const fragment = document.createDocumentFragment();

        schedule.buses.forEach((bus, index) => {
            const [operator, standTime, saintgitsTime] = bus;
            const row = document.createElement("tr");

            row.dataset.search =
                `${operator} ${standTime} ${saintgitsTime}`.toLowerCase();

            row.appendChild(createCell(String(index + 1), "number"));
            row.appendChild(createCell(operator, "operator"));
            row.appendChild(createCell(standTime || "Not listed"));
            row.appendChild(createCell(saintgitsTime || "Unclear", "time"));

            const route = routeInfo[destination] && routeInfo[destination][operator];

            row.appendChild(
                createCell(route ? `${route}*` : "Not verified")
            );

            fragment.appendChild(row);
        });

        tbody.appendChild(fragment);
        table.appendChild(tbody);
        wrapper.appendChild(table);

        serviceList.replaceChildren(wrapper);

        search.oninput = () => {
            const query = search.value.toLowerCase().trim();

            tbody.querySelectorAll("tr").forEach(row => {
                row.hidden = !row.dataset.search.includes(query);
            });
        };

    } catch (error) {
        console.error(error);
        title.textContent = "Unable to load bus schedule";
        serviceList.textContent =
            "Please check your internet connection and reload.";
    }
}

loadSchedule();
