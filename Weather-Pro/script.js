const API_KEY="6ef3a43a24c74704969212258262006";

const searchInput=document.getElementById("searchInput");

const suggestions=document.getElementById("suggestions");

const weatherCard=document.getElementById("weatherCard");

const loader=document.getElementById("loader");

const error=document.getElementById("error");

const forecastContainer=document.getElementById("forecast");


// Clock

function updateClock(){
    document.getElementById("clock").innerText=
    new Date().toLocaleString();
}

setInterval(updateClock,1000);
updateClock();


// Dynamic Background

function setBackground(temp){

    const hour=new Date().getHours();

    let cls="";

    if(hour>=5 && hour<12)
        cls="morning";

    else if(hour>=12 && hour<17)
        cls="afternoon";

    else if(hour>=17 && hour<20)
        cls="evening";

    else
        cls="night";

    document.body.className=cls;
}


// Fetch Weather

async function getWeather(city){

    try{

        loader.classList.remove("hidden");

        error.classList.add("hidden");

        weatherCard.classList.add("hidden");

        const res=await fetch(
`https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=7&aqi=yes&alerts=no`
        );

        if(!res.ok){
            throw new Error();
        }

        const data=await res.json();

        displayWeather(data);

        saveRecent(city);

    }
    catch{

        error.classList.remove("hidden");

        error.innerText="City not found.";
    }
    finally{

        loader.classList.add("hidden");
    }
}


// Display Weather

function displayWeather(data){

    weatherCard.classList.remove("hidden");

    const current=data.current;

    const location=data.location;

    document.getElementById("city").innerText=location.name;

    document.getElementById("country").innerText=location.country;

    document.getElementById("temp").innerText=
    `${current.temp_c}°C`;

    document.getElementById("condition").innerText=
    current.condition.text;

    document.getElementById("icon").src=
    current.condition.icon;

    document.getElementById("feelsLike").innerText=
    `Feels Like ${current.feelslike_c}°C`;

    document.getElementById("humidity").innerText=
    current.humidity+"%";

    document.getElementById("wind").innerText=
    current.wind_kph+" km/h";

    document.getElementById("uv").innerText=
    current.uv;

    document.getElementById("pressure").innerText=
    current.pressure_mb;

    document.getElementById("visibility").innerText=
    current.vis_km+" km";

    document.getElementById("aqi").innerText=
    Math.round(current.air_quality.pm2_5);

    document.getElementById("localTime").innerText=
    location.localtime;

    document.getElementById("lastUpdated").innerText=
    current.last_updated;

    document.getElementById("sunrise").innerText=
    data.forecast.forecastday[0].astro.sunrise;

    document.getElementById("sunset").innerText=
    data.forecast.forecastday[0].astro.sunset;

    setBackground(current.temp_c);

    renderForecast(data.forecast.forecastday);

    renderWeekend(data.forecast.forecastday);
}


// Forecast

function renderForecast(days){

    forecastContainer.innerHTML="";

    days.forEach(day=>{

        const date=new Date(day.date);

        forecastContainer.innerHTML+=`
        <div class="forecast-card">
            <h4>
            ${date.toLocaleDateString("en-US",
            {weekday:"short"})}
            </h4>

            <img src="${day.day.condition.icon}" class="mx-auto">

            <p>${day.day.maxtemp_c}°</p>

            <p>${day.day.mintemp_c}°</p>

            <p>☔ ${day.day.daily_chance_of_rain}%</p>
        </div>
        `;
    });
}


// Weekend Predictor

function renderWeekend(days){

    const weekend=document.getElementById("weekendCard");

    const saturday=days.find(d=>
    new Date(d.date).getDay()===6);

    if(!saturday){
        weekend.classList.add("hidden");
        return;
    }

    weekend.classList.remove("hidden");

    weekend.innerHTML=`
    <h3 class="text-xl font-bold mb-2">
    Weekend Predictor
    </h3>

    <p>
    ${saturday.day.condition.text}
    </p>
    `;
}


// Search Suggestions

searchInput.addEventListener("input",
async()=>{

    const query=searchInput.value;

    if(query.length<2){

        suggestions.classList.add("hidden");

        return;
    }

    const res=await fetch(
`https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${query}`
    );

    const data=await res.json();

    suggestions.innerHTML="";

    data.forEach(city=>{

        const div=document.createElement("div");

        div.innerText=
        `${city.name}, ${city.country}`;

        div.onclick=()=>{

            searchInput.value=city.name;

            suggestions.classList.add("hidden");

            getWeather(city.name);
        };

        suggestions.appendChild(div);
    });

    suggestions.classList.remove("hidden");
});


// Recent Cities

function saveRecent(city){

    let cities=
    JSON.parse(localStorage.getItem("cities")) || [];

    cities=cities.filter(c=>c!==city);

    cities.unshift(city);

    cities=cities.slice(0,5);

    localStorage.setItem(
        "cities",
        JSON.stringify(cities)
    );

    loadRecent();
}

function loadRecent(){

    const cities=
    JSON.parse(localStorage.getItem("cities")) || [];

    const container=
    document.getElementById("recentCities");

    container.innerHTML="";

    cities.forEach(city=>{

        const btn=document.createElement("button");

        btn.className=
        "px-3 py-2 bg-white/20 rounded-full";

        btn.innerText=city;

        btn.onclick=()=>getWeather(city);

        container.appendChild(btn);
    });
}

loadRecent();

getWeather("Kolkata");