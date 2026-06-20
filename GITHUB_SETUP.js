/**
 * Bellezza - GitHub Integration Guide
 * دليل كامل لربط متجر Bellezza بـ GitHub
 */

// ============================================
// الجزء 1: شرح التكامل مع GitHub
// ============================================

/*
GitHub API يسمح لنا بـ:
✅ حفظ البيانات مباشرة على GitHub
✅ استعادة البيانات من GitHub
✅ النسخ الاحتياطية التلقائية
✅ مزامنة البيانات بين الأجهزة
✅ التحكم في الإصدارات
*/

// ============================================
// الجزء 2: إنشاء Personal Access Token
// ============================================

/*
خطوات إنشاء Token:

1. اذهب إلى: https://github.com/settings/tokens
2. اضغط: Generate new token
3. اختر: Generate new token (classic)
4. امنح الصلاحيات التالية:
   ✓ repo (وكل الفرعية)
   ✓ workflow
   ✓ delete_repo
5. انسخ الـ Token
6. احفظه في مكان آمن

⚠️ هام: لن تتمكن من رؤية الـ Token مجدداً!
*/

// ============================================
// الجزء 3: إعداد Repository
// ============================================

/*
خطوات إنشاء Repository:

1. اذهب إلى: https://github.com/new
2. ملء البيانات:
   - Repository name: bellezza-store
   - Description: متجر Bellezza الإلكتروني
   - Public (حتى يمكن لأي شخص عرضه)
   - Add README.md
3. اضغط: Create repository

ستحصل على رابط مثل:
https://github.com/yourusername/bellezza-store
*/

// ============================================
// الجزء 4: رفع الملفات الأولى
// ============================================

/*
الطريقة 1: عبر GitHub Web Interface
1. اذهب إلى مستودعك
2. اضغط: Add file → Upload files
3. اسحب الملفات:
   - index.html
   - admin.html
   - style.css
   - script.js
   - admin-script.js
   - data.json (ملف فارغ)
4. اضغط: Commit changes

الطريقة 2: عبر Git Command Line
```bash
git clone https://github.com/yourusername/bellezza-store.git
cd bellezza-store
# انسخ ملفات المتجر هنا
git add .
git commit -m "Initial commit - Bellezza store"
git push
```
*/

// ============================================
// الجزء 5: دالات GitHub API
// ============================================

/**
 * دالة التحقق من اتصال GitHub
 */
async function verifyGitHubConnection(token, username, repo) {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}`,
            {
                headers: {
                    'Authorization': `token ${token}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            }
        );

        if (response.ok) {
            const data = await response.json();
            console.log('✅ الاتصال بـ GitHub نجح');
            console.log('Repository:', data.name);
            console.log('URL:', data.html_url);
            return true;
        } else {
            console.error('❌ فشل الاتصال - تحقق من Token والمستودع');
            return false;
        }
    } catch (error) {
        console.error('❌ خطأ:', error);
        return false;
    }
}

/**
 * دالة حفظ البيانات على GitHub
 */
async function saveDataToGitHub(token, username, repo, data) {
    try {
        // تحويل البيانات إلى JSON
        const content = btoa(JSON.stringify(data, null, 2));
        
        // الحصول على SHA من الملف الموجود (إن وجد)
        let sha = null;
        try {
            const getResponse = await fetch(
                `https://api.github.com/repos/${username}/${repo}/contents/data.json`,
                {
                    headers: {
                        'Authorization': `token ${token}`,
                        'Accept': 'application/vnd.github.v3+json'
                    }
                }
            );
            
            if (getResponse.ok) {
                const fileData = await getResponse.json();
                sha = fileData.sha;
            }
        } catch (e) {
            console.log('الملف جديد، سيتم إنشاء نسخة جديدة');
        }

        // حفظ/تحديث الملف
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}/contents/data.json`,
            {
                method: 'PUT',
                headers: {
                    'Authorization': `token ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/vnd.github.v3+json'
                },
                body: JSON.stringify({
                    message: `Backup - ${new Date().toLocaleString('ar-EG')}`,
                    content: content,
                    ...(sha && { sha: sha })
                })
            }
        );

        if (response.ok) {
            const result = await response.json();
            console.log('✅ تم حفظ البيانات بنجاح');
            console.log('Commit:', result.commit.message);
            return true;
        } else {
            console.error('❌ فشل الحفظ');
            return false;
        }
    } catch (error) {
        console.error('❌ خطأ في الحفظ:', error);
        return false;
    }
}

