// ==================== 1. KUTUBXONALAR ====================
// CommonJS uslubida: require() bilan kutubxonalarni chaqiramiz
const express = require("express"); // veb-server yaratish uchun
const mongoose = require("mongoose"); // MongoDB bilan ishlash uchun
require("dotenv").config(); // .env faylidagi o'zgaruvchilarni o'qish uchun
const path = require("node:path"); // index.html faylining yo'lini topish uchun

// ==================== 2. SERVERNI SOZLASH ====================
const app = express(); // Express ilovasini yaratamiz
const PORT = 5000; // server shu portda ishlaydi

// Kelayotgan JSON body'ni o'qib, req.body ga joylashtiradi
app.use(express.json());

// ==================== 3. TODO MODELI ====================
// Schema — hujjat (document) qanday maydonlardan iborat bo'lishini aytadi
const todoSchema = new mongoose.Schema({
  title: String,
  description: String,
  isCompleted: {
    type: Boolean,
    default: false, // yuborilmasa, false bo'ladi
  },
});

// Model — bu schema asosida MongoDB kolleksiyasi bilan ishlash uchun "vosita"
const Todo = mongoose.model("Todo", todoSchema);

// ==================== YORDAMCHI FUNKSIYA ====================
// ID MongoDB formatiga o'xshashmi? Aks holda Mongoose xato beradi,
// shuning uchun noto'g'ri ID ni ham "topilmadi" deb hisoblaymiz.
function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

// ==================== FRONTEND ====================
// Brauzerda http://localhost:5000 ochilganda index.html ni ko'rsatamiz
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ==================== HEAD ====================
// HEAD faqat sarlavhalarni qaytaradi, body yubormaydi.
// MUHIM: HEAD route GET /todos dan OLDIN yozilishi kerak.
app.head("/todos", async (req, res) => {
  try {
    // Nechta todo borligini sanab, sarlavha sifatida yuboramiz
    const count = await Todo.countDocuments();
    res.set("X-Total-Count", String(count));
    res.status(200).end();
  } catch (error) {
    res.status(500).end();
  }
});

// ==================== READ (o'qish) ====================
// BARCHA todolarni olish: GET /todos
app.get("/todos", async (req, res) => {
  try {
    const todos = await Todo.find(); // kolleksiyadagi hamma hujjat
    res.status(200).json(todos); // 200 = OK
  } catch (error) {
    res.status(500).json({ message: "Server xatosi", error: error.message });
  }
});

// BITTA todoni ID orqali olish: GET /todos/:id
app.get("/todos/:id", async (req, res) => {
  try {
    // ID noto'g'ri formatda bo'lsa — 404
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    const todo = await Todo.findById(req.params.id);

    // Bunday ID bor, lekin hujjat yo'q — ham 404
    if (!todo) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    res.status(200).json(todo);
  } catch (error) {
    res.status(500).json({ message: "Server xatosi", error: error.message });
  }
});

// ==================== CREATE (yaratish) ====================
// Yangi todo yaratish: POST /todos
app.post("/todos", async (req, res) => {
  try {
    const todo = await Todo.create(req.body); // body asosida yangi hujjat
    res.status(201).json(todo); // 201 = Created
  } catch (error) {
    res.status(500).json({ message: "Server xatosi", error: error.message });
  }
});

// ==================== UPDATE (yangilash) ====================
// TO'LIQ yangilash: PUT /todos/:id
// findOneAndReplace — eski hujjatni butunlay almashtiradi.
// Yuborilmagan maydonlar o'chib ketadi (default qiymatga tushadi).
app.put("/todos/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    const { title, description, isCompleted } = req.body;

    const todo = await Todo.findOneAndReplace(
      { _id: req.params.id }, // qaysi hujjat
      {
        title,
        description,
        isCompleted: isCompleted ?? false, // berilmasa false
      },
      { new: true } // yangilangan hujjatni qaytar
    );

    if (!todo) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    res.status(200).json(todo);
  } catch (error) {
    res.status(500).json({ message: "Server xatosi", error: error.message });
  }
});

// QISMAN yangilash: PATCH /todos/:id
// findByIdAndUpdate — faqat yuborilgan maydonlarni o'zgartiradi.
app.patch("/todos/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      req.body, // faqat yuborilgan maydonlar
      { new: true }
    );

    if (!todo) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    res.status(200).json(todo);
  } catch (error) {
    res.status(500).json({ message: "Server xatosi", error: error.message });
  }
});

// ==================== DELETE (o'chirish) ====================
// Todoni o'chirish: DELETE /todos/:id
app.delete("/todos/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    const todo = await Todo.findByIdAndDelete(req.params.id);

    if (!todo) {
      return res.status(404).json({ message: "Todo topilmadi" });
    }

    res.status(200).json({ message: "Todo o'chirildi" });
  } catch (error) {
    res.status(500).json({ message: "Server xatosi", error: error.message });
  }
});

// ==================== OPTIONS ====================
// OPTIONS brauzerga/Postmanga "bu manzilda qaysi metodlar bor?" deb aytadi.
// Javob sarlavhasi: Allow: GET, POST, ...
app.options("/todos", (req, res) => {
  res.set("Allow", "GET, POST, HEAD, OPTIONS");
  res.status(204).end(); // 204 = javob, lekin body yo'q
});

app.options("/todos/:id", (req, res) => {
  res.set("Allow", "GET, PUT, PATCH, DELETE, OPTIONS");
  res.status(204).end();
});

// ==================== SERVERNI ISHGA TUSHIRISH ====================
async function startServer() {
  try {
    // Avval MongoDB ga ulanamiz (URI .env dan olinadi)
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB ga muvaffaqiyatli ulandik");

    app.listen(PORT, () => {
      console.log(`Server http://localhost:${PORT} da ishlayapti`);
    });
  } catch (error) {
    // Ulanish bo'lmasa, server ko'tarilmaydi va sabab yoziladi
    console.log("MongoDB ga ulanishda xato:", error.message);
  }
}

startServer();
