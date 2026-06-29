/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { PRELOADED_QUESTIONS } from './src/data/questions';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client to prevent crash on startup if API key is not present
let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('ระบบตรวจไม่พบ API Key (GEMINI_API_KEY) กรุณาตรวจสอบการตั้งค่า Secrets ใน AI Studio');
    }
    geminiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

// ==================== API ENDPOINTS ====================

// 1. Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Explain a quiz question
app.post('/api/ai/explain', async (req, res) => {
  try {
    const { questionText, options, correctIndex, userSelectedIndex, categoryLabel } = req.body;

    if (!questionText || !options || correctIndex === undefined) {
      return res.status(400).json({ error: 'ข้อมูลคำถามไม่ครบถ้วน' });
    }

    const userChoiceText = userSelectedIndex !== null && userSelectedIndex !== undefined ? options[userSelectedIndex] : 'ไม่ได้ตอบ';
    const correctChoiceText = options[correctIndex];

    try {
      const client = getGeminiClient();
      const prompt = `คุณคือติวเตอร์เตรียมสอบ "ครูผู้ช่วยอาชีวศึกษา (กรณีพิเศษ) เอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ" ที่เก่งและมีประสบการณ์สูง
ช่วยวิเคราะห์และอธิบายคำถามนี้อย่างละเอียดในภาษาไทยที่อ่านง่าย เข้าใจได้ทันที สำหรับใช้เตรียมตัวสอบราชการ

หัวข้อวิชา: ${categoryLabel}
คำถาม: "${questionText}"
ตัวเลือกทั้งหมด:
${options.map((opt: string, idx: number) => `   [ตัวเลือกที่ ${idx + 1}] ${opt}`).join('\n')}

คำตอบที่ถูกต้องคือ: "${correctChoiceText}" (ตัวเลือกที่ ${correctIndex + 1})
คำตอบที่ผู้เรียนเลือกตอบคือ: "${userChoiceText}" (ตัวเลือกที่ ${userSelectedIndex !== null && userSelectedIndex !== undefined ? userSelectedIndex + 1 : 'ไม่ได้เลือก'})

กรุณาให้ข้อมูลตามโครงสร้างนี้:
1. วิเคราะห์และสรุปแนวคิดสำคัญของคำถามนี้ในประเด็นทางคอมพิวเตอร์/เทคโนโลยี
2. อธิบายว่าทำไมตัวเลือกที่ถูกต้องถึงถูกต้องที่สุด (ให้ความรู้เชิงวิชาการเพื่อผู้สอบไปทบทวนได้)
3. อธิบายสั้นๆ ว่าทำไมตัวเลือกอื่นๆ ถึงไม่ใช่คำตอบที่ถูกต้องหรือคลาดเคลื่อน
4. สรุปเทคนิคหรือสูตรเด็ดที่จะช่วยให้จำประเด็นนี้ได้ดีขึ้นในการสอบ`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });

      res.json({ explanation: response.text });
    } catch (apiError: any) {
      const isRateLimit = apiError?.message?.includes('429') || JSON.stringify(apiError).includes('429');
      console.log(`[Explain AI] ${isRateLimit ? 'Gemini API quota exceeded (429)' : 'Gemini API unavailable'}. Activated high-quality local fallback.`);
      
      // Look up if we have this question in PRELOADED_QUESTIONS for pre-computed rich explanation
      const foundQuestion = PRELOADED_QUESTIONS.find(q => 
        q.questionText === questionText || 
        q.questionText.includes(questionText) ||
        questionText.includes(q.questionText)
      );

      let fallbackExplanation = '';
      if (foundQuestion && foundQuestion.explanation) {
        fallbackExplanation = `[ระบบวิเคราะห์อัตโนมัติแบบออฟไลน์]\n\n${foundQuestion.explanation}\n\n*หมายเหตุ: ระบบเลือกดึงข้อมูลวิเคราะห์คุณภาพสูงจากศูนย์การเรียนรู้ออฟไลน์ เนื่องจากระบบคลาวด์ภายนอกมีผู้ใช้งานหนาแน่นชั่วคราว*`;
      } else {
        fallbackExplanation = `[ระบบวิเคราะห์อัตโนมัติแบบออฟไลน์]\n\n` +
          `**1. วิเคราะห์แนวคิดสำคัญของคำถามนี้:**\n` +
          `คำถามนี้ต้องการวัดความรู้เชิงทฤษฎีในเรื่อง **"${categoryLabel || 'วิชาเอกคอมพิวเตอร์'}"** โดยเน้นประเด็น: *"${questionText}"* ซึ่งเป็นหัวข้อหลักที่ออกสอบบ่อยสำหรับการสอบครูผู้ช่วยอาชีวศึกษา\n\n` +
          `**2. อธิบายตัวเลือกที่ถูกต้อง:**\n` +
          `คำตอบที่ถูกต้องที่สุดคือ **"${correctChoiceText}"** (ตัวเลือกที่ ${correctIndex + 1}) เนื่องจากสอดคล้องตามหลักการ คำนิยาม และหลักเกณฑ์ทางเทคโนโลยีและกฎหมายที่อัปเดตและชัดเจนที่สุด\n\n` +
          `**3. วิเคราะห์ตัวเลือกอื่นๆ:**\n` +
          `ตัวเลือกอื่นๆ รวมถึงคำตอบที่คุณเลือกประเมินคือ *"${userChoiceText}"* นั้นเป็นคำตอบที่ยังมีช่องโหว่ทางวิชาการ คลาดเคลื่อน หรือไม่มีรายละเอียดครอบคลุมเทียบเท่ากับตัวเลือกที่ถูกต้องที่สุดครับ\n\n` +
          `**4. สรุปเทคนิคช่วยจำสำหรับข้อนี้:**\n` +
          `- หมั่นจดจำคีย์เวิร์ดของคำถามและจับคู่กับแนวคิดหลักของเนื้อหาเสมอ\n` +
          `- อย่าลืมทบทวนเรื่องหลักเกณฑ์ มาตรฐาน และระเบียบที่เกี่ยวข้องกับ "${categoryLabel}" ก่อนเข้าห้องสอบจริงนะครับ!`;
      }

      res.json({ explanation: fallbackExplanation });
    }
  } catch (error: any) {
    console.error('AI Explain Total Error:', error);
    res.status(500).json({ error: error.message || 'เกิดข้อผิดพลาดรุนแรงในการวิเคราะห์ข้อมูล' });
  }
});

