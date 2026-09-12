(() => {
  "use strict";

  /* ============ NEIGHBOURHOOD DATA ============ */
  // Grouped by borough so the neighbourhood field can suggest relevant options.
  const BOROUGHS = {
    "Manhattan": ["Battery Park City","Chelsea","Chinatown","Civic Center","East Harlem","East Village","Financial District","Flatiron District","Gramercy","Greenwich Village","Harlem","Hell's Kitchen","Inwood","Kips Bay","Little Italy","Lower East Side","Marble Hill","Midtown","Morningside Heights","Murray Hill","NoHo","Nolita","Roosevelt Island","SoHo","Stuyvesant Town","Theater District","Tribeca","Two Bridges","Upper East Side","Upper West Side","Washington Heights","West Village"],
    "Brooklyn": ["Bath Beach","Bay Ridge","Bedford-Stuyvesant","Bensonhurst","Bergen Beach","Boerum Hill","Borough Park","Brighton Beach","Brooklyn Heights","Brownsville","Bushwick","Canarsie","Carroll Gardens","Clinton Hill","Cobble Hill","Columbia St","Coney Island","Crown Heights","Cypress Hills","DUMBO","Downtown Brooklyn","Dyker Heights","East Flatbush","East New York","Flatbush","Flatlands","Fort Greene","Fort Hamilton","Gowanus","Gravesend","Greenpoint","Kensington","Manhattan Beach","Midwood","Mill Basin","Navy Yard","Park Slope","Prospect Heights","Prospect-Lefferts Gardens","Red Hook","Sea Gate","Sheepshead Bay","South Slope","Sunset Park","Vinegar Hill","Williamsburg","Windsor Terrace"],
    "Queens": ["Arverne","Astoria","Bay Terrace","Bayside","Bayswater","Belle Harbor","Bellerose","Breezy Point","Briarwood","Cambria Heights","College Point","Corona","Ditmars Steinway","Douglaston","East Elmhurst","Edgemere","Elmhurst","Far Rockaway","Flushing","Forest Hills","Fresh Meadows","Glendale","Hollis","Holliswood","Howard Beach","Jackson Heights","Jamaica","Jamaica Estates","Jamaica Hills","Kew Gardens","Kew Gardens Hills","Laurelton","Little Neck","Long Island City","Maspeth","Middle Village","Neponsit","Ozone Park","Queens Village","Rego Park","Richmond Hill","Ridgewood","Rockaway Beach","Rosedale","South Ozone Park","Springfield Gardens","St. Albans","Sunnyside","Whitestone","Woodhaven","Woodside"],
    "Bronx": ["Allerton","Baychester","Belmont","Bronxdale","Castle Hill","City Island","Claremont Village","Clason Point","Co-op City","Concourse","Concourse Village","Eastchester","Edenwald","East Morrisania","Fieldston","Fordham","Highbridge","Hunts Point","Kingsbridge","Longwood","Melrose","Morris Heights","Morris Park","Morrisania","Mott Haven","Mount Eden","Mount Hope","North Riverdale","Norwood","Olinville","Parkchester","Pelham Bay","Pelham Gardens","Port Morris","Riverdale","Schuylerville","Soundview","Spuyten Duyvil","Throgs Neck","Tremont","Unionport","University Heights","Van Nest","Wakefield","West Farms","Westchester Square","Williamsbridge","Woodlawn"],
    "Staten Island": ["Arden Heights","Arrochar","Bay Terrace, Staten Island","Bull's Head","Castleton Corners","Clifton","Concord","Dongan Hills","Eltingville","Emerson Hill","Graniteville","Grant City","Great Kills","Grymes Hill","Howland Hook","Huguenot","Mariners Harbor","Midland Beach","New Brighton","New Dorp","New Dorp Beach","New Springville","Oakwood","Port Richmond","Prince's Bay","Randall Manor","Rosebank","Rossville","Shore Acres","Silver Lake","South Beach","St. George","Stapleton","Todt Hill","Tompkinsville","Tottenville","West Brighton","Westerleigh","Willowbrook"]
  };

  // A handful of realistic example listings to demo the tool.
  const EXAMPLES = [
    { latitude: 40.7484, longitude: -73.9857, price: 249, minimum_nights: 2, number_of_reviews: 87, reviews_per_month: 3.4, calculated_host_listings_count: 1, availability_365: 210, neighbourhood_group: "Manhattan", neighbourhood: "Midtown" },
    { latitude: 40.6782, longitude: -73.9442, price: 68, minimum_nights: 3, number_of_reviews: 142, reviews_per_month: 4.1, calculated_host_listings_count: 3, availability_365: 95, neighbourhood_group: "Brooklyn", neighbourhood: "Bedford-Stuyvesant" },
    { latitude: 40.7549, longitude: -73.9840, price: 45, minimum_nights: 1, number_of_reviews: 260, reviews_per_month: 6.8, calculated_host_listings_count: 8, availability_365: 320, neighbourhood_group: "Manhattan", neighbourhood: "Hell's Kitchen" },
    { latitude: 40.7282, longitude: -73.9942, price: 120, minimum_nights: 4, number_of_reviews: 19, reviews_per_month: 0.6, calculated_host_listings_count: 1, availability_365: 40, neighbourhood_group: "Manhattan", neighbourhood: "East Village" },
    { latitude: 40.6501, longitude: -73.9496, price: 55, minimum_nights: 2, number_of_reviews: 33, reviews_per_month: 1.8, calculated_host_listings_count: 2, availability_365: 150, neighbourhood_group: "Brooklyn", neighbourhood: "Flatbush" }
  ];

  const CLASS_ORDER = ["Entire home/apt", "Private room", "Shared room"];

  /* ============ ELEMENT REFS ============ */
  const form = document.getElementById("predict-form");
  const boroughSelect = document.getElementById("neighbourhood_group");
  const neighbourhoodInput = document.getElementById("neighbourhood");
  const neighbourhoodList = document.getElementById("neighbourhood-list");
  const availabilityInput = document.getElementById("availability_365");
  const availabilityOut = document.getElementById("availability_365_out");
  const submitBtn = document.getElementById("submit-btn");
  const statusEl = document.getElementById("status");
  const exampleBtn = document.getElementById("example-btn");
  const apiBaseInput = document.getElementById("api-base");
  const verdictBox = document.getElementById("verdict");
  const verdictValue = document.getElementById("verdict-value");

  /* ============ SETUP: BOROUGH / NEIGHBOURHOOD ============ */
  function populateBoroughs() {
    Object.keys(BOROUGHS).forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      boroughSelect.appendChild(opt);
    });
    boroughSelect.value = "Manhattan";
    refreshNeighbourhoodList();
  }

  function refreshNeighbourhoodList() {
    const list = BOROUGHS[boroughSelect.value] || [];
    neighbourhoodList.innerHTML = "";
    list.forEach((n) => {
      const opt = document.createElement("option");
      opt.value = n;
      neighbourhoodList.appendChild(opt);
    });
  }

  boroughSelect.addEventListener("change", refreshNeighbourhoodList);

  /* ============ SETUP: AVAILABILITY SLIDER ============ */
  availabilityInput.addEventListener("input", () => {
    availabilityOut.textContent = availabilityInput.value;
  });

  /* ============ SETUP: SKYLINE WINDOWS ============ */
  const COLS = 5;
  const buildings = Array.from(document.querySelectorAll(".building")).map((el) => {
    const rows = parseInt(getComputedStyle(el).getPropertyValue("--rows"), 10) ||
                 parseInt(el.style.getPropertyValue("--rows"), 10) || 8;
    const svg = el.querySelector(".building-svg");
    const viewBox = svg.viewBox.baseVal;
    const windows = [];
    const marginX = 8, marginY = 8, gap = 3;
    const usableW = viewBox.width - marginX * 2;
    const usableH = viewBox.height - marginY * 2;
    const cellW = (usableW - gap * (COLS - 1)) / COLS;
    const cellH = (usableH - gap * (rows - 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < COLS; c++) {
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        const x = marginX + c * (cellW + gap);
        // row 0 = bottom of the building
        const y = marginY + (rows - 1 - r) * (cellH + gap);
        rect.setAttribute("x", x.toFixed(2));
        rect.setAttribute("y", y.toFixed(2));
        rect.setAttribute("width", cellW.toFixed(2));
        rect.setAttribute("height", cellH.toFixed(2));
        rect.setAttribute("rx", "1");
        rect.classList.add("window");
        if (Math.random() < 0.06) rect.classList.add("flicker");
        svg.appendChild(rect);
        windows.push(rect);
      }
    }
    return { el, windows, className: el.dataset.class, pctEl: el.querySelector("[data-pct]") };
  });

  function paintSkyline(probabilities) {
    // probabilities: { "Entire home/apt": 0.6, "Private room": 0.3, "Shared room": 0.1 }
    let winner = null, winnerP = -1;
    buildings.forEach((b) => {
      const p = probabilities[b.className] || 0;
      if (p > winnerP) { winnerP = p; winner = b.className; }
    });

    buildings.forEach((b) => {
      const p = probabilities[b.className] || 0;
      const litCount = Math.round(p * b.windows.length);
      b.pctEl.textContent = Math.round(p * 100) + "%";
      b.el.classList.toggle("is-winner", b.className === winner);

      b.windows.forEach((win, i) => {
        const shouldLight = i < litCount;
        const delay = shouldLight ? (i / b.windows.length) * 500 : 0;
        win.style.transitionDelay = delay + "ms";
        win.classList.remove("flicker");
        win.classList.toggle("lit", shouldLight);
      });
    });

    return winner;
  }

  function resetSkyline() {
    buildings.forEach((b) => {
      b.pctEl.textContent = "—";
      b.el.classList.remove("is-winner");
      b.windows.forEach((win) => {
        win.style.transitionDelay = "0ms";
        win.classList.remove("lit");
      });
    });
    verdictBox.hidden = true;
  }

  /* ============ EXAMPLES ============ */
  let exampleCursor = 0;
  function fillExample() {
    const data = EXAMPLES[exampleCursor % EXAMPLES.length];
    exampleCursor++;
    boroughSelect.value = data.neighbourhood_group;
    refreshNeighbourhoodList();
    neighbourhoodInput.value = data.neighbourhood;
    document.getElementById("latitude").value = data.latitude;
    document.getElementById("longitude").value = data.longitude;
    document.getElementById("price").value = data.price;
    document.getElementById("minimum_nights").value = data.minimum_nights;
    document.getElementById("number_of_reviews").value = data.number_of_reviews;
    document.getElementById("reviews_per_month").value = data.reviews_per_month;
    document.getElementById("calculated_host_listings_count").value = data.calculated_host_listings_count;
    availabilityInput.value = data.availability_365;
    availabilityOut.textContent = data.availability_365;
    resetSkyline();
    setStatus("", "");
  }

  exampleBtn.addEventListener("click", fillExample);

  /* ============ API BASE PERSISTENCE ============ */
  const STORAGE_KEY = "nyc_predictor_api_base";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const isStaleLocalAddress = saved && /^(https?:\/\/)?(127\.0\.0\.1|localhost)/i.test(saved);
    if (saved && !isStaleLocalAddress) {
      apiBaseInput.value = saved;
    } else if (isStaleLocalAddress) {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) { /* localStorage unavailable, ignore */ }

  apiBaseInput.addEventListener("change", () => {
    try { localStorage.setItem(STORAGE_KEY, apiBaseInput.value.trim()); } catch (e) {}
  });

  /* ============ STATUS HELPERS ============ */
  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.classList.remove("is-error", "is-ok");
    if (type === "error") statusEl.classList.add("is-error");
    if (type === "ok") statusEl.classList.add("is-ok");
  }

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
  }

  /* ============ SUBMIT ============ */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const payload = {
      latitude: parseFloat(document.getElementById("latitude").value),
      longitude: parseFloat(document.getElementById("longitude").value),
      price: parseFloat(document.getElementById("price").value),
      minimum_nights: parseInt(document.getElementById("minimum_nights").value, 10),
      number_of_reviews: parseInt(document.getElementById("number_of_reviews").value, 10),
      reviews_per_month: parseFloat(document.getElementById("reviews_per_month").value),
      calculated_host_listings_count: parseInt(document.getElementById("calculated_host_listings_count").value, 10),
      availability_365: parseInt(availabilityInput.value, 10),
      neighbourhood_group: boroughSelect.value,
      neighbourhood: neighbourhoodInput.value.trim()
    };

    const base = apiBaseInput.value.trim().replace(/\/$/, "");
    if (!base) {
      setStatus("Enter an API server address first.", "error");
      return;
    }

    setLoading(true);
    setStatus("Sending listing details to the model…", "");
    verdictBox.hidden = true;

    try {
      const res = await fetch(base + "/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        let detail = "";
        try {
          const errJson = await res.json();
          detail = errJson.detail ? " — " + JSON.stringify(errJson.detail) : "";
        } catch (_) {}
        throw new Error("Server responded with " + res.status + detail);
      }

      const data = await res.json();
      const probs = {};
      CLASS_ORDER.forEach((name, i) => { probs[name] = data.Probability[i]; });

      const winner = paintSkyline(probs);
      verdictValue.textContent = data.Predicted_room_type || winner;
      verdictBox.hidden = false;
      setStatus("Prediction complete.", "ok");
    } catch (err) {
      setStatus(
        "Couldn't reach the prediction server at " + base + ". Make sure the FastAPI app is running there and CORS is allowed. (" + err.message + ")",
        "error"
      );
    } finally {
      setLoading(false);
    }
  });

  /* ============ INIT ============ */
  populateBoroughs();
})();
