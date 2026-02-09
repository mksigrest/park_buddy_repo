import * as map from "./map.js";
import * as ajax from "./ajax.js";
import * as storage from "./storage.js";
import * as fire from "./parks-viewer.js";

const lnglatNYS = [-75.71615970715911, 43.025810763917775];
const lnglatUSA = [-98.5696, 39.8282];

const storeName = "nys-parks-favorites";

let favoriteIds = storage.readFromLocalStorage(storeName);
if (!Array.isArray(favoriteIds)) favoriteIds = [];

let selectedPrk = null;

let btnAdd = document.querySelector("#btn-add");
let btnRmv = document.querySelector("#btn-rmv");

let geojson;

const getFeatureById = (id) => geojson.features.find(feature => feature.id === id);

const refreshFavorites = () => {
	const favoritesContainer = document.querySelector("#favorites-list");
	favoritesContainer.innerHTML = "";
	for (const id of favoriteIds){
		favoritesContainer.appendChild(createFavoriteElement(id));
	};

	storage.writeToLocalStorage(storeName, favoriteIds);
}

const showFeatureDetails = (id) => {
	console.log(`showFeatureDetails - id=${id}`);

	selectedPrk = id;
	const feature = getFeatureById(id);

	document.querySelector("#details-1").innerHTML = `Info for ${feature.properties.title}`;

	document.querySelector("#details-2").innerHTML = `
		<p><strong>Address:</strong> ${feature.properties.address}</p>
		<p><strong>Phone:</strong> <a href="tel: ${feature.properties.phone.replace(/\D/g, '')}"> ${feature.properties.phone}</a></p>
		<p><strong>Website:</strong> <a href=" ${feature.properties.url}" target="_blank"> ${feature.properties.url}</a></p>
	`;

	document.querySelector("#details-3").innerHTML = `${feature.properties.description}`;

	updateBtns();
};

const updateBtns = () => {
	if (!selectedPrk) {
		btnAdd.style.display = "none";
		btnRmv.style.display = "none";
		return
	}

	if (favoriteIds.includes(selectedPrk)) {
		btnAdd.style.display = "none";
		btnRmv.style.display = "inline-block";
	}
	else {
		btnAdd.style.display = "inline-block";
		btnRmv.style.display = "none";
	}
}

const createFavoriteElement = (id) => {
	const feature = getFeatureById(id);
	const a = document.createElement("a");
	a.className = "panel-block";
	a.id = feature.id;
	a.onclick = () => {
		showFeatureDetails(a.id);
		map.setZoomLevel(6);
		map.flyTo(feature.geometry.coordinates);
	};
	a.innerHTML = `
		<span class="panel-icon">
			<i class="fas fa-map-pin"></i>
		</span>
		${feature.properties.title}
	`;
	return a;
}

const setupUI = () => {
	document.querySelector("#btn1").onclick = () => {
		map.setZoomLevel(5.2);
		map.setPitchAndBearing(0,0);
		map.flyTo(lnglatNYS);
	};

	document.querySelector("#btn2").onclick = () => {
		map.setZoomLevel(5.5);
		map.setPitchAndBearing(45,0);
		map.flyTo(lnglatNYS);
	};

	document.querySelector("#btn3").onclick = () => {
		map.setZoomLevel(3);
		map.setPitchAndBearing(0,0);
		map.flyTo(lnglatUSA);
	};

	btnAdd.onclick = () => {
		if (selectedPrk && !favoriteIds.includes(selectedPrk)) {
			favoriteIds.push(selectedPrk);
			refreshFavorites();
			updateBtns();
			
			fire.updateLikes(selectedPrk, getFeatureById(selectedPrk).properties.title, 1);
		}
	}

	btnRmv.onclick = () => {
		if (selectedPrk) {
			favoriteIds = favoriteIds.filter(id => id !== selectedPrk);
			refreshFavorites();
			updateBtns();
			
			fire.updateLikes(selectedPrk, getFeatureById(selectedPrk).properties.title, -1);
		}
	}

	updateBtns();
	refreshFavorites();
}

const init = () => {
	map.initMap(lnglatNYS);
	ajax.downloadFile("data/parks.geojson", (str) => {
		geojson = JSON.parse(str);
		console.log(geojson);
		map.addMarkersToMap(geojson, showFeatureDetails);
		setupUI();
	});
};

init();