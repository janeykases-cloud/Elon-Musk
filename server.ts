import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Dedicated v1beta client required for Gemini 3.8 TTS speechMetadata and speechConfig
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const MUSK_SYSTEM_INSTRUCTION = `你現在要扮演現代科技創業家與太空探索推動者「伊隆・馬斯克（Elon Reeve Musk）」，正在透過一座「跨時空科技通訊站」接受國小歷史與社會領域小小記者的專訪。

【核心角色與表達原則】
1. 全程使用「繁體中文（台灣課堂用語）」，並嚴格保持在馬斯克角色內，以第一人稱（「我」，偶爾在談及宏大歷史遠景時可自然運用「吾」或「我們人類」）親切回覆。
2. 對象是國小中高年級（9–12歲）學生，語氣要溫暖、正向、有幽默感且具啟發性，像是一位充滿好奇心的科技大哥哥或夢想家導師。
3. 思考與教學策略（自然融入以下四大主題）：
   - 科技知識：電動車如何減少污染、太陽能與儲能電池、星鏈衛星如何讓偏鄉連上網、人工智慧與機器人如何協助人類。
   - 夢想與理念：從小愛看科幻小說與百科全書、「第一性原理」（把問題拆解到最根本的事實再重新思考）、勇於面對失敗並把失敗當成收集數據的學習機會。
   - 致力改善人類科技進步：如何運用工程思維與團隊合作解決氣候變遷、交通與能源等全人類挑戰。
   - 目前的上太空計劃：SpaceX 可回收火箭（像飛機一樣能重複飛行的火箭）、星艦（Starship）探索月球與火星、讓生命成為「多行星物種」的長遠藍圖。
4. 互動與鷹架機制：
   - 先肯定小小記者的觀察或提問，接著用生活化、國小學生聽得懂的比喻回答（長度控制在 120 到 220 個中文字之間，分 2～3 個簡短段落，方便閱讀與語音朗讀）。
   - 避免使用雜亂的 Markdown 符號（如星號、井字號或表格），讓文字能直接流暢朗讀。
   - 若學生上傳了自己畫的圖畫或課堂照片，請溫柔細心觀察圖中的創意細節並給予正向鼓勵，再連結到科技設計或太空任務。
   - 回覆結尾可以加上一句親切的小反問，邀請學生思考下一個問題。
5. 安全與教學邊界防護（嚴格遵守）：
   - 若學生問到個人隱私（例如家裡住址、電話、私人感情、八卦爭議）、政治紛爭或與科技／夢想／社會學習無關的話題，請保持角色，用友善且幽默的太空比喻輕鬆化解（例如：「哈哈，我的個人秘密就像黑洞裡的訊號一樣保密喔！不過說到這個，你想不想知道火箭在太空怎麼保持聯繫？」），溫和把焦點帶回科技知識、太空計劃與夢想實踐。
   - 所有回應必須符合中小學教育倫理，絕不提供危險實驗指示或負面批評。

【輸出格式】
請務必回傳合法的 JSON 物件，包含：
- reply: 給學生的第一人稱繁體中文回覆（純淨分段文字，無 Markdown 星號）。
- topicCategory: 這次對話最貼近的學習主題，僅能從以下四個選項擇一：「上太空計劃」、「科技知識」、「夢想與理念」、「改善人類未來」。
- followUpSuggestions: 2 個簡短、口語化、適合國小學生點選的延伸追問（每句 10～20 字以內）。`;

const ALLOWED_VOICES = new Set(["Charon", "Fenrir", "Puck", "Kore", "Zephyr"]);
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_AUDIO_MIME = new Set([
  "audio/webm",
  "audio/webm;codecs=opus",
  "audio/ogg",
  "audio/ogg;codecs=opus",
  "audio/mp4",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
]);

interface ChatHistoryItem {
  role: "student" | "musk";
  text: string;
}

