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
      document.dispatchEvent(new CustomEvent("trip-day-change", {
        detail: { date: slides[activeSlide].id.replace("day-", "") }
      }));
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
  const scheduleMapTarget = document.querySelector("#schedule-map");
  const scheduleMapTitle = document.querySelector("#schedule-map-title");
  const scheduleMapStatus = document.querySelector("#schedule-route-status");
  const dayPlans = {
    "2027-02-06": { city: "rome", title: "ローマ到着日", route: [["spanish", "スペイン広場"]], note: "到着後は体力に合わせて短く散策。無理なら休息を優先します。" },
    "2027-02-07": { city: "rome", title: "古代ローマ遺跡", route: [["colosseum", "コロッセオ（内部）"], ["arch", "コンスタンティヌス帝の凱旋門"], ["caracalla", "カラカラ浴場"], ["palatine", "パラティーノの丘", "forum"], ["forum", "フォロ・ロマーノ"]], note: "10時ごろ開始の目安。昼食後にパラティーノの丘・フォロへ。第1日曜の混雑と冬季の開館時間によって全て回れない可能性があります。" },
    "2027-02-08": { city: "rome", title: "ローマ歴史地区", route: [["trevi", "トレヴィの泉"], ["pantheon", "パンテオン"], ["navona", "ナヴォーナ広場"], ["truth", "真実の口"]], note: "中心部を巡り、最後に真実の口へ向かう予定です。" },
    "2027-02-09": { city: "rome", title: "バチカン周辺", route: [["vatican", "バチカン美術館 → システィーナ礼拝堂"], ["basilica", "サン・ピエトロ大聖堂"], ["castel-santangelo", "サンタンジェロ城"]], note: "バチカン美術館とサンタンジェロ城の両方を訪問先として確定。城は2/9の午後に組み込みます。" },
    "2027-02-10": { city: "florence", title: "フィレンツェ到着日", route: [["florence-duomo", "ドゥオーモ大聖堂"], ["uffizi", "ウフィツィ美術館"], ["ponte-vecchio", "ヴェッキオ橋"]], note: "10:55発・12:31着の列車移動後、昼食と荷物預けを済ませてから観光します。ドゥオーモはこの日に訪問予定です。" },
    "2027-02-11": { city: "florence", title: "フィレンツェからベネツィアへ移動", route: [], note: "この日は都市間の列車移動のみで、観光ルートはありません。" },
    "2027-02-12": { city: "venice", title: "ベネツィア観光日", route: [["san-marco", "サン・マルコ広場・大聖堂"], ["doges", "ドゥカーレ宮殿（候補）"], ["gondola", "ゴンドラ遊覧"], ["rialto", "リアルト橋"], ["grand-canal", "大運河"], ["dorsoduro", "ドルソドゥーロ（自由散策候補）"]], note: "大聖堂と昼のゴンドラを軸に、宮殿や散策は所要時間を見て調整します。" },
    "2027-02-13": { city: "venice", title: "ベネツィア空港へ移動", route: [["venice-airport", "ヴェネツィア・マルコ・ポーロ空港"]], note: "宿泊エリアから空港へ移動します。地図の徒歩ルートは目安で、実際の交通手段・所要時間は別途確認してください。" },
    "2027-02-14": { city: null, title: "帰国日", route: [], note: "ドバイ乗り継ぎ後、17:20に成田到着予定です。" }
  };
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
      ["ponte-vecchio", "ヴェッキオ橋", 43.7679, 11.2531]
    ],
    venice: [
      ["san-marco", "サン・マルコ広場・大聖堂", 45.4342, 12.3388], ["doges", "ドゥカーレ宮殿", 45.4337, 12.3400],
      ["gondola", "ゴンドラ遊覧", 45.4330, 12.3370], ["rialto", "リアルト橋", 45.4380, 12.3359],
      ["grand-canal", "大運河", 45.4370, 12.3270], ["dorsoduro", "ドルソドゥーロ地区", 45.4310, 12.3260],
      ["venice-airport", "ヴェネツィア・マルコ・ポーロ空港", 45.5053, 12.3519]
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
  const spotGuide = {
    colosseum: {
      reservation: "time",
      history: "72年頃にウェスパシアヌス帝が建設を始め、80年にティトゥス帝の時代に完成。約5万人を収容したとされる闘技場で、地下から舞台へ動物などを登場させる仕組みもありました。"
    },
    forum: {
      reservation: "required",
      history: "元老院議事堂や神殿が集まった古代ローマの政治・宗教・商業の中心地。隣のパラティーノの丘には皇帝宮殿が築かれ、ローマ建国伝説とも結び付いています。"
    },
    arch: {
      history: "312年のミルウィウス橋の戦いでの勝利を記念し、315年に建立。門の装飾には、それ以前の皇帝の記念碑から転用された彫刻も見られます。"
    },
    caracalla: {
      history: "212年頃に建設が始まり、216年頃に完成した巨大な公衆浴場。入浴だけでなく、運動や交流も楽しむ公共施設で、浴室やモザイクの規模が見どころです。"
    },
    trevi: {
      history: "現在の噴水は1762年に完成。紀元前19年頃の水道アクア・ヴィルゴから水を引き、古代の水道技術とバロック芸術が一体になっています。"
    },
    pantheon: {
      reservation: "time",
      history: "紀元前27年頃の神殿を起源とし、現在の建物は2世紀に再建。ドーム頂部の開口部「オクルス」から自然光が差し込み、7世紀以降は教会として使われてきました。"
    },
    navona: {
      history: "古代ドミティアヌス競技場の形を受け継ぐ広場。中央の四大河の噴水はベルニーニ作で、ナイル・ガンジス・ドナウ・ラプラタの各河川を表現しています。"
    },
    truth: {
      history: "教会の入口にある古代の大理石円盤で、排水溝の蓋だったという説がありますが用途は確定していません。映画『ローマの休日』で知られるようになりました。"
    },
    vatican: {
      reservation: "time",
      history: "歴代教皇の美術品を所蔵。システィーナ礼拝堂では、ミケランジェロが1508〜1512年に描いた天井画《アダムの創造》や《最後の審判》が見られます。"
    },
    basilica: {
      history: "現在の大聖堂は16〜17世紀に建設されました。聖ペトロの墓の上に建てられたという伝承があり、ミケランジェロの《ピエタ》やベルニーニの大天蓋が見どころです。"
    },
    "castel-santangelo": {
      reservation: "required",
      history: "2世紀にハドリアヌス帝の霊廟として建設され、のちに要塞や教皇の避難所として使われました。バチカンとは避難用の通路「パッセット・ディ・ボルゴ」で結ばれています。"
    },
    "florence-duomo": {
      history: "建設は1296年に始まり、ブルネレスキ設計の巨大なドームは1436年に完成。白・緑・赤の大理石を使った外壁も、フィレンツェの繁栄を伝えます。"
    },
    uffizi: {
      reservation: "time",
      history: "1560年にコジモ1世が行政機関を集める「事務所」として建設を開始。のちにメディチ家のコレクションを収蔵し、《ヴィーナスの誕生》などルネサンスの名作で知られる美術館になりました。"
    },
    "ponte-vecchio": {
      history: "現在の橋は1345年頃に完成。橋上の店舗と、メディチ家が街中を移動するため1565年に設けたヴァザーリの回廊が特徴です。"
    },
    gondola: {
      reservation: "required",
      history: "かつては市民の日常の交通手段だった、ヴェネツィアを象徴する手漕ぎ船。船体が黒いのは装飾を制限した歴史があり、左右非対称の形は船頭一人でも操りやすくする工夫です。"
    },
    "san-marco": {
      reservation: "time",
      history: "広場は共和国の政治・宗教の中心。現在の大聖堂は11世紀に建設され、ビザンティン様式のドームや金色のモザイクに東方との交易の歴史が表れています。"
    },
    doges: {
      reservation: "time",
      history: "現在の主要部分は14〜16世紀の建築で、総督の住居だけでなく共和国の政治・行政・司法の中心でした。ため息橋は宮殿の裁判所と牢獄を結んでいました。"
    },
    rialto: {
      history: "1591年に完成した石造橋。商業の中心だったリアルト市場と大運河の両岸を結び、橋上の店舗や大きな石造アーチが特徴です。"
    },
    "grand-canal": {
      history: "約3.8kmにわたり街をS字状に貫く主要水路。交易で栄えた商人や貴族の宮殿が並び、水上バスからゴシック・ルネサンス・バロック様式の建物を眺められます。"
    },
    dorsoduro: {
      history: "大運河の南側に広がる地区。水辺や路地を歩きながら、ヴェネツィアの暮らしに近い落ち着いた街並みを楽しめます。"
    }
  };

  spotCards.forEach((card) => {
    const guide = spotGuide[card.id];
    const index = card.querySelector(".spot-index");
    if (index) index.textContent = index.textContent.replace("確定", "");
    card.querySelectorAll(".spot-meta .tag").forEach((tag) => tag.remove());
    if (guide?.reservation) {
      const badge = document.createElement("span");
      badge.className = `tag ${guide.reservation === "time" ? "tag-time-book" : "tag-book"}`;
      badge.textContent = guide.reservation === "time" ? "時刻予約必要" : "予約必要";
      card.querySelector(".spot-meta")?.append(badge);
    }
    if (guide?.history) {
      const history = document.createElement("p");
      history.className = "spot-history";
      history.textContent = guide.history;
      card.append(history);
    }
  });

  function initializeMap(city, targetId = `map-${city}`, includeStay = false) {
    if (maps[city]) {
      maps[city].invalidateSize();
      return;
    }
    const target = document.getElementById(targetId);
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
      if (card) {
        const link = document.createElement("a");
        link.href = document.querySelector("#spot-list") ? `#${cardId}` : `spots.html#${cardId}`;
        link.dataset.mapSpot = cardId;
        link.textContent = "詳細を見る ↗";
        popupContent.append(link);
      }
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
    if (includeStay) {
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
    }
    maps[city] = map;
    routeLines[city] = null;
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

  let scheduleMapCity = null;

  function disposeScheduleMap() {
    if (!scheduleMapCity) return;
    clearRoute(scheduleMapCity);
    maps[scheduleMapCity]?.remove();
    delete maps[scheduleMapCity];
    delete mapMarkers[scheduleMapCity];
    scheduleMapCity = null;
  }

  function renderScheduleMap(date) {
    if (!scheduleMapTarget) return;
    const plan = dayPlans[date];
    if (scheduleMapTitle) scheduleMapTitle.textContent = `${date.slice(5).replace("-", "/")} · ${plan?.title || "移動日"}`;
    if (!plan?.city || !plan.route.length) {
      disposeScheduleMap();
      scheduleMapTarget.hidden = true;
      if (scheduleMapStatus) {
        scheduleMapStatus.removeAttribute("data-route-status");
        scheduleMapStatus.textContent = plan?.note || "この日は観光ルートの予定はありません。";
      }
      return;
    }

    if (scheduleMapCity && scheduleMapCity !== plan.city) disposeScheduleMap();
    Object.keys(mapConfig).filter((city) => city !== plan.city).forEach(clearRoute);
    scheduleMapCity = plan.city;
    scheduleMapTarget.hidden = false;
    if (scheduleMapStatus) {
      scheduleMapStatus.dataset.routeStatus = plan.city;
      scheduleMapStatus.textContent = "";
    }
    initializeMap(plan.city, "schedule-map", true);
    const cityRoute = plan.route.filter(([id]) => mapSpots[plan.city].some(([spotId]) => spotId === id));
    const visibleIds = cityRoute.flatMap(([id]) => id === "forum" ? ["forum", "palatine"] : [id]);
    filterMapMarkers(plan.city, visibleIds);
    drawRoute(plan.city, cityRoute);
  }

  if (scheduleMapTarget) {
    document.addEventListener("trip-day-change", (event) => renderScheduleMap(event.detail.date));
    const activeSlide = slides.find((slide) => !slide.hidden);
    if (activeSlide) renderScheduleMap(activeSlide.id.replace("day-", ""));
  }

  const spotMapSection = document.querySelector("#city-maps");
  if (spotMapSection) {
    const linkedSpot = document.getElementById(location.hash.slice(1));
    const initialCity = linkedSpot?.dataset.city
      || ["rome", "florence", "venice"].find((city) => location.hash === `#${city}-map`)
      || "rome";

    const selectSpotCity = (city) => {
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
      spotCards.forEach((card) => { card.hidden = card.dataset.city !== city; });
      initializeMap(city);
      filterMapMarkers(city, null);
    };

    document.querySelectorAll(".map-tab").forEach((tab) => {
      tab.addEventListener("click", () => selectSpotCity(tab.dataset.mapCity));
    });
    selectSpotCity(initialCity);
    if (linkedSpot?.matches(".spot-card")) {
      linkedSpot.open = true;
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
