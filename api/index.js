// Vercel serverless function - Backend API endpoint'leri
// Bu dosya Vercel'de /api/* route'larını handle eder
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware'ler - CORS ve JSON parse için
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Şikayet verilerini tutmak için basit bir array (gerçek uygulamada veritabanı kullanılmalı)
// Not: Vercel serverless functions'da bu veriler her istekte sıfırlanır
// Production için veritabanı (MongoDB, PostgreSQL, vb.) kullanılmalı
// Şimdilik global değişken olarak tutuyoruz (gerçek uygulamada veritabanı gerekli)
let complaints = [];
let complaintIdCounter = 1;

// Tüm şikayetleri getir (Yönetici için)
app.get('/complaints', (req, res) => {
  res.json(complaints);
});

// Kullanıcının şikayetlerini getir (kullanıcı ID'sine göre)
app.get('/complaints/user/:userId', (req, res) => {
  const userId = req.params.userId;
  const userComplaints = complaints.filter(c => c.userId === userId);
  res.json(userComplaints);
});

// Yeni şikayet oluştur
app.post('/complaints', (req, res) => {
  const { userId, userName, title, description, apartmentNumber } = req.body;
  
  // Yeni şikayet objesi oluştur
  const newComplaint = {
    id: complaintIdCounter++,
    userId,
    userName,
    title,
    description,
    apartmentNumber,
    status: 'beklemede', // Durumlar: beklemede, personele_atandi, cozuluyor, cozuldu
    assignedTo: null, // Personel adı
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: [] // Yönetici notları
  };
  
  complaints.push(newComplaint);
  res.status(201).json(newComplaint);
});

// Şikayet durumunu güncelle (Yönetici işlemi)
app.put('/complaints/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { status, assignedTo, note } = req.body;
  
  const complaint = complaints.find(c => c.id === id);
  if (!complaint) {
    return res.status(404).json({ error: 'Şikayet bulunamadı' });
  }
  
  // Durum güncelleme
  if (status) {
    complaint.status = status;
  }
  
  // Personel atama
  if (assignedTo) {
    complaint.assignedTo = assignedTo;
  }
  
  // Not ekleme
  if (note) {
    complaint.notes.push({
      text: note,
      date: new Date().toISOString()
    });
  }
  
  complaint.updatedAt = new Date().toISOString();
  res.json(complaint);
});

// Şikayet detayını getir
app.get('/complaints/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const complaint = complaints.find(c => c.id === id);
  
  if (!complaint) {
    return res.status(404).json({ error: 'Şikayet bulunamadı' });
  }
  
  res.json(complaint);
});

// Vercel serverless function export
// Vercel otomatik olarak /api/* route'larını bu dosyaya yönlendirir
module.exports = app;