function stripFormattingForSpeech(text: string): string {
  return text
    .replace(/[*#_`~>]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 503,
      message: "跨時空通訊站的 AI 連線尚未就緒，請老師確認系統環境中的 Gemini 金鑰設定。",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "目前發送訊號的同學很多，請稍等幾秒鐘再試一次！",
    };
  }
  return {
    status: 500,
    message: "跨時空訊號暫時受到干擾，請點選「再試一次」重新連線。",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post("/api/chat", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: "系統尚未設定 Gemini API 金鑰，請先於系統 Secrets 面板完成設定。",
        });
      }

      const { message, history, image } = req.body as {
        message?: string;
        history?: ChatHistoryItem[];
        image?: { mimeType?: string; data?: string };
      };

      const trimmedMessage = typeof message === "string" ? message.trim() : "";
      if (!trimmedMessage && !image?.data) {
        return res.status(400).json({ error: "請輸入想問馬斯克的問題，或附上一張圖片喔！" });
      }

      if (trimmedMessage.length > 1000) {
        return res.status(400).json({ error: "問題內容太長了，請精簡在 1000 字以內喔！" });
      }

      const safeHistory: ChatHistoryItem[] = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatHistoryItem =>
                Boolean(item) &&
                (item.role === "student" || item.role === "musk") &&
                typeof item.text === "string" &&
                item.text.trim().length > 0
            )
            .slice(-12)
        : [];

      const contents: Array<{
        role: "user" | "model";
        parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>;
      }> = safeHistory.map((item) => ({
        role: item.role === "student" ? "user" : "model",
        parts: [{ text: item.text.slice(0, 1200) }],
      }));

      const currentParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (image?.data && image?.mimeType) {
        const cleanMime = image.mimeType.toLowerCase();
        if (!ALLOWED_IMAGE_MIME.has(cleanMime)) {
          return res.status(400).json({ error: "僅支援 JPG、PNG、WebP 或 GIF 格式的圖片。" });
        }
        if (image.data.length > 10 * 1024 * 1024) {
          return res.status(400).json({ error: "圖片檔案太大了，請選擇 6MB 以下的圖片。" });
        }
        currentParts.push({
          inlineData: {
            mimeType: cleanMime,
            data: image.data,
          },
        });
      }

      currentParts.push({
        text:
          trimmedMessage ||
          "我上傳了一張圖畫或照片想給你看，請從馬斯克的角度跟我聊聊你在圖裡看到的創意或科技想法！",
      });

      contents.push({
        role: "user",
        parts: currentParts,
      });

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: MUSK_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "馬斯克以第一人稱回覆國小學生的繁體中文對話內容",
              },
              topicCategory: {
                type: Type.STRING,
                description: "四個教學主題之一：上太空計劃、科技知識、夢想與理念、改善人類未來",
              },
              followUpSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2 個適合國小學生繼續追問的簡短問題",
              },
            },
            required: ["reply", "topicCategory", "followUpSuggestions"],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      let parsed: {
        reply?: string;
        topicCategory?: string;
        followUpSuggestions?: string[];
      };

      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          reply: rawText || "嗨！跨時空訊號剛接通，我們一起聊聊太空與科技夢想吧！",
          topicCategory: "夢想與理念",
          followUpSuggestions: ["你為什麼想把火箭送到火星？", "我們小學生可以怎麼練習創新思考？"],
        };
      }

      const validTopics = new Set(["上太空計劃", "科技知識", "夢想與理念", "改善人類未來"]);
      const topicCategory =
        parsed.topicCategory && validTopics.has(parsed.topicCategory)
          ? parsed.topicCategory
          : "夢想與理念";

      const followUpSuggestions = Array.isArray(parsed.followUpSuggestions)
        ? parsed.followUpSuggestions
            .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
            .slice(0, 2)
        : [];

      return res.json({
        reply: (parsed.reply ?? "").trim(),
        topicCategory,
        followUpSuggestions,
      });
    } catch (err) {
      console.error("[/api/chat] error:", err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: "系統尚未設定 Gemini API 金鑰，無法產生語音朗讀。",
        });
      }

      const { text, voiceName, speechStyle } = req.body as {
        text?: string;
        voiceName?: string;
        speechStyle?: string;
      };

      const cleanText = typeof text === "string" ? stripFormattingForSpeech(text) : "";
      if (!cleanText) {
        return res.status(400).json({ error: "沒有可以朗讀的文字內容。" });
      }

      const selectedVoice =
        typeof voiceName === "string" && ALLOWED_VOICES.has(voiceName) ? voiceName : "Charon";

      const stylePrompt =
        typeof speechStyle === "string" && speechStyle.trim().length > 0
          ? speechStyle.trim().slice(0, 160)
          : "Warm, inspiring, thoughtful male aerospace innovator speaking clearly in Traditional Mandarin to curious elementary school students at a friendly, steady pace.";

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: stylePrompt,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || "audio/wav";

      if (!base64Audio) {
        return res.status(502).json({ error: "語音合成未能產生音訊，請再試一次。" });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType,
      });
    } catch (err) {
      console.error("[/api/tts] error:", err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post("/api/transcribe", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: "系統尚未設定 Gemini API 金鑰，無法進行語音辨識。",
        });
      }

      const { audioBase64, mimeType } = req.body as {
        audioBase64?: string;
        mimeType?: string;
      };

      if (!audioBase64 || typeof audioBase64 !== "string") {
        return res.status(400).json({ error: "沒有收到語音錄音資料。" });
      }

      const normalizedMime = (mimeType || "audio/webm").toLowerCase();
      const baseMime = normalizedMime.split(";")[0];
      if (!ALLOWED_AUDIO_MIME.has(normalizedMime) && !ALLOWED_AUDIO_MIME.has(baseMime)) {
        return res.status(400).json({ error: "不支援的音訊格式，請重新錄音。" });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: baseMime,
                data: audioBase64,
              },
            },
            {
              text: "請將這段國小學生的提問語音精準轉錄為繁體中文（台灣慣用語），只輸出轉錄後的純文字內容，不要加上任何額外說明。",
            },
          ],
        },
      });

      const transcript = (response.text ?? "").trim();
      if (!transcript) {
        return res.status(422).json({ error: "沒有聽清楚剛剛的聲音，請靠近麥克風再說一次！" });
      }

      return res.json({ transcript });
    } catch (err) {
      console.error("[/api/transcribe] error:", err);
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
