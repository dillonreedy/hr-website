const roster = [
  {
    branch: "Sunset Memorial - Phoenix, AZ",
    region: "West",
    role: "Funeral Director",
    triggeredBy: "Termination: A. Lopez",
    replacement: "Mara Patel",
    startDate: "Apr 08",
    status: "Matched",
    owner: "Dana Rios",
  },
  {
    branch: "Heritage Chapel - Dallas, TX",
    region: "Central",
    role: "Location Manager",
    triggeredBy: "Termination: J. Carter",
    replacement: "Open pipeline",
    startDate: "Pending",
    status: "Open",
    owner: "Elijah Brown",
  },
  {
    branch: "Crestview Care - Atlanta, GA",
    region: "South",
    role: "Embalmer",
    triggeredBy: "Retirement: T. Nguyen",
    replacement: "Reserved for R. Stewart",
    startDate: "Apr 15",
    status: "Reserved",
    owner: "Morgan Lee",
  },
  {
    branch: "Harbor Tribute - Newark, NJ",
    region: "Northeast",
    role: "Arrangement Counselor",
    triggeredBy: "Termination: L. Morris",
    replacement: "Open pipeline",
    startDate: "Pending",
    status: "Open",
    owner: "Avery Collins",
  },
  {
    branch: "Willow Rest - Denver, CO",
    region: "West",
    role: "Family Service Advisor",
    triggeredBy: "Transfer: P. Singh",
    replacement: "Dylan Reyes",
    startDate: "Apr 03",
    status: "Matched",
    owner: "Dana Rios",
  },
  {
    branch: "Grace & Co. - Nashville, TN",
    region: "South",
    role: "Funeral Attendant",
    triggeredBy: "Termination: C. Brooks",
    replacement: "Reserved for J. Mitchell",
    startDate: "Apr 11",
    status: "Reserved",
    owner: "Morgan Lee",
  },
  {
    branch: "Oakline Services - Chicago, IL",
    region: "Central",
    role: "Preneed Counselor",
    triggeredBy: "Termination: R. Foster",
    replacement: "Open pipeline",
    startDate: "Pending",
    status: "Open",
    owner: "Elijah Brown",
  },
];

const rosterBody = document.querySelector("#rosterBody");
const regionFilter = document.querySelector("#regionFilter");
const statusFilter = document.querySelector("#statusFilter");
const searchInput = document.querySelector("#searchInput");

function buildRegionOptions() {
  const uniqueRegions = [...new Set(roster.map((item) => item.region))];

  uniqueRegions.forEach((region) => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    regionFilter.append(option);
  });
}

function getStatusClass(status) {
  if (status === "Open") return "status-open";
  if (status === "Matched") return "status-matched";
  return "status-reserved";
}

function rowTemplate(item) {
  return `
    <tr>
      <td>${item.branch}</td>
      <td>${item.region}</td>
      <td>${item.role}</td>
      <td>${item.triggeredBy}</td>
      <td>${item.replacement}</td>
      <td>${item.startDate}</td>
      <td><span class="status-pill ${getStatusClass(item.status)}">${item.status}</span></td>
      <td>${item.owner}</td>
    </tr>
  `;
}

function renderRoster() {
  const selectedRegion = regionFilter.value;
  const selectedStatus = statusFilter.value;
  const query = searchInput.value.trim().toLowerCase();

  const filteredRows = roster.filter((item) => {
    const matchesRegion = selectedRegion === "all" || item.region === selectedRegion;
    const matchesStatus = selectedStatus === "all" || item.status === selectedStatus;
    const matchesQuery =
      query.length === 0 ||
      [item.branch, item.role, item.owner, item.replacement]
        .join(" ")
        .toLowerCase()
        .includes(query);

    return matchesRegion && matchesStatus && matchesQuery;
  });

  if (filteredRows.length === 0) {
    rosterBody.innerHTML = `
      <tr>
        <td colspan="8">No positions match this view. Try another region, status, or search term.</td>
      </tr>
    `;
    return;
  }

  rosterBody.innerHTML = filteredRows.map(rowTemplate).join("");
}

buildRegionOptions();
renderRoster();

regionFilter.addEventListener("change", renderRoster);
statusFilter.addEventListener("change", renderRoster);
searchInput.addEventListener("input", renderRoster);
