# المصنع الإبداعي: النشر والاستلام

مستودعان على GitHub. هذا المستودع عام، ومستودع التسليمات **لازم يكون خاصاً**:

| المستودع | فيه |
|---|---|
| `creative-factory` | هذا المجلد (الموقع والخادم) |
| `factory-submissions` | فارغ إلا من README، وإليه تصل التسليمات |

## 1. المستودعان
مستودع الموقع جاهز. أنشئي `factory-submissions` من نوع **Private** وفعّلي "Add a README".

## 2. مفتاح GitHub
Settings ← Developer settings ← Fine-grained tokens ← Generate new token
- Repository access: **Only select repositories** ← `factory-submissions` فقط
- Permissions: **Issues: Read and write** و **Contents: Read and write**

لا تكتبي المفتاح في أي ملف.

## 3. Cloudflare (مجاني)
Workers & Pages ← Create ← Import a repository ← `creative-factory` ← Deploy.
ثم Settings ← Variables and Secrets، وأضيفي كلها من نوع **Secret**:

| الاسم | القيمة |
|---|---|
| `GITHUB_TOKEN` | المفتاح من الخطوة 2 |
| `SUBMISSIONS_REPO` | `اسمك/factory-submissions` |
| `ADMIN_KEY` | رمزك أنتِ لعرض الاستلامات (طويل وغير متوقع) |
| `CLASS_CODE` | رمز الورشة الذي تعطينه للطالبات |

## 4. الاستخدام
- شاركي رابط Cloudflare (`https://creative-factory.<حسابك>.workers.dev`) مع الطالبات.
- التسليمات تظهر في **دفتري ← للمقدّمة** برمزك، وكذلك في Issues داخل `factory-submissions`.
- جرّبي تسليماً بنفسك قبل الورشة.

## تنبيهات
- الدفتر محفوظ في متصفح الطالبة على جهازها فقط حتى تسلّم أو تنزّله.
- عند تسليم عدد كبير في اللحظة نفسها قد يتأخر GitHub، فيعيد الموقع المحاولة تلقائياً.
- تجمعين أسماء طالبات: أبقي المستودع خاصاً واحذفي التسليمات بعد انتهاء الحاجة.

## التسليم يشمل
- رابط Canva أو ملف PDF (حتى 2 ميجا): يُحفظ في `submissions/<رقم>/design.pdf`.
- رأي الطالبة واقتراحاتها للدورات القادمة، داخل نفس الـIssue.
- دفتر الورشة: `public/idea-to-post-workbook.pdf`.

## تعديل الموقع
المصدر في `site/`. بعد التعديل: `cd site && npm install && npm run build` ثم انسخي `dist/index.html` إلى `public/`.
