import type { InterviewMessage, StarterPrompt, TopicCategory } from "../types";

import portraitUrl from "../assets/images/musk_rocket_planets_1796712288664.jpg?url";
import backdropUrl from "../assets/images/mars_mission_backdrop_1796711213407.jpg?url";

export const MUSK_PORTRAIT_URL = portraitUrl;
export const MARS_BACKDROP_URL = backdropUrl;

export const TOPIC_CATEGORIES: TopicCategory[] = [
  "上太空計劃",
  "科技知識",
  "夢想與理念",
  "改善人類未來",
];

export const INITIAL_GREETING_MESSAGE: InterviewMessage = {
  id: "musk-greeting-0",
  role: "musk",
  text: "嗨！來自未來教室的小小記者，歡迎連線到我的太空任務中心。我是伊隆・馬斯克！\n\n小時候我常常抱著百科全書和科幻小說，心想：「人類總有一天要飛向星星，也要把地球變得更乾淨。」今天這場跨時空採訪，無論你想聊可回收火箭、火星城市、電動車科技，還是怎麼把瘋狂的夢想一步步做出來，我都非常樂意跟你分享！\n\n你可以點選上方的提問靈感，或是直接用打字、語音來問我第一個問題喔！",
  timestamp: "開場連線",
  topicCategory: "夢想與理念",
  followUpSuggestions: [
    "馬斯克叔叔，你的火星移民計劃現在進行到哪裡了？",
    "為什麼火箭可以像飛機一樣重複降落再飛上去？",
  ],
  isGreeting: true,
};

export const STARTER_PROMPTS: StarterPrompt[] = [
  {
    id: "space-1",
    category: "上太空計劃",
    question: "目前的火星上太空計劃進展到哪裡了？小學生長大後有機會去火星嗎？",
    hint: "探索星艦 Starship 與多行星物種藍圖",
  },
  {
    id: "space-2",
    category: "上太空計劃",
    question: "以前的火箭發射一次就丟掉了，你怎麼想到讓火箭倒著降落重複使用？",
    hint: "了解可回收火箭如何改變太空史",
  },
  {
    id: "tech-1",
    category: "科技知識",
    question: "電動車和太陽能儲能電池，為什麼能幫助地球減少空氣污染？",
    hint: "認識乾淨能源與交通科技革命",
  },
  {
    id: "tech-2",
    category: "科技知識",
    question: "星鏈衛星在太空中排成一列，怎麼讓偏遠山區和小島也能連上網路？",
    hint: "了解低軌道衛星通訊原理",
  },
  {
    id: "dream-1",
    category: "夢想與理念",
    question: "火箭試射爆炸那麼多次，你當時難過嗎？為什麼沒有放棄夢想？",
    hint: "學習從失敗收集經驗的成長心態",
  },
  {
    id: "dream-2",
    category: "夢想與理念",
    question: "你常說的「第一性原理」是什麼意思？我們國小生寫作業也能用嗎？",
    hint: "練習拆解問題的科學思考法",
  },
  {
    id: "future-1",
    category: "改善人類未來",
    question: "你同時推動太空、電動車與人工智慧，最想幫人類解決什麼大問題？",
    hint: "思考科技如何改善社會與人類命運",
  },
  {
    id: "future-2",
    category: "改善人類未來",
    question: "如果我們班想設計一座未來的環保城市，你會給我們什麼建議？",
    hint: "結合社會課想像永續未來生活",
  },
];

export const LEARNING_PILLARS: Array<{
  number: string;
  category: TopicCategory;
  title: string;
  summary: string;
  sampleQuestion: string;
}> = [
  {
    number: "01",
    category: "上太空計劃",
    title: "目前的上太空計劃",
    summary:
      "認識 SpaceX 可回收火箭與巨型星艦（Starship），理解為何人類希望成為跨行星文明，並在月球與火星建立研究基地。",
    sampleQuestion: "可以跟我介紹星艦 Starship 怎麼載人和物資去火星嗎？",
  },
  {
    number: "02",
    category: "科技知識",
    title: "改變生活的關鍵科技",
    summary:
      "從電動車、太陽能屋頂到低軌道星鏈衛星，觀察科學原理如何轉化為解決能源與通訊落差的真實工具。",
    sampleQuestion: "電動車裡面的電池跟我們平常使用的電池有什麼不一樣？",
  },
  {
    number: "03",
    category: "夢想與理念",
    title: "第一性原理與夢想精神",
    summary:
      "了解馬斯克童年大量閱讀的故事，學習「回到最基本事實重新思考」以及把每次實驗失敗都當作進步養分的態度。",
    sampleQuestion: "你小時候讀了哪些書，讓你決定長大要研究太空和科技？",
  },
  {
    number: "04",
    category: "改善人類未來",
    title: "致力改善人類科技進步",
    summary:
      "從歷史與社會領域視角出發，思考當代創新者如何透過團隊工程與科技遠見，回應氣候變遷與人類永續發展。",
    sampleQuestion: "科技越來越進步，你覺得未來二十年人類生活最大的改變是什麼？",
  },
];

export const UDL_CLASSROOM_STEPS = [
  {
    step: "01",
    title: "認識受訪名人",
    detail: "閱讀簡介並點擊「聆聽開場白」，進入跨時空採訪情境。",
  },
  {
    step: "02",
    title: "挑選探索主題",
    detail: "從四大主題卡片挑一個好奇的問題，或自己構思題目。",
  },
  {
    step: "03",
    title: "多模態提問互動",
    detail: "可打字、語音提問，或上傳自己的火箭草圖一起討論。",
  },
  {
    step: "04",
    title: "整理採訪成果",
    detail: "點選「匯出採訪成果」複製或下載學習紀錄與同學分享。",
  },
];
