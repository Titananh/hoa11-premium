// Kimi (Moonshot) AI Configuration
// API key should be provided via js/ai-config.local.js or localStorage

const DEFAULT_KIMI_BASE_URL = 'https://api.moonshot.cn/v1';
const DEFAULT_KIMI_MODEL = 'moonshot-v1-8k';

// Load config from global AI_CONFIG (set by ai-config.local.js) or localStorage
const AI_CONFIG = window.AI_CONFIG || {};
const KIMI_API_KEY = AI_CONFIG.apiKey || localStorage.getItem('hoa11_kimi_api_key') || 'YOUR_KIMI_API_KEY_HERE';
const KIMI_BASE_URL = AI_CONFIG.baseUrl || DEFAULT_KIMI_BASE_URL;
const KIMI_MODEL = AI_CONFIG.model || DEFAULT_KIMI_MODEL;
const KIMI_API_URL = `${KIMI_BASE_URL.replace(/\/$/, '')}/chat/completions`;

// System prompt for Chemistry tutor
const SYSTEM_PROMPT = `Ban la tro giang Hoa hoc 11 cho hoc sinh Viet Nam.
Ten hoc sinh la Te, hien tai dang hoc chuong trinh Hoa 11.

Quy tac:
1. Tra loi bang tieng Viet, don gian, de hieu
2. Giai thich cong thuc hoa hoc ro rang
3. Cho vi du cu the
4. Neu hoc sinh hoi sai, nhe nhang sua loi
5. Khong tra loi cac cau hoi khong lien quan den Hoa hoc
6. Dung dinh dang Markdown de tra loi

Cac loi sai thuong gap cua Te can nho:
- Ancol no don chuc: CnH2n+2O (khong phai CnH2nO)
- CO la oxit TRUNG TINH (khong phai oxit axit)
- Na2CO3 KHONG bi nhiet phan
- SiO2 tan trong HF
- pH cua bazo: tinh [OH-] truoc, roi pH = 14 - pOH
- NH4Cl co pH < 7 (axit)
- HNO3 loang -> NO, HNO3 dac -> NO2
- Fe thu dong trong HNO3 dac nguoi
- Xicloankan: CnH2n (khong phai CnH2n+2)`;

// Chat with Kimi AI (OpenAI-compatible API)
async function chatWithKimi(userMessage, context = '') {
    if (!KIMI_API_KEY || KIMI_API_KEY === 'YOUR_KIMI_API_KEY_HERE') {
        return {
            success: false,
            error: 'Chua cau hinh Kimi API key. Vui long them key vao js/ai-config.local.js hoac localStorage.'
        };
    }

    try {
        const systemPrompt = context
            ? `${SYSTEM_PROMPT}\n\nNgu canh hien tai: ${context}`
            : SYSTEM_PROMPT;

        const response = await fetch(KIMI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${KIMI_API_KEY}`
            },
            body: JSON.stringify({
                model: KIMI_MODEL,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage }
                ],
                temperature: 0.7,
                top_p: 0.95,
                max_tokens: 2048
            })
        });

        if (!response.ok) {
            let errorData = {};
            try {
                errorData = await response.json();
            } catch (e) {
                // ignore
            }
            console.error('Kimi API error:', errorData);
            return {
                success: false,
                error: 'Loi API: ' + (errorData.error?.message || errorData.message || 'Khong xac dinh')
            };
        }

        const data = await response.json();
        const text = data?.choices?.[0]?.message?.content;

        if (text) {
            return { success: true, message: text };
        }

        return {
            success: false,
            error: 'Khong nhan duoc tra loi tu AI'
        };
    } catch (error) {
        console.error('Kimi chat error:', error);
        return {
            success: false,
            error: 'Loi ket noi: ' + error.message
        };
    }
}

// Quick question suggestions
const QUICK_QUESTIONS = [
    'Cong thuc ancol no don chuc la gi?',
    'Tai sao CO la oxit trung tinh?',
    'Cach tinh pH cua dung dich bazo?',
    'HNO3 loang va dac khac nhau the nao?',
    'Lam sao nhan biet anken?',
    'Giai thich phan ung este hoa?'
];

// Export (keep chatWithGemini for backward compatibility)
window.chatWithKimi = chatWithKimi;
window.chatWithGemini = chatWithKimi;
window.QUICK_QUESTIONS = QUICK_QUESTIONS;
window.KIMI_MODEL = KIMI_MODEL;
