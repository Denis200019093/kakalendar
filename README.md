# 💩 Какалендар

Міні-трекер походів у туалет у стилі Flo. Next.js 16 + Supabase + Vercel. Безкоштовно.

## 1. Supabase

1. https://supabase.com → New project (Free).
2. **SQL Editor** → встав вміст `supabase/schema.sql` → Run. (Якщо база вже була створена раніше — виконай ще `supabase/migration_002_symptoms.sql`.)
3. **Project Settings → API**: скопіюй `Project URL` і `anon`/`publishable` key.

## 2. Google OAuth

1. https://console.cloud.google.com → створи проєкт.
2. **APIs & Services → OAuth consent screen** → External, заповни назву і свій email. В *Test users* додай свій Gmail (або натисни Publish).
3. **Credentials → Create credentials → OAuth client ID** → тип *Web application*.
   - Authorized redirect URI: `https://<твій-проєкт>.supabase.co/auth/v1/callback`
4. Скопіюй Client ID і Client Secret.
5. Supabase → **Authentication → Sign In / Providers → Google** → Enable, встав ID і Secret → Save.
6. Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://<твій-додаток>.vercel.app`
   - Redirect URLs: `http://localhost:3000/**` і `https://<твій-додаток>.vercel.app/**`

## 3. Локально

```bash
cp .env.local.example .env.local   # встав URL і ключ
npm install
npm run dev
```

Відкрий http://localhost:3000.

## 4. Vercel

1. Залий проєкт на GitHub.
2. https://vercel.com → Add New Project → імпортуй репо.
3. Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy. Додай отриманий домен у Supabase URL Configuration (крок 2.6).

## На телефоні

Відкрий сайт у Safari/Chrome → «Поділитися» → «На екран Додому». Запускається як окремий додаток, без адресного рядка.

## Що вміє

- Вхід через Google.
- Календар місяця (Пн–Нд), свайп вліво/вправо — зміна місяця.
- Під днем 💩, якщо відмітка є; якщо кілька — бейдж з кількістю.
- Кнопка «Відмітити» — скільки завгодно разів на день, можна і за минулі дні.
- Тап по дню → список відміток, редагування часу, видалення (подвійний тап по ✕).
- Статистика місяця: кількість, днів з відміткою, середнє на день.

> Supabase Free ставить проєкт на паузу після ~7 днів без запитів. Якщо користуєшся щодня — не проблема; інакше просто натисни Restore в дашборді.
