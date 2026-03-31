import { API_KEY } from "./config.js";

let dadosGlobais = null;

async function fetchWeather(city) {
  const response = await fetch(
    `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=7&lang=pt`
  );

  if (!response.ok) throw new Error();

  return response.json();
}

function renderBanner(apiData) {
  document.getElementById("sectionClima").innerHTML = `
    <div>
      <p>${apiData.location.name}, ${apiData.location.country}</p>
      <p>${apiData.location.localtime}</p>
    </div>
    <p>${Math.round(apiData.current.temp_c)}°</p>
  `;
}

function renderInfo(apiData) {
  document.getElementById("sectionInformacoes").innerHTML = `
    <div><p>Feels Like</p><p>${Math.round(apiData.current.feelslike_c)}°</p></div>
    <div><p>Humidity</p><p>${apiData.current.humidity}%</p></div>
    <div><p>Wind</p><p>${apiData.current.wind_kph} km/h</p></div>
    <div><p>Precipitation</p><p>${apiData.current.precip_mm} mm</p></div>
  `;
}

function renderDaily(apiData) {
  const dias = document.getElementById("sectionDias");
  dias.innerHTML = "";

  apiData.forecast.forecastday.forEach((d, index) => {
    const div = document.createElement("div");
    div.classList.add("dia");

    div.innerHTML = `
      <p>${new Date(d.date).toLocaleDateString("pt-BR", { weekday: "short" })}</p>
      <p>🌤️</p>
      <p><strong>${Math.round(d.day.maxtemp_c)}°</strong> ${Math.round(d.day.mintemp_c)}°</p>
    `;

    div.addEventListener("click", () => {
      atualizarHoras(index);
      atualizarSelecionado(index);
    });

    dias.appendChild(div);
  });

  atualizarSelecionado(0);
}

function atualizarSelecionado(index) {
  document.querySelectorAll(".dia").forEach((el, i) => {
    el.classList.toggle("ativo", i === index);
  });
}

function renderHourlySelector(apiData) {
  const direita = document.getElementById("sectionDireita");

  direita.innerHTML = `
    <div style="display:flex; justify-content:space-between;">
      <p>Hourly forecast</p>
      <select id="diaSemana"></select>
    </div>
  `;

  const select = document.getElementById("diaSemana");

  apiData.forecast.forecastday.forEach((d, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = new Date(d.date).toLocaleDateString("pt-BR", { weekday: "long" });
    select.appendChild(option);
  });

  select.addEventListener("change", (e) => {
    atualizarHoras(e.target.value);
    atualizarSelecionado(e.target.value);
  });

  atualizarHoras(0);
}

function atualizarHoras(index) {
  const direita = document.getElementById("sectionDireita");

  document.querySelectorAll(".hora").forEach(el => el.remove());

  const horas = dadosGlobais.forecast.forecastday[index].hour;

  horas.slice(12, 22).forEach(h => {
    const div = document.createElement("div");
    div.classList.add("hora");

    div.innerHTML = `
      <span>${h.time.split(" ")[1]}</span>
      <span>${Math.round(h.temp_c)}°</span>
    `;

    direita.appendChild(div);
  });
}

function renderPage(apiData) {
  dadosGlobais = apiData;
  renderBanner(apiData);
  renderInfo(apiData);
  renderDaily(apiData);
  renderHourlySelector(apiData);
}

async function carregarCidade(city) {
  try {
    const apiData = await fetchWeather(city);
    renderPage(apiData);
  } catch {
    alert("Erro ao buscar cidade");
  }
}

document.getElementById("buscar").addEventListener("click", () => {
  const cidade = document.getElementById("lugar").value;
  carregarCidade(cidade);
});

window.addEventListener("load", () => {
  carregarCidade("São Paulo");
});