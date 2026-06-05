let saatlikVeriler = [];

function havaIkonu(kod){


if([0].includes(kod)) return "☀️";
if([1,2,3].includes(kod)) return "⛅";
if([45,48].includes(kod)) return "🌫️";
if([51,53,55,61,63,65,80,81,82].includes(kod)) return "🌧️";
if([71,73,75,77,85,86].includes(kod)) return "❄️";
if([95,96,99].includes(kod)) return "⛈️";

return "☁️";


}

async function havaDurumuGetir(){


const sehir = document.getElementById("sehir").value.trim();

if(sehir === ""){
    alert("Lütfen şehir giriniz.");
    return;
}

try{

    const geoUrl =
    `https://geocoding-api.open-meteo.com/v1/search?name=${sehir}&count=1&language=tr&format=json`;

    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();

    if(!geoData.results){
        document.getElementById("sonuc").innerHTML =
        "<h2>Şehir bulunamadı.</h2>";
        return;
    }

    const sehirBilgi = geoData.results[0];

    const latitude = sehirBilgi.latitude;
    const longitude = sehirBilgi.longitude;

    const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&hourly=temperature_2m&forecast_days=5`;

    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    saatlikVeriler = weatherData.hourly;

    document.getElementById("sonuc").innerHTML = `

    <div class="sonuc-karti">

        <h2>
            📍 ${sehirBilgi.name}
        </h2>

        <div class="ana-sicaklik">
            ${weatherData.current.temperature_2m}°C
        </div>

        <h2>
            ${havaIkonu(weatherData.current.weather_code)}
        </h2>

        <div class="detaylar">

            <div class="detay-item">
                <h3>💧 Nem</h3>
                <p>${weatherData.current.relative_humidity_2m}%</p>
            </div>

            <div class="detay-item">
                <h3>🌬️ Rüzgar</h3>
                <p>${weatherData.current.wind_speed_10m} km/s</p>
            </div>

            <div class="detay-item">
                <h3>🌍 Ülke</h3>
                <p>${sehirBilgi.country || "-"}</p>
            </div>

        </div>

    </div>
    `;

    besGunlukTahmin(weatherData.daily);

}
catch(error){

    console.log(error);

    document.getElementById("sonuc").innerHTML =
    "<h2>Veriler alınırken hata oluştu.</h2>";
}


}

function besGunlukTahmin(gunluk){


const gunler = [
    "Pazar",
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi"
];

let html = "";

for(let i = 0; i < gunluk.time.length; i++){

    const tarih = new Date(gunluk.time[i]);

    html += `
    <div class="gun-karti" onclick="gunDetayi(${i})">

        <h3>${gunler[tarih.getDay()]}</h3>

        <h2>
            ${havaIkonu(gunluk.weather_code[i])}
        </h2>

        <div class="derece">
            ${gunluk.temperature_2m_max[i]}°
        </div>

        <p>
            Min: ${gunluk.temperature_2m_min[i]}°
        </p>

    </div>
    `;
}

document.getElementById("besGunlukTahmin").innerHTML = html;


}

function gunDetayi(gunIndex){


let html = "";

const baslangic = gunIndex * 24;

const bitis = baslangic + 24;

for(let i = baslangic; i < bitis; i += 3){

    const saat =
    saatlikVeriler.time[i].split("T")[1];

    html += `

    <div class="saat-kart">

        <h4>${saat}</h4>

        <p>
            🌡️ ${saatlikVeriler.temperature_2m[i]}°C
        </p>

    </div>

    `;
}

document.getElementById("gunDetay").innerHTML = `

<div class="detay-panel">

    <h2>
        🕒 Saatlik Tahmin
    </h2>

    <div class="saatlik-grid">

        ${html}

    </div>

</div>
`;


}

function enterKontrol(event){


if(event.key === "Enter"){
    havaDurumuGetir();
}


}
