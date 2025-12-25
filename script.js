// بياناتك التي أرفقتها
const SUPABASE_URL = "https://yfdcehdtflpmjhtdktnz.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmZGNlaGR0ZmxwbWpodGRrdG56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5NTk1NzcsImV4cCI6MjA4MDUzNTU3N30.phWJor_ZGI883-sdcqLf_riySSbkEMmk8kn_RIMzLpI";
const OPENAI_KEY = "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";

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
let currentCode = "";

// عند تحميل الصفحة، اجلب المشاريع القديمة من "البيت"
window.onload = loadProjects;

async function buildWebsite() {
    const prompt = document.getElementById('promptInput').value.trim();
    if (!prompt) return;

    toggleLoader(true);

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4o",
                messages: [
                    { role: "system", content: "You are a master web developer. Create a full HTML page with Tailwind CSS. Return only the code." },
                    { role: "user", content: prompt }
                ]
            })
        });

        const data = await response.json();
        currentCode = data.choices[0].message.content.replace(/```html|```/g, "").trim();

        renderPreview(currentCode);
        await saveProject(prompt, currentCode);
        loadProjects(); // تحديث المعرض فوراً

    } catch (e) {
        alert("حدث خطأ في الاتصال");
    } finally {
        toggleLoader(false);
    }
}

// وظيفة حفظ المشروع في قاعدة البيانات
async function saveProject(prompt, code) {
    await supabase.from('generated_sites').insert([{ 
        prompt: prompt, 
        html_code: code,
        created_at: new Date()
    }]);
}

// وظيفة جلب المشاريع لعرضها في "البيت"
async function loadProjects() {
    const { data: projects, error } = await supabase
        .from('generated_sites')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return;

    const grid = document.getElementById('projectsGrid');
    document.getElementById('projectCount').innerText = `${projects.length} مشاريع`;

    if (projects.length === 0) return;

    grid.innerHTML = projects.map(p => `
        <div class="glass p-4 rounded-2xl border border-slate-800 project-card transition-all cursor-pointer hover:bg-slate-900/50" onclick="restoreProject('${p.id}')">
            <div class="flex items-center justify-between mb-3">
                <div class="p-2 bg-blue-500/10 rounded-lg"><i data-lucide="code" class="text-blue-500 w-4 h-4"></i></div>
                <span class="text-[8px] text-slate-500">${new Date(p.created_at).toLocaleDateString('ar-EG')}</span>
            </div>
            <h3 class="text-xs font-bold truncate mb-1 text-white">${p.prompt}</h3>
            <p class="text-[9px] text-slate-500 line-clamp-2">انقر لمعاينة الكود واستعادته في المحرر...</p>
        </div>
    `).join('');
    
    lucide.createIcons();
}

// استعادة مشروع قديم للمعاينة الحالية
async function restoreProject(id) {
    const { data } = await supabase.from('generated_sites').select('*').eq('id', id).single();
    if (data) {
        currentCode = data.html_code;
        renderPreview(currentCode);
        document.getElementById('promptInput').value = data.prompt;
    }
}

function renderPreview(code) {
    const frame = document.getElementById('previewFrame');
    const doc = frame.contentWindow.document;
    doc.open(); doc.write(code); doc.close();
}

function toggleLoader(show) {
    document.getElementById('loader').classList.toggle('hidden', !show);
}

document.getElementById('buildBtn').onclick = buildWebsite;
lucide.createIcons();
    headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4-turbo", // أو gpt-3.5-turbo
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: prompt }
                ],
                temperature: 0.7
            })
        });

        const data = await response.json();
        const rawCode = data.choices[0].message.content;
        
        // تنظيف الكود من علامات الماركداون
        currentCode = rawCode.replace(/```html|```/g, "").trim();

        updateUI();
        saveHistory(prompt);
        
    } catch (error) {
        console.error("خطأ:", error);
        alert("حدث خطأ في الاتصال بالذكاء الاصطناعي");
    } finally {
        toggleLoading(false);
    }
}

function updateUI() {
    // تحديث المعاينة
    const doc = previewFrame.contentWindow.document;
    doc.open();
    doc.write(currentCode);
    doc.close();

    // تحديث الكود المصدري
    codeView.textContent = currentCode;
    
    // إظهار النتائج
    switchTab('preview');
    siteCount++;
    document.getElementById('siteCount').innerText = siteCount;
}

async function saveHistory(prompt) {
    await supabase.from('generated_sites').insert([
        { prompt: prompt, html_code: currentCode }
    ]);
}

function toggleLoading(isLoading) {
    loader.classList.toggle('hidden', !isLoading);
    actionBtn.disabled = isLoading;
}

function switchTab(tab) {
    const isPreview = tab === 'preview';
    previewFrame.classList.toggle('hidden', !isPreview);
    codeView.classList.toggle('hidden', isPreview);
    
    // تغيير شكل الأزرار
    document.getElementById('tabPreview').className = isPreview ? "text-sm font-medium text-blue-400 border-b-2 border-blue-400 h-full px-2" : "text-sm font-medium text-slate-400 h-full px-2";
    document.getElementById('tabCode').className = !isPreview ? "text-sm font-medium text-blue-400 border-b-2 border-blue-400 h-full px-2" : "text-sm font-medium text-slate-400 h-full px-2";
}

// تحميل الملف
document.getElementById('downloadBtn').onclick = () => {
    if (!currentCode) return;
    const blob = new Blob([currentCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'website_ai.html';
    a.click();
};

actionBtn.onclick = buildWebsite;