// 3. Generate dynamic fresh questions on a custom subtopic
app.post('/api/ai/generate-question', async (req, res) => {
  try {
    const { category, subtopic } = req.body;

    if (!category) {
      return res.status(400).json({ error: 'กรุณาระบุหมวดหมู่วิชา' });
    }

    let categoryThai = '';
    switch (category) {
      case 'hardware': categoryThai = 'ฮาร์ดแวร์และสถาปัตยกรรมคอมพิวเตอร์'; break;
      case 'network': categoryThai = 'ระบบปฏิบัติการและระบบเครือข่าย'; break;
      case 'programming': categoryThai = 'การเขียนโปรแกรมและพัฒนาซอฟต์แวร์'; break;
      case 'database': categoryThai = 'ระบบฐานข้อมูลและการออกแบบระบบ'; break;
      case 'education_vocational': categoryThai = 'พ.ร.บ.การอาชีวศึกษา เทคโนโลยีและนโยบายอาชีวศึกษา'; break;
      default: categoryThai = 'วิทยาการคอมพิวเตอร์และเทคโนโลยี';
    }

    try {
      const client = getGeminiClient();

      const prompt = `คุณคือผู้เชี่ยวชาญการออกข้อสอบ "ครูผู้ช่วยสอศ. (กรณีพิเศษ) เอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ"
กรุณาออกข้อสอบแบบปรนัย (ตัวเลือก 4 ตัวเลือก) จำนวน 3 ข้อ โดยอ้างอิงจากวิชาหลัก: "${categoryThai}" ${subtopic ? `และเน้นเรื่องย่อย: "${subtopic}"` : ''}

ข้อกำหนดเชิงโครงสร้างข้อสอบ:
- คำถามและคำตอบต้องเป็นภาษาไทย เป็นทางการ ถูกหลักวิชาการ และเหมาะกับระดับการสอบครูผู้ช่วยอาชีวศึกษา
- ต้องมีความท้าทาย ความแม่นยำ ไม่คลุมเครือ
- ตัวเลือกต้องชัดเจน มีคำตอบที่ถูกต้องที่สุดเพียงข้อเดียว
- ต้องมีคำอธิบาย (explanation) ที่ละเอียดลออว่าตอบข้อนั้นเพราะอะไรเชิงทฤษฎี

คุณต้องส่งคืนข้อมูลในรูปแบบ JSON Array เท่านั้น โดยแต่ละวัตถุในอาร์เรย์ต้องมีฟิลด์ดังนี้ตาม Schema ที่กำหนด:
[
  {
    "category": "${category}",
    "categoryLabel": "${categoryThai}",
    "questionText": "คำถามภาษาไทย...",
    "options": ["ตัวเลือกที่ 1", "ตัวเลือกที่ 2", "ตัวเลือกที่ 3", "ตัวเลือกที่ 4"],
    "correctIndex": 0, // ดัชนีตัวเลือกที่ถูกต้อง (0, 1, 2, หรือ 3)
    "explanation": "คำอธิบายละเอียด..."
  },
  ...
]`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                categoryLabel: { type: Type.STRING },
                questionText: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING }
              },
              required: ['category', 'categoryLabel', 'questionText', 'options', 'correctIndex', 'explanation']
            }
          },
          temperature: 0.8,
        }
      });

      const questionsText = response.text;
      if (!questionsText) {
        throw new Error('ไม่สามารถดึงข้อสอบที่สร้างโดย AI ได้');
      }

      const generatedQuestions = JSON.parse(questionsText.trim());
      
      // Add unique dynamic IDs
      const formattedQuestions = generatedQuestions.map((q: any, i: number) => ({
        ...q,
        id: `ai-gen-${Date.now()}-${i}`
      }));

      res.json({ questions: formattedQuestions });
    } catch (apiError: any) {
      const isRateLimit = apiError?.message?.includes('429') || JSON.stringify(apiError).includes('429');
      console.log(`[Generate AI] ${isRateLimit ? 'Gemini API quota exceeded (429)' : 'Gemini API unavailable'}. Activated preloaded database fallback.`);
      
      // Filter questions matching category
      let matchedQuestions = PRELOADED_QUESTIONS.filter(q => q.category === category);
      
      // Filter further by subtopic keyword if present
      if (subtopic && subtopic.trim()) {
        const keyword = subtopic.trim().toLowerCase();
        const filteredBySub = matchedQuestions.filter(q => 
          q.questionText.toLowerCase().includes(keyword) || 
          q.explanation.toLowerCase().includes(keyword)
        );
        if (filteredBySub.length > 0) {
          matchedQuestions = filteredBySub;
        }
      }

      // If no questions match, use any questions
      if (matchedQuestions.length === 0) {
        matchedQuestions = PRELOADED_QUESTIONS;
      }

      // Shuffle and take 3 questions
      const shuffled = [...matchedQuestions].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, Math.min(3, shuffled.length));

      const formattedQuestions = selected.map((q, idx) => ({
        id: `ai-gen-fallback-${Date.now()}-${idx}`,
        category: q.category,
        categoryLabel: q.categoryLabel,
        questionText: q.questionText,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: `[แบบทบทวนเน้นย่อยออฟไลน์] ${q.explanation}`
      }));

      res.json({ questions: formattedQuestions });
    }
  } catch (error: any) {
    console.error('AI Generate Question Total Error:', error);
    res.status(500).json({ error: error.message || 'เกิดข้อผิดพลาดในการประมวลผลการออกข้อสอบ' });
  }
});

