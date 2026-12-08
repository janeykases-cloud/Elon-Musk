import { useState } from "react";
import { ArrowRight, Compass, ShieldCheck } from "lucide-react";
import { LEARNING_PILLARS, MARS_BACKDROP_URL, UDL_CLASSROOM_STEPS } from "../data/curriculum";

interface MissionGuideViewProps {
  onStartWithQuestion: (question: string) => void;
  onBackToInterview: () => void;
}

export function MissionGuideView({
  onStartWithQuestion,
  onBackToInterview,
}: MissionGuideViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="space-y-8">
      {/* Wide Cinematic Educational Mission Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#1E2E4D] bg-[#0D1526]">
        <div className="relative aspect-[16/7] min-h-[240px] w-full bg-[#070C18]">
          {!heroImgFailed ? (
            <img
              src={MARS_BACKDROP_URL}
              alt="可回收太空船從地球飛向火星軌道的科學視覺圖"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F2142] via-[#0A1328] to-[#060A14]">
              <Compass className="h-12 w-12 text-sky-400" aria-hidden="true" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1526] via-[#0D1526]/65 to-[#060A14]/35"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
            <p className="text-xs font-medium text-sky-300">
              國小歷史／社會領域 · 多模態跨時空採訪教案
            </p>
            <h1 className="mt-2 max-w-2xl text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl lg:text-4xl">
              穿越時空採訪馬斯克，看見夢想如何推動人類科技史
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              透過一問一答與語音朗讀，像小小歷史記者一樣深入訪談當代太空與能源創新者，學習用科學思維思考人類的未來。
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={onBackToInterview}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
              >
                <span>進入跨時空專訪室</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Four Learning Pillars */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">四大核心探索面向</h2>
          <p className="mt-1 text-sm text-slate-400">
            點選任一主題的範例提問，即可直接帶入專訪室與馬斯克展開對話。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {LEARNING_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="flex flex-col justify-between rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-6"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-sky-300">
                  <span className="font-mono-tabular font-semibold">{pillar.number}.</span>
                  <span>{pillar.category}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-white">{pillar.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{pillar.summary}</p>
              </div>

              <div className="mt-5 border-t border-[#1A2945] pt-4">
                <button
                  type="button"
                  onClick={() => onStartWithQuestion(pillar.sampleQuestion)}
                  className="inline-flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl border border-[#243759] bg-[#111C33] px-4 py-2.5 text-left text-sm font-medium text-sky-200 transition-colors hover:border-sky-400/60 hover:bg-[#152442]"
                >
                  <span className="line-clamp-2">{pillar.sampleQuestion}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* UDL Classroom Workflow & Safety Ethics */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-100">通用學習設計（UDL）課堂四步驟</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {UDL_CLASSROOM_STEPS.map((item) => (
              <div key={item.step} className="space-y-1.5 border-t border-[#1A2945] pt-3">
                <p className="font-mono-tabular text-xs font-semibold text-sky-300">
                  步驟 {item.step}
                </p>
                <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                <p className="text-xs leading-relaxed text-slate-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#1E2E4D] bg-[#0D1526] p-6">
          <div>
            <div className="flex items-center gap-2 text-sky-300">
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-100">教學安全與隱私防護</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              <li>回覆來自本課的四大主題知識庫。這是教學模擬訪談，可把答案和資料來源一起查證。</li>
              <li>遇到課程範圍外的問題，系統會引導你重新聚焦。</li>
              <li>提問、畫作與錄音留在你使用的裝置。辨識前可能需要下載模型，文字提問可以直接使用。</li>
            </ul>
            <p className="mt-4 text-sm text-slate-300">查證資料</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li><a className="text-sky-300 underline" href="https://science.nasa.gov/mars/facts/" target="_blank" rel="noreferrer">NASA 火星資料</a></li>
              <li><a className="text-sky-300 underline" href="https://www.spacex.com/vehicles/falcon-9/" target="_blank" rel="noreferrer">SpaceX 獵鷹九號</a></li>
              <li><a className="text-sky-300 underline" href="https://www.epa.gov/greenvehicles/electric-vehicle-myths" target="_blank" rel="noreferrer">美國環保署電動車資料</a></li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}