/**
 * دالة استعادة البيانات من GitHub
 */
async function loadDataFromGitHub(token, username, repo) {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}/contents/data.json`,
            {
                headers: {
                    'Authorization': `token ${token}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            }
        );

        if (response.ok) {
            const fileData = await response.json();
            const content = JSON.parse(atob(fileData.content));
            console.log('✅ تم تحميل البيانات من GitHub');
            return content;
        } else {
            console.log('⚠️ ملف البيانات غير موجود');
            return null;
        }
    } catch (error) {
        console.error('❌ خطأ في التحميل:', error);
        return null;
    }
}

/**
 * دالة الحصول على سجل النسخ الاحتياطية
 */
async function getBackupHistory(token, username, repo) {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}/commits?path=data.json&per_page=10`,
            {
                headers: {
                    'Authorization': `token ${token}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            }
        );

        if (response.ok) {
            const commits = await response.json();
            console.log('✅ تم تحميل السجل');
            
            const history = commits.map(commit => ({
                date: commit.commit.author.date,
                message: commit.commit.message,
                sha: commit.sha.substring(0, 7),
                author: commit.commit.author.name
            }));
            
            return history;
        }
    } catch (error) {
        console.error('❌ خطأ في تحميل السجل:', error);
        return [];
    }
}

/**
 * دالة استعادة نسخة قديمة
 */
async function restoreBackup(token, username, repo, commitSha) {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}/contents/data.json?ref=${commitSha}`,
            {
                headers: {
                    'Authorization': `token ${token}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            }
        );

        if (response.ok) {
            const fileData = await response.json();
            const content = JSON.parse(atob(fileData.content));
            console.log('✅ تم استعادة النسخة من commit:', commitSha);
            return content;
        }
    } catch (error) {
        console.error('❌ خطأ في الاستعادة:', error);
        return null;
    }
}

/**
 * دالة إنشاء ملفات إضافية
 */
async function createFileOnGitHub(token, username, repo, filepath, content, message) {
    try {
        const encodedContent = btoa(content);
        
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}/contents/${filepath}`,
            {
                method: 'PUT',
                headers: {
                    'Authorization': `token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: message,
                    content: encodedContent
                })
            }
        );

        if (response.ok) {
            console.log('✅ تم إنشاء الملف:', filepath);
            return true;
        }
    } catch (error) {
        console.error('❌ خطأ في إنشاء الملف:', error);
        return false;
    }
}

/**
 * دالة حذف ملف من GitHub
 */
async function deleteFileFromGitHub(token, username, repo, filepath) {
    try {
        // الحصول على SHA الملف
        const getResponse = await fetch(
            `https://api.github.com/repos/${username}/${repo}/contents/${filepath}`,
            {
                headers: {
                    'Authorization': `token ${token}`
                }
            }
        );

        if (!getResponse.ok) return false;

        const fileData = await getResponse.json();
        const sha = fileData.sha;

        // حذف الملف
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}/contents/${filepath}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: `Delete ${filepath}`,
                    sha: sha
                })
            }
        );

        if (response.ok) {
            console.log('✅ تم حذف الملف:', filepath);
            return true;
        }
    } catch (error) {
        console.error('❌ خطأ في الحذف:', error);
        return false;
    }
}

// ============================================
// الجزء 6: مثال عملي كامل
// ============================================

/*
استخدام الدوال بسهولة:

// 1. التحقق من الاتصال
await verifyGitHubConnection(
    'ghp_YourTokenHere',
    'yourusername',
    'bellezza-store'
);

// 2. حفظ البيانات
await saveDataToGitHub(
    'ghp_YourTokenHere',
    'yourusername',
    'bellezza-store',
    {
        products: AppState.products,
        orders: AppState.orders,
        customers: AppState.customers
    }
);

// 3. تحميل البيانات
const data = await loadDataFromGitHub(
    'ghp_YourTokenHere',
    'yourusername',
    'bellezza-store'
);

// 4. عرض السجل
const history = await getBackupHistory(
    'ghp_YourTokenHere',
    'yourusername',
    'bellezza-store'
);

// 5. استعادة نسخة قديمة
const oldData = await restoreBackup(
    'ghp_YourTokenHere',
    'yourusername',
    'bellezza-store',
    'abc1234' // commit SHA
);
*/

