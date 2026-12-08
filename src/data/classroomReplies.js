export const greetingText = "嗨！來自未來教室的小小記者，歡迎連線到我的太空任務中心。我是伊隆・馬斯克！\n\n小時候我常常抱著百科全書和科幻小說，心想：「人類總有一天要飛向星星，也要把地球變得更乾淨。」今天這場跨時空採訪，無論你想聊可回收火箭、火星城市、電動車科技，還是怎麼把瘋狂的夢想一步步做出來，我都非常樂意跟你分享！\n\n你可以點選上方的提問靈感，或是直接用打字、語音來問我第一個問題喔！";
const imageIntro = "這張圖看起來可能和這個主題有關。你可以說說哪一個細節最重要。\n\n";
const followUpIntro = "我們接著想一想剛才的問題。\n\n";
const followUpReply = "試著再縮小範圍。你想問做法、遇到的難題，還是科技對生活的影響？";
const imageFallback = "我看到了你的附圖。你願意用一句話介紹它想解決什麼問題嗎？可以問火箭怎麼降落，或是太陽能電池怎麼儲電。";
const textFallback = "我們一起把採訪問題說得更具體吧！你想知道馬斯克的哪一項科技計畫，或他怎麼把想法變成實驗？可以先從下面選一題，再想自己的追問。";

const entries = [
  [
    "crop",
    "上太空計劃",
    "在火星上要怎麼種菜？",
    "種菜 種植物 蔬菜 火星種植 溫室 水耕 農場",
    "我會先想辦法做一間能控制空氣、溫度和光線的溫室。火星很冷，空氣很稀薄，不能像在地球一樣把菜種在戶外。植物還需要水和養分，所以第一步是先在地球上做小型試驗，記下哪些條件最重要。",
    [
      "mars",
      "city"
    ]
  ],
  [
    "mars",
    "上太空計劃",
    "人類什麼時候能去火星？",
    "火星 mars 移民 移居 登陸 殖民 太空基地 多行星 進展 星艦 starship 月球",
    "星艦是一項還在發展的計畫。想載人前往火星，得先把運輸、輻射防護、食物、供水和返航等問題一道道解開。能試飛與能安全載人到火星，中間有許多需要驗證的步驟。至於你長大時能不能去，目前還無法承諾日期。",
    [
      "reusable",
      "crop"
    ]
  ],
  [
    "reusable",
    "上太空計劃",
    "火箭怎麼降落後再使用？",
    "可回收 重複 回收 重用 再用 降落 著陸 發射 獵鷹 falcon 火箭 rocket",
    "以獵鷹九號為例，負責把火箭送到高空的第一節分離後，會利用導航和引擎點火減速，靠著陸腳站穩。回收的第一節還要仔細檢查才會再次使用。這像讓運貨的飛機降落後再出任務，可以減少每次從頭製造的工作。",
    [
      "failure",
      "mars"
    ]
  ],
  [
    "ev",
    "科技知識",
    "電動車為什麼有機會減少污染？",
    "電動車 汽車 特斯拉 tesla 空氣污染 碳排 尾氣 充電 電池",
    "電動車用電池和馬達在路上行駛，所以沒有排氣管廢氣。不過，造電池和發電都可能產生污染。要比較一輛車到底有多環保，可以把製造、開車、充電和最後回收都算進來。用較乾淨的電充電，通常能再減少排放。",
    [
      "energy",
      "city"
    ]
  ],
  [
    "energy",
    "科技知識",
    "下雨或天黑時，太陽能還能用嗎？",
    "太陽能 儲能 電力 供電 太陽 光電 能源 停電 發電",
    "太陽能板在有陽光時發電。電池像一個會充電的存錢筒，白天用不完的電可以先存起來，晚上或陰天再慢慢用。要知道能撐多久，得比一比電池存了多少電，以及電燈、冰箱等設備每小時要用多少電。",
    [
      "ev",
      "city"
    ]
  ],
  [
    "satellite",
    "科技知識",
    "星鏈怎麼讓偏鄉也能上網？",
    "星鏈 starlink 衛星 通訊 偏鄉 網路 上網 訊號 網際網路 低軌",
    "低軌道衛星像很多個在天空移動的訊號接力站。地上的接收設備把網路訊號送到經過的衛星，再由衛星網路或地面站把訊號轉出去。這對有些難鋪網路線的地方有幫助，但設備要看得到足夠開闊的天空，也要考慮費用。",
    [
      "equity",
      "city"
    ]
  ],
  [
    "robots",
    "科技知識",
    "機器人和人工智慧怎麼幫忙？",
    "人工智慧 ai 機器人 robot 自動駕駛 自動化",
    "機器適合幫忙完成重複、費力或危險的工作，例如搬重物、檢查設備。人工智慧也能找出資料裡的規律，但它仍可能判斷錯。所以人需要決定工作如何分配、檢查做得對不對，並照顧受到改變的人。",
    [
      "equity",
      "first"
    ]
  ],
  [
    "failure",
    "夢想與理念",
    "實驗失敗了，為什麼還值得繼續？",
    "失敗 爆炸 爆了 放棄 挫折 試射 不成功 失誤 難過",
    "實驗沒有成功時，我會請團隊先找出我們知道什麼、還不知道什麼。就像你們做紙飛機，飛不遠時可以一次只調整一個地方，再比較兩次結果。如果沒有記錄，只是不斷重做，就很難知道是哪個改變有效。安全也是每次測試的前提。",
    [
      "first",
      "team"
    ]
  ],
  [
    "first",
    "夢想與理念",
    "什麼是第一性原理？",
    "第一性 原理 拆解 問題 作業 重新思考 創新 推理",
    "第一性原理就是先問哪些是我們確定的基本事實，再用這些事實想方法。假如班上的書常常找不到，先觀察大家在哪裡借書、怎麼歸還，再想要不要改標籤或安排整理時間。這樣比較容易找出真正有效的辦法。",
    [
      "failure",
      "city"
    ]
  ],
  [
    "books",
    "夢想與理念",
    "閱讀怎麼幫助你找到夢想？",
    "小時候 童年 閱讀 讀書 書本 科幻 百科 長大 夢想",
    "在這場模擬訪談裡，我會用科幻故事當作起點。讀到飛上太空的故事，可以問自己：哪個點子已經做得到？哪個還缺技術？把想像變成一個可以查資料、請教人或做小實驗的問題，夢想就有了第一步。",
    [
      "first",
      "failure"
    ]
  ],
  [
    "city",
    "改善人類未來",
    "班上想設計環保城市，可以怎麼開始？",
    "城市 環保 永續 社區 交通 公車 都市 人行道",
    "先畫出居民的一天，看看孩子怎麼上學、長輩怎麼買菜，再找出最難走或最不方便的地方。可以分組比較公車、人行道、樹蔭和自行車路線。每一組都問：誰最需要這個改變？會花多少資源？怎麼知道它真的有幫助？",
    [
      "energy",
      "equity"
    ]
  ],
  [
    "equity",
    "改善人類未來",
    "怎麼讓不同的人都享有科技的好處？",
    "人類 未來 改善 氣候 改變 科技進步 方便 公平 可近 偏遠 資源",
    "科技值得做，是因為它能讓一些人的生活變得比較好。但我們還要問：哪些人用得起？哪些人其實沒得到幫助？像是替偏鄉補上網路，要同時想設備費用、維修和教大家怎麼用，才有機會真的縮小差距。",
    [
      "satellite",
      "robots"
    ]
  ],
  [
    "team",
    "改善人類未來",
    "工程團隊會怎麼一起解決問題？",
    "團隊 團結 合作 分工 工程 設計 測試",
    "我會讓不同專長的人把看到的問題說清楚。有人畫圖、有人測試、有人紀錄和檢查安全。大家先約好要比較的目標，再一起看實驗結果。當同學的想法和你不同，問清楚他看到什麼證據，常能發現團隊原本漏掉的細節。",
    [
      "failure",
      "first"
    ]
  ]
];