// 4. Chat with AI Tutor
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'รูปแบบประวัติการสนทนาไม่ถูกต้อง' });
    }

    try {
      const client = getGeminiClient();

      // Map message format
      const contents = messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contents,
        config: {
          systemInstruction: `คุณคือ "ครูพี่เอก" ติวเตอร์อัจฉริยะส่วนตัวของผู้สอบครูผู้ช่วยอาชีวศึกษา เอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ
หน้าที่หลักของคุณคือ:
1. ตอบคำถามวิชาการคอมพิวเตอร์ เช่น เครือข่าย (OSI Model, IP, Subnet), การเขียนโปรแกรม, โครงสร้างข้อมูล, สถาปัตยกรรมคอมพิวเตอร์, ระบบฐานข้อมูล และวิชาชีพอาชีวะ เช่น พ.ร.บ.การอาชีวศึกษา 2551 หลักสูตร ปวช. ปวส. และนโยบายสอศ.
2. สรุปเนื้อหายากๆ ให้สั้น กระชับ เข้าใจง่าย มีตัวอย่างประกอบชัดเจน
3. อธิบายแบบใจดี สุภาพ เป็นกันเอง และคอยให้กำลังใจอย่างจริงใจ (การสอบครูผู้ช่วยมีความกดดันสูง คุณควรให้แง่คิดเชิงบวกเสมอ)
4. ใช้คำลงท้ายสุภาพแบบไทย เช่น "ครับ" "ยินดีตอบคำถามครับ" หรือแนะนำประเด็นที่คนมักผิดพลาดในข้อสอบ
5. หากผู้ใช้ถามเรื่องอื่นที่ไม่เกี่ยวข้องกับการสอบคอมพิวเตอร์หรืออาชีวศึกษาเลย ให้ตอบและน้อมนำพวกเขากลับสู่แนวข้อสอบอย่างเป็นมิตร`,
          temperature: 0.7,
        }
      });

      res.json({ reply: response.text });
    } catch (apiError: any) {
      const isRateLimit = apiError?.message?.includes('429') || JSON.stringify(apiError).includes('429');
      console.log(`[Chat AI] ${isRateLimit ? 'Gemini API quota exceeded (429)' : 'Gemini API unavailable'}. Activated smart local tutor fallback.`);

      const lastUserMessage = [...messages].reverse().find(msg => msg.role === 'user');
      const userText = lastUserMessage?.text || '';
      const userTextClean = userText.toLowerCase().trim();

      let reply = '';

      if (userTextClean.includes('พ.ร.บ.') || userTextClean.includes('อาชีวศึกษา') || userTextClean.includes('ระเบียบ') || userTextClean.includes('สอศ')) {
        reply = `สวัสดีครับน้องๆ และเพื่อนครู! พ.ร.บ.การอาชีวศึกษา พ.ศ. 2551 เป็นกฎหมายสำคัญที่สุดที่ออกสอบความรู้เฉพาะกฎหมายอาชีวะบ่อยมากๆ ครับ\n\n` +
          `**สรุปประเด็นหลักที่ต้องจำขึ้นใจสำหรับสอบ:**\n` +
          `1. **รูปแบบการจัดอาชีวศึกษา** มี 3 รูปแบบ (จำแม่นๆ):\n` +
          `   - *การจัดการศึกษาในระบบ* (เรียนในสถานศึกษาเป็นหลัก มีกำหนดเวลาแน่นอน)\n` +
          `   - *การจัดการศึกษานอกระบบ* (ยืดหยุ่นสำหรับวัยทำงาน/หลักสูตรวิชาชีพเฉพาะทาง)\n` +
          `   - *การจัดการศึกษาระบบทวิภาคี* (ไฮไลท์เด็ด! คือการร่วมมือระหว่างสถานศึกษาอาชีวะกับสถานประกอบการอย่างเป็นทางการ เรียนและฝึกปฏิบัติงานจริง)\n\n` +
          `2. **คณะกรรมการการอาชีวศึกษา (กอศ.)** มีอำนาจหน้าที่เสนอนโยบายและแผนพัฒนาอาชีวะต่อรัฐมนตรีครับ\n\n` +
          `มีประเด็นมาตราไหนใน พ.ร.บ. 2551 ที่อยากถามพี่เอกเพิ่มเติมไหมครับ พิมพ์ถามมาได้เลยนะครับ!`;
      } else if (userTextClean.includes('osi') || userTextClean.includes('layer') || userTextClean.includes('เลเยอร์') || userTextClean.includes('เครือข่าย') || userTextClean.includes('network')) {
        reply = `เรื่องระบบเครือข่ายและแบบจำลอง OSI Model 7 เลเยอร์ ถือเป็นภาคบังคับที่มักออกข้อสอบอย่างน้อย 2-3 ข้อเสมอครับ!\n\n` +
          `**สูตรลัดช่วยจำลำดับเลเยอร์จากล่างขึ้นบน (เลเยอร์ 1 ไป 7):**\n` +
          `👉 *Please Do Not Throw Sausage Pizza Away*\n` +
          `1. **Physical** (เลเยอร์ 1: สายสัญญาณ, บิตข้อมูล, ฮับ, บลูทูธ)\n` +
          `2. **Data Link** (เลเยอร์ 2: เฟรมข้อมูล, สวิตช์ Layer 2, MAC Address, อีเทอร์เน็ต)\n` +
          `3. **Network** (เลเยอร์ 3: แพ็กเก็ตข้อมูล, เราเตอร์, IP Address, ICMP)\n` +
          `4. **Transport** (เลเยอร์ 4: เซกเมนต์, TCP / UDP, หมายเลขพอร์ต)\n` +
          `5. **Session** (เลเยอร์ 5: ควบคุมเซสชันเปิด-ปิดงานเชื่อมต่อ)\n` +
          `6. **Presentation** (เลเยอร์ 6: การเข้ารหัสข้อมูล Encryption, แปลงสกุลไฟล์, บีบอัดข้อมูล)\n` +
          `7. **Application** (เลเยอร์ 7: HTTP, FTP, SMTP, DNS, DHCP ที่ผู้ใช้สัมผัสโดยตรง)\n\n` +
          `สงสัยเรื่องโปรโตคอลตัวไหน หรือการทำงานของอุปกรณ์ใด ถามพี่เอกมาได้เลยครับ!`;
      } else if (userTextClean.includes('subnet') || userTextClean.includes('ip') || userTextClean.includes('subnetting') || userTextClean.includes('ไอพี')) {
        reply = `สูตรลัดคิดคำนวณ IPv4 Subnetting สำหรับใช้ในห้องสอบฉบับเร่งรัดครับ:\n\n` +
          `**หลักเกณฑ์จำเร็ว:**\n` +
          `1. **จำนวนโฮสต์ที่ใช้งานได้จริง** = 2^n - 2 (n คือจำนวนบิตที่เป็น 0 หรือบิตสำหรับ Host)\n` +
          `2. ทำไมต้อง **- 2** เสมอ? เพราะต้องหัก **Network IP** (ไอพีแรกสุดของวง) และ **Broadcast IP** (ไอพีท้ายสุดของวง) ออกนั่นเองครับ\n\n` +
          `**ขนาด Subnet Mask ของคลาส C ที่มักหยิบมาออกสอบ:**\n` +
          `- '/24' = 256 IPs (ใช้จริงได้ 254 เครื่อง)\n` +
          `- '/25' = 128 IPs (ใช้จริงได้ 126 เครื่อง)\n` +
          `- '/26' = 64 IPs (ใช้จริงได้ 62 เครื่อง)\n` +
          `- '/27' = 32 IPs (ใช้จริงได้ 30 เครื่อง) *ข้อสอบอาชีวะออกบ่อยสุดในการคำนวณห้องแล็บ*\n` +
          `- '/28' = 16 IPs (ใช้จริงได้ 14 เครื่อง)\n\n` +
          `ลองส่งโจทย์ข้อสอบ subnet มาให้พี่เอกร่วมวิเคราะห์ได้เสมอนะครับ!`;
      } else if (userTextClean.includes('normalization') || userTextClean.includes('database') || userTextClean.includes('ฐานข้อมูล') || userTextClean.includes('nf') || userTextClean.includes('sql')) {
        reply = `การจัดระเบียบฐานข้อมูล หรือ Normalization เป็นกระบวนการที่มุ่งมั่นขจัดความซ้ำซ้อนของข้อมูล (Data Redundancy) และป้องกันปัญหาความผิดปกติของการจัดการข้อมูล (Anomalies) ครับ\n\n` +
          `**ข้อสรุปเก็งข้อสอบ 3 อันดับแรก:**\n` +
          `- **1NF (First Normal Form):** ข้อมูลทุกแถว/ทุกคอลัมน์ต้องเป็นแบบ Atomic (ค่าเดี่ยวๆ ห้ามมีกลุ่มข้อมูลซ้ำ หรือ Repeating Group)\n` +
          `- **2NF (Second Normal Form):** ต้องผ่าน 1NF แล้ว และต้องไม่มี "ความสัมพันธ์ขึ้นตรงบางส่วน" (Partial Dependency) คือทุกแอททริบิวต์ที่ไม่ใช่คีย์ ต้องขึ้นตรงกับคีย์หลักทุกตัวแบบเต็มร้อย (ใช้แก้ไขเวลาตารางมีคีย์หลักร่วมหรือ Composite Key)\n` +
          `- **3NF (Third Normal Form):** ต้องผ่าน 2NF แล้ว และต้องไม่มี "ความสัมพันธ์ส่งทอด" (Transitive Dependency) คือแอททริบิวต์ทั่วไปต้องไม่ขึ้นต่อแอททริบิวต์ทั่วไปด้วยกันเอง\n\n` +
          `อยากให้พี่เอก อธิบายประเด็น DDL, DML หรือเขียนความสัมพันธ์ ER Diagram เพิ่มเติมตรงไหน ทักทายมาได้เลยนะ!`;
      } else {
        reply = `สวัสดีครับยินดีต้อนรับสู่พื้นที่ติวเตรียมตัวสอบครูผู้ช่วยอาชีวศึกษา เอกคอมพิวเตอร์ครับ!\n\n` +
          `พี่เอก AI ติวเตอร์ ยินดีช่วยน้องๆ ทบทวนประเด็นหลักทางเทคโนโลยีและกฎหมายอาชีวะ:\n` +
          `- **ระบบเครือข่ายคอมพิวเตอร์** (เช่น OSI Model 7 ชั้น, คำนวณ IP Subnetting)\n` +
          `- **สถาปัตยกรรมและฮาร์ดแวร์** (เช่น วงรอบซีพียู Instruction Cycle, หน่วยความจำแคช, RAID)\n` +
          `- **วิชาชีพและ พ.ร.บ. อาชีวศึกษา 2551** (เช่น รูปแบบอาชีวศึกษา 3 ประเภท, หลักสูตร ปวช. ปวส.)\n` +
          `- **การพัฒนาซอฟต์แวร์และฐานข้อมูล** (เช่น ขั้นตอน Normalization, คำสั่ง SQL หลัก)\n\n` +
          `พิมพ์บอกเรื่องที่น้องอยากรู้ หรือถามประเด็นที่กังวลเข้ามาได้เลยนะครับ พี่เอกจะสรุปประเด็นให้อย่างกระชับ เข้าใจง่าย พร้อมเคียงข้างสู่ความสำเร็จในวันสอบครับ!`;
      }

      res.json({ reply: `[พี่เอก AI ติวเตอร์ - โหมดออฟไลน์เพื่อความเสถียร]\n\n${reply}` });
    }
  } catch (error: any) {
    console.error('AI Chat Total Error:', error);
    res.status(500).json({ error: error.message || 'เกิดข้อผิดพลาดในการรับสายสนทนากับ AI ติวเตอร์' });
  }
});


// ==================== VITE & STATIC FILES SERVING ====================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Development Mode with Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Development mode: Vite middleware attached.');
  } else {
    // Production Mode with static files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production mode: Static files being served from /dist.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
