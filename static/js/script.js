document.addEventListener("DOMContentLoaded", async () => {
  const longitudeInput = document.getElementById("longitude");
  const latitudeInput = document.getElementById("latitude");
  const loader = document.getElementById("loader");
  let listHopital = [];

  let map = null;
  let routingControl = null;
  let currentUserPosition = { longitude: 0, latitude: 0 };

  function updateFormInputs(coord) {
    longitudeInput.value = coord.longitude;
    latitudeInput.value = coord.latitude;
  }

  function showLoader() {
    loader.classList.remove("loader-hidden");
  }

  function hideLoader() {
    loader.classList.add("loader-hidden");
  }

  function renderHospitalList() {
    const container = document.getElementById("hospital-list");

    if (!container) {
      return;
    }

    if (!Array.isArray(listHopital) || listHopital.length === 0) {
      container.innerHTML = '<div class="hospital-empty">Aucun hôpital disponible pour le moment.</div>';
      return;
    }

    container.innerHTML = "";

    const fragment = document.createDocumentFragment();

    listHopital.forEach((hospital) => {
      const item = document.createElement("div");
      item.className = "hospital-item";
      item.dataset.nom = hospital.nom || "";
      item.dataset.longitude = hospital.longitude ?? "";
      item.dataset.latitude = hospital.latitude ?? "";
      item.setAttribute("role", "button");
      item.tabIndex = 0;

      item.innerHTML = `
        <div class="hospital-item-name">${hospital.nom || "Hôpital"}</div>
      `;

      item.addEventListener("click", () => {
        if (hospital.latitude != null && hospital.longitude != null) {
          drawRoute(currentUserPosition, hospital);
        }
      });

      item.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          item.click();
        }
      });

      fragment.appendChild(item);
    });

    container.appendChild(fragment);
  }

  function getUserPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const errorMsg = "La géolocalisation n'est pas supportée par ce navigateur.";
        console.error(errorMsg);
        return reject(new Error(errorMsg));
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            longitude: position.coords.longitude,
            latitude: position.coords.latitude,
          };
          console.log(`Position détectée : Lat ${coords.latitude}, Lng ${coords.longitude}`);
          resolve(coords);
        },
        (erreur) => {
          console.error("Erreur de géolocalisation : " + erreur.message);
          reject(erreur);
        },
      );
    });
  }

  async function getNearestHospital(position) {
    try {
      const response = await fetch("/getHospital", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(position),
      });

      if (!response.ok) {
        throw new Error("Une erreur est survenue lors de la recherche de l'hôpital");
      }

      return await response.json();
    } catch (error) {
      console.error("Une erreur est survenue: ", error);
    }
  }

  function drawRoute(userPosition, hospital) {
    const userLatLng = L.latLng(userPosition.latitude, userPosition.longitude);
    const hospitalLatLng = L.latLng(hospital.latitude, hospital.longitude);

    if (!map) {
      map = L.map("map", { zoomControl: true });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);
    }

    map.setView(
      [
        (userLatLng.lat + hospitalLatLng.lat) / 2,
        (userLatLng.lng + hospitalLatLng.lng) / 2,
      ],
      13,
    );

    if (typeof L !== "undefined" && L.Routing && typeof L.Routing.control === "function") {
      if (routingControl) {
        map.removeControl(routingControl);
        routingControl = null;
      }

        routingControl = L.Routing.control({
          waypoints: [userLatLng, hospitalLatLng],
          routeWhileDragging: true,
          router: L.Routing.osrmv1({
            serviceUrl: "https://router.project-osrm.org/route/v1",
          }),
          lineOptions: {
            styles: [{ color: "#ff0000", opacity: 0.8, weight: 5 }],
          },
          show: true,
          addWaypoints: false,
          fitSelectedRoutes: true,
          showAlternatives: false,
          createMarker: function (i, waypoint, n) {
            let labelText = "";
            let markerClass = "";

            if (i === 0) {
              labelText = "Ma Position";
              markerClass = "user-label";
            } else if (i === n - 1) {
              labelText = hospital.nom || "Hôpital";
              markerClass = "hospital-label";
            }

            const customIcon = L.divIcon({
              className: "custom-marker-container",
              html: `
                <div class="marker-pin ${markerClass}"></div>
                <div class="marker-label">${labelText}</div>
              `,
              iconSize: [30, 42],
              iconAnchor: [15, 42],
            });

            return L.marker(waypoint.latLng, { icon: customIcon });
          },
        }).addTo(map);

    } else {
      console.error("Leaflet Routing Machine non chargé : L.Routing est indéfini.");
    }
  }

  async function changePosition(lat, lng){
    if (!isNaN(lat) && !isNaN(lng)) {
        currentUserPosition.latitude = lat;
        currentUserPosition.longitude = lng;

        const hospitals = await getNearestHospital(currentUserPosition);
        const hospital = hospitals.nearest_hospital;
        listHopital = hospitals.hospitals_around || [];
        renderHospitalList();
        if (hospital) {
            drawRoute(currentUserPosition, hospital);
        }
    } else {
        alert("Veuillez saisir des coordonnées numériques valides.");
    }
  }

  try {
    showLoader();
    currentUserPosition = await getUserPosition();
    updateFormInputs(currentUserPosition);

    const hospitals = await getNearestHospital(currentUserPosition);
    const hospital = hospitals.nearest_hospital;
    listHopital = hospitals.hospitals_around || [];
    renderHospitalList();
    if (hospital) {
      drawRoute(currentUserPosition, hospital);
      hideLoader();
    }
  } catch (err) {
    console.error("Impossible d'initialiser la carte à l'ouverture :", err);
  }

  document.getElementById("btn-change-position").addEventListener("click", async () => {
      const lat = parseFloat(latitudeInput.value);
      const lng = parseFloat(longitudeInput.value);
      changePosition(lat, lng);
  });
});