const starterQuestions = ["人類什麼時候能去火星？", "電動車為什麼有機會減少污染？"];
const followUp = /^(那|所以|為什麼|如果|可以|還有|這樣|然後|怎麼)/;

function simplify(text) {
  return text.toLowerCase().normalize("NFKC").replace(/[\s\p{P}]/gu, "")
    .replace(/链/g,"鏈").replace(/电/g,"電").replace(/车/g,"車").replace(/发/g,"發")
    .replace(/为/g,"為").replace(/么/g,"麼").replace(/梦/g,"夢").replace(/卫/g,"衛")
    .replace(/续/g,"續").replace(/网/g,"網").replace(/环/g,"環").replace(/种/g,"種");
}

function bestTopic(text) {
  const query = simplify(text);
  if (!query || /^(你好|您好|謝謝|感謝|再見)/.test(query) && query.length < 8) return;
  if (/住址|電話號碼|家庭地址|個人資料|製造炸彈|自製炸彈|製造武器/.test(query)) return;
  let best;
  let bestScore = 0;
  for (const item of entries) {
    const question = simplify(item[2]);
    if (question === query) return item;
    let score = item[3].split(" ").reduce((sum, term) => {
      const match = query.includes(term);
      const weight = term.length > 2 ? 5 : term === "火星" || term === "火箭" ? 2 : 3;
      return match ? sum + weight : sum;
    },0);
    if (/爆炸|失敗|放棄/.test(query) && item[0] === "failure") score += 7;
    if (/火星.*種(菜|植)|火星.*溫室/.test(query) && item[0] === "crop") score += 7;
    if (/團隊|分工/.test(query) && item[0] === "team") score += 4;
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best;
}

export function makeReply(text, context = "", image = {}) {
  let item = bestTopic(text);
  let contextUsed = false;
  if (!item && !/住址|電話|個人資料|武器|炸彈/.test(simplify(text))) {
    item = entries.find((entry) => image.topic === entry[0]);
    if (!item && followUp.test(text)) {
      item = bestTopic(context);
      contextUsed = Boolean(item);
    }
  }

  if (!item) {
    return {
      reply: image.present
        ? imageFallback
        : textFallback,
      topicCategory: "夢想與理念",
      followUpSuggestions: starterQuestions,
    };
  }

  const introduction = image.topic === item[0]
    ? imageIntro
    : contextUsed ? followUpIntro : "";
  const reply = contextUsed ? introduction + followUpReply : introduction + item[4];
  return {
    reply,
    topicCategory: item[1],
    followUpSuggestions: item[5].map((id) => entries.find((entry) => entry[0] === id)[2]),
  };
}

export const classroomSpeechLines = [
  ["greeting", greetingText],
  ["follow-up", followUpIntro + followUpReply],
  ["image-fallback", imageFallback],
  ["text-fallback", textFallback],
  ...entries.flatMap(([id, , , , reply]) => [
    [id, reply],
    [`image-${id}`, imageIntro + reply],
  ]),
];

const speechIds = new Map(classroomSpeechLines.map(([id, line]) => [line, id]));

export function classroomSpeechId(text) {
  return speechIds.get(text);
}
