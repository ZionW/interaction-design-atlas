# 互動設計圖鑑

用 Arduino 和 ESP32 做互動裝置的繁體中文圖鑑，給設計系學生使用。每個條目都有可操作的示範、接線圖、分三步的程式、參數說明和排錯方法。

> **本站內容由 AI 生成，可能會有錯誤。程式已通過編譯，尚未逐一接線實測。接線前請拔掉 USB 線，並核對零件說明。**

網站：**https://zionw.github.io/interaction-design-atlas/**

也可以下載後直接用瀏覽器開啟 `index.html` 就能看，不需要安裝。

開發板的特色、腳位與注意事項在 `boards.html`。

## 已完成的條目

1. 按鈕切換燈光模式
2. 旋鈕控制亮度與閃爍速度（附旋鈕剖面動畫）
3. 環境變暗時自動亮燈
4. 靠近時燈光漸亮
5. 距離控制指針轉動（附伺服馬達剖面動畫）

其餘七個條目列在總清單，標示為「尚未製作」。

## 器材

以 Arduino Leonardo 相容板的入門套件為準。ESP32 不在套件內，需要另外購買。

## 檔案

| 檔案 | 用途 |
|---|---|
| `site.js` | 條目清單、頁首、側邊清單、外觀切換。新增條目時改這裡 |
| `common.js` | 參數滑桿、複製程式等共用功能 |
| `style.css` | 全站樣式，含一般與圖鑑機兩種外觀 |
| `check.mjs` | 取出網頁裡的 Arduino 程式並逐一編譯：`node check.mjs`，需要 `arduino-cli` |
| `tools/` | 產生剖面動畫：`node tools/build-anatomy-servo.mjs`。產生時需要 anatomy 技能，看網頁不需要 |

## 授權聲明

`02-knob-inside.js` 和 `05-servo-inside.js` 內含 [Anatomy](https://github.com/wheresryan22/anatomy) 的繪圖程式，MIT 授權，全文見 `LICENSE-anatomy.txt`。