// ============================================
// الجزء 7: متغيرات البيئة (Environment Variables)
// ============================================

/*
لا تضع Token مباشرة في الكود!
بدلاً من ذلك، استخدم:

1. LocalStorage (آمن نسبياً للتطبيقات الشخصية):
   localStorage.setItem('githubToken', token);

2. Session Storage:
   sessionStorage.setItem('githubToken', token);

3. طلبها من المستخدم:
   const token = prompt('أدخل GitHub Token');

4. متغيرات البيئة (.env):
   VITE_GITHUB_TOKEN=ghp_xxx
*/

// ============================================
// الجزء 8: أفضل الممارسات
// ============================================

/*
✅ تجنب التالي:
- ❌ لا تضع Token في الكود مباشرة
- ❌ لا تغير الملفات اليدوية على GitHub والمتجر معاً
- ❌ لا تنسَ النسخ الاحتياطية الدورية

✅ افعل التالي:
- ✅ احفظ البيانات تلقائياً كل 30 دقيقة
- ✅ احذر من رسائل الخطأ وسجلها
- ✅ استخدم try/catch للعمليات الحساسة
- ✅ اختبر قبل النشر
*/

// ============================================
// الجزء 9: استكشاف الأخطاء الشائعة
// ============================================

/*
❌ خطأ: 401 Unauthorized
✅ الحل: تحقق من صحة الـ Token

❌ خطأ: 404 Not Found
✅ الحل: تحقق من اسم المستودع والمسار

❌ خطأ: 403 Forbidden
✅ الحل: قد تحتاج إلى صلاحيات أكثر

❌ خطأ: 422 Validation Failed
✅ الحل: تحقق من صحة محتوى البيانات JSON

❌ بطء في التحميل
✅ الحل: استخدم Promise.all() لطلبات متعددة
*/

// ============================================
// الجزء 10: أتمتة النسخ الاحتياطية
// ============================================

/**
 * دالة لأتمتة النسخ الاحتياطية
 */
function setupAutoBackup(interval = 30 * 60 * 1000) { // 30 دقيقة
    setInterval(async () => {
        if (AppState.githubToken) {
            await saveDataToGitHub(
                AppState.githubToken,
                'yourusername',
                'bellezza-store',
                {
                    products: AppState.products,
                    orders: AppState.orders,
                    customers: AppState.customers
                }
            );
            console.log('✅ تم حفظ النسخة الاحتياطية التلقائية');
        }
    }, interval);
}

// تشغيل الحفظ التلقائي
// setupAutoBackup();

// ============================================
// الجزء 11: إحصائيات المستودع
// ============================================

async function getRepositoryStats(token, username, repo) {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${username}/${repo}`,
            {
                headers: {
                    'Authorization': `token ${token}`
                }
            }
        );

        if (response.ok) {
            const data = await response.json();
            const stats = {
                name: data.name,
                stars: data.stargazers_count,
                forks: data.forks_count,
                watchers: data.watchers_count,
                issues: data.open_issues_count,
                size: (data.size / 1024).toFixed(2) + ' MB',
                updated: data.updated_at,
                language: data.language || 'HTML/CSS/JS'
            };
            return stats;
        }
    } catch (error) {
        console.error('❌ خطأ في تحميل الإحصائيات:', error);
        return null;
    }
}

// ============================================
// نصيحة ذهبية
// ============================================

/*
💡 للحصول على أفضل النتائج:
1. احفظ البيانات بانتظام على GitHub
2. احتفظ بـ 5-10 نسخ قديمة
3. اختبر الاستعادة مرة واحدة شهرياً
4. وثق أي تغييرات مهمة في الـ commit messages
5. شارك المستودع مع فريقك إن أمكن

مع هذا النظام، لن تفقد بياناتك أبداً! 🛡️
*/

// ============================================
// شكراً لاستخدام Bellezza!
// ============================================

console.log(`
╔════════════════════════════════════════════╗
║  🛍️  Bellezza - E-Commerce Platform       ║
║  GitHub Integration Module                 ║
║  Made with ❤️  for Arabic entrepreneurs    ║
╚════════════════════════════════════════════╝
`);