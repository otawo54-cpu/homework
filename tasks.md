# Uyga vazifa

1. Dars videosini ko'rish.
2. Darsda yozilgan kodlarni yozish.
3. O'tilgan mavzu bo'yicha tokenlar bilan mashq qilish.

## JWT bilan mashq

1. `npm ci` buyrug'ini bajaring.
2. `.env.example` faylini `.env` ga nusxalang. MongoDB manzilini, tasodifiy `JWT_SECRET` va sinov parolini sozlang.
3. `npm run dev` bilan serverni ishga tushiring.
4. `POST http://localhost:7777/login` manziliga `Content-Type: application/json` sarlavhasi bilan `{"username":"student","password":"siz-sozlagan-parol"}` yuboring.
5. Javobdagi tokenni `Authorization: Bearer <token>` sarlavhasiga qo'yib, `GET http://localhost:7777/profile` ga so'rov yuboring.
6. Tokenni olib tashlang yoki o'zgartiring va server `401` qaytarishini tekshiring. Token 15 daqiqadan keyin eskiradi.
