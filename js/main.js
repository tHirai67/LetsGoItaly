document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
    });
  }

  const slides = Array.from(document.querySelectorAll(".day-slide"));
  if (slides.length) {
    const count = document.querySelector("#slide-count");
    const dots = document.querySelector("#slide-dots");
    let activeSlide = 0;
    const showSlide = (index) => {
      activeSlide = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === activeSlide;
        slide.classList.toggle("active", active);
        slide.hidden = !active;
      });
      if (count) count.textContent = `DAY ${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      if (dots) {
        Array.from(dots.children).forEach((dot, dotIndex) => {
          dot.classList.toggle("active", dotIndex === activeSlide);
          dot.setAttribute("aria-current", dotIndex === activeSlide ? "step" : "false");
        });
      }
      if (history.replaceState) history.replaceState(null, "", `#${slides[activeSlide].id}`);
    };

    if (dots) {
      slides.forEach((slide, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "slide-dot";
        button.setAttribute("aria-label", `${index + 1}日目へ`);
        button.addEventListener("click", () => showSlide(index));
        dots.append(button);
      });
    }

    const hashIndex = slides.findIndex((slide) => `#${slide.id}` === location.hash);
    showSlide(hashIndex >= 0 ? hashIndex : 0);
    document.querySelector("#prev-day")?.addEventListener("click", () => showSlide(activeSlide - 1));
    document.querySelector("#next-day")?.addEventListener("click", () => showSlide(activeSlide + 1));

    document.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
      if (event.key === "ArrowRight") showSlide(activeSlide + 1);
    });

    const slider = document.querySelector("#day-slider");
    let touchStartX = null;
    slider?.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
    slider?.addEventListener("touchend", (event) => {
      if (touchStartX === null) return;
      const distance = event.changedTouches[0].screenX - touchStartX;
      if (Math.abs(distance) > 55) showSlide(activeSlide + (distance < 0 ? 1 : -1));
      touchStartX = null;
    }, { passive: true });
  }

  const spotCards = Array.from(document.querySelectorAll(".spot-card[data-city]"));
  const dateButtons = Array.from(document.querySelectorAll("[data-trip-date]"));
  const routePanel = document.querySelector("#selected-day-route");
  const dayPlans = {
    "2027-02-06": { city: "rome", title: "ローマ到着日", route: [["spanish", "スペイン広場"]], note: "到着後は体力に合わせて短く散策。無理なら休息を優先します。" },
    "2027-02-07": { city: "rome", title: "古代ローマ遺跡", route: [["colosseum", "コロッセオ（内部）"], ["arch", "コンスタンティヌス帝の凱旋門"], ["caracalla", "カラカラ浴場"], ["palatine", "パラティーノの丘", "forum"], ["forum", "フォロ・ロマーノ"]], note: "10時ごろ開始の目安。昼食後にパラティーノの丘・フォロへ。第1日曜の混雑と冬季の開館時間によって全て回れない可能性があります。" },
    "2027-02-08": { city: "rome", title: "ローマ歴史地区", route: [["trevi", "トレヴィの泉"], ["pantheon", "パンテオン"], ["navona", "ナヴォーナ広場"], ["truth", "真実の口"]], note: "中心部を巡り、最後に真実の口へ向かう予定です。" },
    "2027-02-09": { city: "rome", title: "バチカン周辺", route: [["vatican", "バチカン美術館 → システィーナ礼拝堂"], ["basilica", "サン・ピエトロ大聖堂"], ["castel-santangelo", "サンタンジェロ城"]], note: "バチカン美術館とサンタンジェロ城の両方を訪問先として確定。城は2/9の午後に組み込みます。" },
    "2027-02-10": { city: "florence", title: "フィレンツェ到着日", route: [["florence-duomo", "ドゥオーモ大聖堂（無料入場・予定）"], ["uffizi", "ウフィツィ美術館"], ["ponte-vecchio", "ヴェッキオ橋"]], note: "10:55発・12:31着の列車移動後、昼食と荷物預けを済ませてからドゥオーモ大聖堂・ウフィツィ美術館へ。翌日は基本的に自由時間とし、ドゥオーモは前日に入れなかった場合のみ予備で訪問します。" },
    "2027-02-11": { cities: ["florence", "venice"], title: "自由時間とベネツィアへの移動", route: [["florence-duomo", "ドゥオーモ（前日に行けなかった場合の予備）", "florence-duomo"]], note: "午前は自由時間。ドゥオーモに前日入れなかった場合だけ、列車前に立ち寄ります。13:30発・15:55着の列車移動後は観光予定を入れず自由に過ごします。地図のルートも予備の立ち寄り先として表示しています。" },
    "2027-02-12": { city: "venice", title: "ベネツィア観光日", route: [["san-marco", "サン・マルコ広場・大聖堂"], ["doges", "ドゥカーレ宮殿（候補）"], ["gondola", "ゴンドラ遊覧"], ["rialto", "リアルト橋"], ["grand-canal", "大運河"], ["dorsoduro", "ドルソドゥーロ（自由散策候補）"]], note: "大聖堂と昼のゴンドラを軸に、宮殿や散策は所要時間を見て調整します。" },
    "2027-02-13": { city: "venice", title: "ベネツィア出発日", route: [], note: "観光は入れず、空港移動と15:25発のフライトを優先します。" },
    "2027-02-14": { city: null, title: "帰国日", route: [], note: "ドバイ乗り継ぎ後、17:20に成田到着予定です。" }
  };
  let selectedDate = "all";

  const maps = {};
  const mapMarkers = {};
  const routeLines = {};
  const routeRequests = {};
  const routeCache = new Map();
  const mapSpots = {
    rome: [
      ["trevi", "トレヴィの泉", 41.9009, 12.4833], ["spanish", "スペイン広場", 41.9059, 12.4823],
      ["colosseum", "コロッセオ", 41.8902, 12.4922], ["palatine", "パラティーノの丘", 41.8895, 12.4883, "forum"],
      ["forum", "フォロ・ロマーノ", 41.8925, 12.4853],
      ["arch", "コンスタンティヌス帝の凱旋門", 41.8899, 12.4885], ["truth", "真実の口", 41.8884, 12.4814],
      ["caracalla", "カラカラ浴場", 41.8792, 12.4923],
      ["vatican", "バチカン美術館", 41.9065, 12.4536], ["basilica", "サン・ピエトロ大聖堂", 41.9022, 12.4539],
      ["castel-santangelo", "サンタンジェロ城", 41.9031, 12.4663],
      ["navona", "ナヴォーナ広場", 41.8992, 12.4731], ["pantheon", "パンテオン", 41.8986, 12.4769]
    ],
    florence: [
      ["florence-duomo", "サンタ・マリア・デル・フィオーレ大聖堂", 43.7731, 11.2560], ["uffizi", "ウフィツィ美術館", 43.7678, 11.2553],
      ["ponte-vecchio", "ヴェッキオ橋", 43.7679, 11.2531], ["signoria", "シニョリーア広場", 43.7694, 11.2559]
    ],
    venice: [
      ["san-marco", "サン・マルコ広場・大聖堂", 45.4342, 12.3388], ["doges", "ドゥカーレ宮殿", 45.4337, 12.3400],
      ["rialto", "リアルト橋", 45.4380, 12.3359], ["grand-canal", "大運河", 45.4370, 12.3270], ["dorsoduro", "ドルソドゥーロ地区", 45.4310, 12.3260]
    ]
  };
  const mapConfig = {
    rome: {
      center: [41.8975, 12.4705], zoom: 13,
      stay: {
        position: [41.9061, 12.4893], name: "Vladimiro",
        address: "Via Aurora, 37, 00187 Roma RM, Italia",
        url: "https://www.openstreetmap.org/search?query=Vladimiro%2C%20Via%20Aurora%2C%2037%2C%2000187%20Roma%20RM%2C%20Italy"
      }
    },
    florence: {
      center: [43.7705, 11.2530], zoom: 14,
      stay: {
        position: [43.7737, 11.2485], name: "Halal Kebab",
        address: "Via Santa Caterina da Siena, 50123 Firenze FI, Italia",
        url: "https://www.openstreetmap.org/search?query=Halal%20Kebab%2C%20Via%20Santa%20Caterina%20da%20Siena%2C%2050123%20Firenze%20FI%2C%20Italy"
      }
    },
    venice: {
      center: [45.4340, 12.3320], zoom: 14,
      stay: {
        position: [45.4315, 12.3263], name: "La Toletta",
        address: "Fondamenta Toletta, 1309, 30123 Venezia VE, Italia",
        url: "https://www.openstreetmap.org/search?query=La%20Toletta%2C%20Fondamenta%20Toletta%2C%201309%2C%2030123%20Venezia%20VE%2C%20Italy"
      }
    }
  };

  function initializeMap(city) {
    if (maps[city]) {
      maps[city].invalidateSize();
      return;
    }
    const target = document.querySelector(`#map-${city}`);
    if (!target) return;
    if (!window.L) {
      target.innerHTML = '<p class="map-error">地図を読み込めませんでした。インターネット接続を確認してください。<br><a href="https://www.openstreetmap.org/" target="_blank" rel="noopener">OpenStreetMapを開く ↗</a></p>';
      return;
    }

    const config = mapConfig[city];
    const map = L.map(target, { zoomControl: false }).setView(config.center, config.zoom);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
    }).addTo(map);
    L.control.zoom({ position: "topright" }).addTo(map);
    mapMarkers[city] = [];
    mapSpots[city].forEach(([id, name, lat, lng, cardId = id]) => {
      const card = document.getElementById(cardId);
      const visitDate = card?.querySelector(".spot-index")?.textContent.split("·")[1]?.trim() || "";
      const popupContent = document.createElement("div");
      popupContent.className = "map-popup";
      const title = document.createElement("strong");
      title.textContent = name;
      popupContent.append(title);
      if (visitDate) {
        const date = document.createElement("span");
        date.textContent = `訪問予定：${visitDate}`;
        popupContent.append(date);
      }
      const link = document.createElement("a");
      link.href = `#${cardId}`;
      link.dataset.mapSpot = cardId;
      link.textContent = "詳細を見る ↗";
      popupContent.append(link);
      const marker = L.marker([lat, lng], {
        icon: L.divIcon({
          className: "custom-map-marker",
          html: '<span class="map-marker" aria-hidden="true"></span>',
          iconSize: [30, 38],
          iconAnchor: [15, 38],
          popupAnchor: [0, -35]
        })
      }).addTo(map).bindPopup(popupContent);
      mapMarkers[city].push({ id, marker });
    });
    const stayPopupContent = document.createElement("div");
    stayPopupContent.className = "map-popup";
    const stayTitle = document.createElement("strong");
    stayTitle.textContent = `宿泊場所の目印：${config.stay.name}`;
    const stayAddress = document.createElement("span");
    stayAddress.textContent = config.stay.address;
    const stayNote = document.createElement("small");
    stayNote.textContent = "宿泊施設ではなく、共有いただいた近隣店舗のおおよその位置です。";
    const stayLink = document.createElement("a");
    stayLink.href = config.stay.url;
    stayLink.target = "_blank";
    stayLink.rel = "noopener";
    stayLink.textContent = "OpenStreetMapで場所を見る ↗";
    stayPopupContent.append(stayTitle, stayAddress, stayNote, stayLink);
    L.marker(config.stay.position, {
      icon: L.divIcon({
        className: "custom-map-marker custom-map-marker-stay",
        html: '<span class="map-marker map-marker-stay" aria-hidden="true"></span>',
        iconSize: [30, 38],
        iconAnchor: [15, 38],
        popupAnchor: [0, -35]
      })
    }).addTo(map).bindPopup(stayPopupContent);
    maps[city] = map;
    routeLines[city] = null;
  }

  function activateMap(city) {
    document.querySelectorAll(".map-tab").forEach((tab) => {
      const active = tab.dataset.mapCity === city;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".map-panel").forEach((panel) => {
      const active = panel.dataset.mapPanel === city;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
    initializeMap(city);
  }

  function filterMapMarkers(city, visibleIds) {
    const map = maps[city];
    if (!map || !mapMarkers[city]) return;
    mapMarkers[city].forEach(({ id, marker }) => {
      if (!visibleIds || visibleIds.includes(id)) marker.addTo(map);
      else marker.remove();
    });
  }

  function setRouteStatus(city, message, linkUrl = "") {
    const status = document.querySelector(`[data-route-status="${city}"]`);
    if (!status) return;
    status.replaceChildren();
    status.classList.toggle("route-error", Boolean(linkUrl));
    status.append(document.createTextNode(message));
    if (linkUrl) {
      const link = document.createElement("a");
      link.href = linkUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "外部ルートを開く ↗";
      status.append(document.createTextNode(" "), link);
    }
  }

  function clearRoute(city) {
    const request = routeRequests[city];
    if (request) {
      clearTimeout(request.timeout);
      request.controller.abort();
      routeRequests[city] = null;
    }
    if (maps[city] && routeLines[city]) maps[city].removeLayer(routeLines[city]);
    routeLines[city] = null;
    setRouteStatus(city, "");
  }

  function displayRoute(city, data) {
    const map = maps[city];
    const routeCoordinates = data.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    routeLines[city] = L.polyline(routeCoordinates, {
      color: "#b64337",
      weight: 5,
      opacity: 0.9,
      lineJoin: "round"
    }).addTo(map);
    routeLines[city].bringToBack();
    map.fitBounds(routeLines[city].getBounds(), { padding: [30, 30], maxZoom: 15 });
    const distanceKm = (data.distance / 1000).toFixed(1);
    const durationMinutes = Math.round(data.duration / 60);
    setRouteStatus(city, `徒歩ルートの目安：${distanceKm} km · 約${durationMinutes}分（OpenStreetMap歩行者データ）`);
  }

  function drawRoute(city, route) {
    const map = maps[city];
    if (!map || !window.L) return;
    clearRoute(city);
    if (!route.length) {
      setRouteStatus(city, "この日は地図上の立ち寄り予定はありません。");
      return;
    }
    const config = mapConfig[city];
    const coordinates = [config.stay.position, ...route
      .map(([id]) => mapSpots[city].find(([spotId]) => spotId === id))
      .filter(Boolean)
      .map(([, , lat, lng]) => [lat, lng])];
    if (coordinates.length < 2) {
      setRouteStatus(city, "ルートを作成できる訪問先がありません。");
      return;
    }
    const coordinateList = coordinates.map(([lat, lng]) => `${lng},${lat}`).join(";");
    const externalRouteUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${encodeURIComponent(coordinates.map(([lat, lng]) => `${lat},${lng}`).join(";"))}`;
    if (routeCache.has(coordinateList)) {
      displayRoute(city, routeCache.get(coordinateList));
      return;
    }
    const request = { controller: new AbortController(), timeout: null };
    routeRequests[city] = request;
    request.timeout = setTimeout(() => request.controller.abort(), 12000);
    setRouteStatus(city, "歩行者ルートを取得しています…");

    fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coordinateList}?overview=full&geometries=geojson&steps=false`, {
      signal: request.controller.signal
    })
      .then((response) => {
        if (!response.ok) throw new Error(`歩行者ルートサービスがHTTP ${response.status}を返しました。`);
        return response.json();
      })
      .then((data) => {
        if (routeRequests[city] !== request) return;
        if (data.code !== "Ok" || !data.routes?.[0]?.geometry?.coordinates?.length) {
          throw new Error(data.message || "歩行者ルートが見つかりませんでした。");
        }
        const result = data.routes[0];
        const routeResult = {
          geometry: result.geometry,
          distance: result.distance,
          duration: result.duration
        };
        routeCache.set(coordinateList, routeResult);
        displayRoute(city, routeResult);
      })
      .catch((error) => {
        if (routeRequests[city] !== request) return;
        const message = error.name === "AbortError"
          ? "徒歩ルートの取得がタイムアウトしました。"
          : `徒歩ルートを取得できませんでした。${error.message}`;
        setRouteStatus(city, `${message} 地図のピンは表示しています。`, externalRouteUrl);
      })
      .finally(() => {
        clearTimeout(request.timeout);
        if (routeRequests[city] === request) routeRequests[city] = null;
      });
  }

  function setActiveMaps(cities) {
    const activeCities = new Set(cities);
    document.querySelectorAll(".map-tab").forEach((tab) => {
      const active = activeCities.has(tab.dataset.mapCity);
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".map-panel").forEach((panel) => {
      const active = activeCities.has(panel.dataset.mapPanel);
      panel.hidden = !active;
      panel.classList.toggle("active", active);
      if (active) initializeMap(panel.dataset.mapPanel);
    });
  }

  function renderDay(date) {
    selectedDate = date;
    const plan = dayPlans[date];
    dateButtons.forEach((button) => {
      const active = button.dataset.tripDate === date;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const activeCities = plan ? (plan.cities || (plan.city ? [plan.city] : [])) : [];
    const mapSection = document.querySelector("#city-maps");
    if (mapSection) mapSection.hidden = activeCities.length === 0;
    Object.keys(mapConfig).filter((city) => !activeCities.includes(city)).forEach(clearRoute);
    setActiveMaps(activeCities);
    const visibleCardIds = new Set((plan?.route || []).map(([id, , cardId = id]) => cardId));
    spotCards.forEach((card) => {
      card.hidden = Boolean(plan) && !visibleCardIds.has(card.id);
    });
    activeCities.forEach((city) => {
      const cityRoute = plan.route.filter(([id]) => mapSpots[city].some(([spotId]) => spotId === id));
      const cityVisibleIds = plan
        ? cityRoute.flatMap(([id]) => id === "forum" ? ["forum", "palatine"] : [id])
        : null;
      filterMapMarkers(city, cityVisibleIds);
      drawRoute(city, cityRoute);
    });
    if (routePanel) {
      routePanel.replaceChildren();
      const heading = document.createElement("h3");
      heading.textContent = plan ? `${date.slice(5).replace("-", "/")} · ${plan.title}` : "全日程のルート";
      routePanel.append(heading);
      const steps = plan?.route || [];
      if (steps.length) {
        const list = document.createElement("ol");
        list.className = "selected-route-list";
        steps.forEach(([id, label, cardId = id]) => {
          const item = document.createElement("li");
          const link = document.createElement("a");
          link.href = `#${cardId}`;
          link.textContent = label;
          item.append(link);
          list.append(item);
        });
        routePanel.append(list);
      }
      const note = document.createElement("p");
      note.textContent = plan ? plan.note : "日付別の観光地を一覧で表示しています。スポットを開くと訪問日と詳細を確認できます。";
      routePanel.append(note);
    }
  }

  function showAllSpots(city = null) {
    selectedDate = "all";
    dateButtons.forEach((button) => {
      const active = button.dataset.tripDate === "all";
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const mapSection = document.querySelector("#city-maps");
    if (mapSection) mapSection.hidden = false;
    spotCards.forEach((card) => { card.hidden = Boolean(city) && card.dataset.city !== city; });
    document.querySelectorAll(".map-tab").forEach((tab) => {
      const active = tab.dataset.mapCity === (city || "rome");
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".map-panel").forEach((panel) => {
      const active = panel.dataset.mapPanel === (city || "rome");
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
    const mapCity = city || "rome";
    initializeMap(mapCity);
    filterMapMarkers(mapCity, null);
    Object.keys(mapConfig).forEach(clearRoute);
    if (routePanel) {
      routePanel.replaceChildren();
      const heading = document.createElement("h3");
      heading.textContent = "全日程の観光地";
      const note = document.createElement("p");
      note.textContent = "日付別のスポットをすべて表示しています。上の日付選択で都市とルートを絞り込めます。";
      routePanel.append(heading, note);
    }
  }

  dateButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.tripDate === "all") showAllSpots();
      else renderDay(button.dataset.tripDate);
    });
  });

  document.querySelectorAll(".map-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const city = tab.dataset.mapCity;
      const mapSection = document.querySelector("#city-maps");
      if (mapSection) mapSection.hidden = false;
      Object.keys(mapConfig).forEach(clearRoute);
      selectedDate = "all";
      dateButtons.forEach((dateButton) => {
        const active = dateButton.dataset.tripDate === "all";
        dateButton.classList.toggle("active", active);
        dateButton.setAttribute("aria-pressed", String(active));
      });
      activateMap(city);
      spotCards.forEach((card) => { card.hidden = card.dataset.city !== city; });
      filterMapMarkers(city, null);
      if (routePanel) {
        routePanel.replaceChildren();
        const heading = document.createElement("h3");
        heading.textContent = `${tab.textContent.trim()} · 全日程の観光地`;
        routePanel.append(heading);
      }
    });
  });
  if (document.querySelector(".map-panel")) {
    const linkedSpot = document.getElementById(location.hash.slice(1));
    const initialCity = linkedSpot?.dataset.city || ["rome", "florence", "venice"].find((city) => location.hash === `#${city}-map`) || "rome";
    if (linkedSpot?.matches("details.spot-card")) {
      showAllSpots(initialCity);
      linkedSpot.hidden = false;
      linkedSpot.open = true;
    } else {
      showAllSpots(initialCity === "rome" ? null : initialCity);
    }
  }
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-map-spot]");
    if (!link) return;
    const card = document.getElementById(link.dataset.mapSpot);
    if (card) card.open = true;
  });

  const table = document.querySelector("#reservation-table");
  if (table) {
    const rows = Array.from(table.querySelectorAll("tbody tr"));
    const search = document.querySelector("#reservation-search");
    const checks = Array.from(table.querySelectorAll('input[type="checkbox"][data-check]'));
    const progressText = document.querySelector("#progress-text");
    const progressBar = document.querySelector("#progress-bar");
    const status = document.querySelector("#reservation-status");
    const storageKey = "italia-trip-reservation-checks-v1";

    search?.addEventListener("input", () => {
      const query = search.value.trim().toLocaleLowerCase("ja");
      rows.forEach((row) => { row.hidden = !row.textContent.toLocaleLowerCase("ja").includes(query); });
    });

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      checks.forEach((check) => { check.checked = Boolean(saved[check.dataset.check]); });
    } catch (error) {
      if (status) status.textContent = `保存済みチェックを読み込めませんでした: ${error.message}`;
    }

    const updateProgress = (persist = true) => {
      const completed = checks.filter((check) => check.checked).length;
      if (progressText) progressText.textContent = `${completed} / ${checks.length} 件`;
      if (progressBar) progressBar.style.width = `${checks.length ? completed / checks.length * 100 : 0}%`;
      if (!persist) return;
      try {
        const state = {};
        checks.forEach((check) => { state[check.dataset.check] = check.checked; });
        localStorage.setItem(storageKey, JSON.stringify(state));
        if (status) status.textContent = "";
      } catch (error) {
        if (status) status.textContent = `チェック状態を保存できませんでした: ${error.message}`;
      }
    };
    checks.forEach((check) => check.addEventListener("change", updateProgress));
    updateProgress(false);
  }

  const todoList = document.querySelector("#todo-list");
  const todoForm = document.querySelector("#todo-form");
  if (todoList && todoForm) {
    const status = document.querySelector("#todo-status");
    const count = document.querySelector("#todo-count");
    const input = document.querySelector("#todo-input");
    const exportButton = document.querySelector("#export-todos");
    const chooseImportButton = document.querySelector("#choose-import");
    const importInput = document.querySelector("#import-todos");
    const storageKey = "italia-trip-todos-v1";
    const defaults = [
      { id: "etias", text: "ETIASの申請", done: false },
      { id: "trains", text: "都市間の新幹線（高速列車）予約", done: false },
      { id: "attractions", text: "観光地の予約", done: false },
      { id: "sim", text: "SIMの準備", done: false },
      { id: "insurance", text: "海外旅行保険の加入", done: false }
    ];
    let tasks = defaults;

    const validateTasks = (value) => {
      if (!Array.isArray(value)) throw new Error("TODOデータがリスト形式ではありません。");
      const ids = new Set();
      return value.map((task) => {
        if (!task || typeof task !== "object" || typeof task.id !== "string" ||
            typeof task.text !== "string" || task.text.trim().length === 0 ||
            task.text.length > 120 || typeof task.done !== "boolean" || ids.has(task.id)) {
          throw new Error("TODOデータに不正な項目が含まれています。");
        }
        ids.add(task.id);
        return { id: task.id, text: task.text, done: task.done };
      });
    };

    const saveTasks = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(tasks));
        status.textContent = "";
        return true;
      } catch (error) {
        status.textContent = `タスクを保存できませんでした: ${error.message}`;
        return false;
      }
    };

    const renderTasks = () => {
      todoList.replaceChildren();
      tasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = "todo-item";
        const label = document.createElement("label");
        label.className = "todo-label";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.done);
        checkbox.addEventListener("change", () => {
          task.done = checkbox.checked;
          saveTasks();
          renderTasks();
        });
        const text = document.createElement("span");
        text.textContent = task.text;
        text.className = task.done ? "is-done" : "";
        label.append(checkbox, text);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "todo-remove";
        remove.textContent = "削除";
        remove.setAttribute("aria-label", `${task.text}を削除`);
        remove.addEventListener("click", () => {
          tasks = tasks.filter((entry) => entry.id !== task.id);
          saveTasks();
          renderTasks();
        });
        item.append(label, remove);
        todoList.append(item);
      });
      const completed = tasks.filter((task) => task.done).length;
      count.textContent = `${completed} / ${tasks.length} 完了`;
    };

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        tasks = validateTasks(parsed);
      }
    } catch (error) {
      status.textContent = `保存済みTODOを読み込めませんでした: ${error.message}`;
    }

    exportButton?.addEventListener("click", () => {
      try {
        const data = {
          format: "italy-trip-todos",
          version: 1,
          exportedAt: new Date().toISOString(),
          tasks
        };
        const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = "italy-trip-todos.json";
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        status.textContent = "TODO共有ファイルを書き出しました。相手にファイルを送ってください。";
      } catch (error) {
        status.textContent = `共有ファイルを書き出せませんでした: ${error.message}`;
      }
    });

    chooseImportButton?.addEventListener("click", () => importInput?.click());
    importInput?.addEventListener("change", async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      try {
        if (file.size > 1024 * 1024) throw new Error("ファイルサイズは1MB以下にしてください。");
        const data = JSON.parse(await file.text());
        if (data?.format !== "italy-trip-todos" || data.version !== 1) {
          throw new Error("対応していないTODO共有ファイルです。");
        }
        tasks = validateTasks(data.tasks);
        const saved = saveTasks();
        renderTasks();
        if (saved) status.textContent = "TODO共有ファイルを読み込みました。現在のリストを置き換えました。";
      } catch (error) {
        status.textContent = `TODO共有ファイルを読み込めませんでした: ${error.message}`;
      } finally {
        importInput.value = "";
      }
    });

    todoForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        status.textContent = "タスクの内容を入力してください。";
        input.focus();
        return;
      }
      tasks.push({ id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text, done: false });
      input.value = "";
      saveTasks();
      renderTasks();
      input.focus();
    });
    renderTasks();
  }
});
