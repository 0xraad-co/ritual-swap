# Ritual Swap

سایت سواپ ساده بین USDT و USDC روی Ritual Chain Testnet.

## آدرس قراردادها
- RitualUSDC: `0x7AeA0d0538b2a148eCfc6007C853508C4F26183A`
- RitualUSDT: `0xa5E15C9937B45E857854f86Cb7128696BFe332aC`
- SimpleSwap: `0xccE0c6EcAc1acD2f3F2ADEF9a0a02d981B24fAf8`

## آپلود روی گیت‌هاب
۱. برو به github.com → دکمه سبز **New** بزن → یه ریپازیتوری بساز (مثلاً اسمش `ritual-swap`) → **Public** بگذار و Create کن.
۲. توی همون صفحه گیت‌هاب، روی **uploading an existing file** کلیک کن.
۳. تمام فایل‌ها و پوشه‌های این پروژه (به جز پوشه `node_modules` که اصلاً وجود ندارد) رو بکش و بریز توی همون صفحه آپلود.
۴. پایین صفحه دکمه **Commit changes** رو بزن.

## آپلود روی Vercel (رایگان)
۱. برو به vercel.com → با همون اکانت گیت‌هابت Sign up/Login کن.
۲. دکمه **Add New... → Project** رو بزن.
۳. ریپازیتوری `ritual-swap` رو از لیست انتخاب کن و **Import** بزن.
۴. تنظیمات رو دست نزن (خودش Next.js رو تشخیص می‌ده)، دکمه **Deploy** رو بزن.
۵. بعد از چند ثانیه یه لینک مثل `ritual-swap.vercel.app` بهت می‌ده — همین آدرس سایت نهاییته که هرکسی می‌تونه بازش کنه.

## نکته مهم
کسی که از سایت استفاده می‌کنه باید:
- MetaMask نصب داشته باشه
- شبکه Ritual Chain Testnet رو اضافه کرده باشه (سایت خودش پیشنهاد می‌ده که اضافه‌اش کنه)
- مقداری توکن RITUAL برای گس از فاست (`faucet.ritualfoundation.org`) گرفته باشه
- مقداری از توکن‌های USDT/USDC تستی رو از خودت یا از یه فاست داشته باشه (چون این توکن‌ها رو فقط تو می‌توانی mint کنی)
