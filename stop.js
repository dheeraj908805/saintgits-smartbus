async function loadStopPage() {
  const params = new URLSearchParams(window.location.search);
  const stopId = params.get("stop") || "saintgits-front";
  const stopName = document.getElementById("stop-name");
  const tables = document.getElementById("historical-tables");
  const research = document.getElementById("route-research");

  if (stopId !== "saintgits-front") {
    stopName.textContent = "Stop not found";
    tables.textContent = "This QR stop ID is not registered yet.";
    research.textContent = "";
    return;
  }

  try {
    const [timetableResponse, dataResponse] = await Promise.all([
      fetch("buses.json"),
      fetch("transport-data.json")
    ]);
    if (!timetableResponse.ok || !dataResponse.ok) throw new Error("Data files unavailable");
    const timetable = await timetableResponse.json();
    const data = await dataResponse.json();

    const headings = {
      kottayam: "Historical services towards Kottayam",
      changanacherry: "Historical services towards Changanacherry"
    };
    const fragment = document.createDocumentFragment();

    Object.keys(headings).forEach(key => {
      const section = document.createElement("section");
      section.style.marginBottom = "22px";
      const heading = document.createElement("h3");
      heading.textContent = headings[key];
      heading.style.margin = "0 0 10px";
      section.appendChild(heading);

      const table = document.createElement("table");
      table.className = "service-table";
      const thead = document.createElement("thead");
      const headerRow = document.createElement("tr");
      ["Operator", "Bus stand time", "Printed Saintgits time"].forEach(label => {
        const th = document.createElement("th");
        th.textContent = label;
        headerRow.appendChild(th);
      });
      thead.appendChild(headerRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      timetable[key].buses.forEach(bus => {
        const row = document.createElement("tr");
        bus.forEach((value, index) => {
          const cell = document.createElement("td");
          cell.textContent = value || (index === 1 ? "Not listed" : "Unclear");
          row.appendChild(cell);
        });
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
      section.appendChild(table);
      fragment.appendChild(section);
    });
    tables.replaceChildren(fragment);

    research.replaceChildren();
    data.sources.filter(source => source.id.startsWith("kbuses-")).forEach(source => {
      const item = document.createElement("div");
      item.className = "source-item";
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = source.title;
      const description = document.createElement("p");
      description.textContent = source.supports;
      item.append(link, description);
      research.appendChild(item);
    });
  } catch (error) {
    console.error(error);
    tables.textContent = "Unable to load timetable research. Please reload when internet is available.";
    research.textContent = "Route research is temporarily unavailable.";
  }
}
loadStopPage();
