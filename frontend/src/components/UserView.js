// Kullanıcı görünümü bileşeni - Şikayet oluşturma ve takip
import React, { useState, useEffect } from 'react';
import './UserView.css';
import axios from 'axios';

function UserView({ user }) {
  // Form state'leri
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  
  // Kullanıcının şikayetleri
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sayfa yüklendiğinde şikayetleri getir
  useEffect(() => {
    fetchComplaints();
  }, []);

  // Kullanıcının şikayetlerini API'den çek
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/complaints/user/${user.id}`);
      setComplaints(response.data);
    } catch (error) {
      console.error('Şikayetler yüklenirken hata:', error);
      alert('Şikayetler yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Yeni şikayet gönderme
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description) {
      alert('Lütfen tüm alanları doldurun');
      return;
    }

    try {
      setLoading(true);
      await axios.post('/api/complaints', {
        userId: user.id,
        userName: user.name,
        apartmentNumber: user.apartmentNumber,
        title: formData.title,
        description: formData.description
      });
      
      // Formu temizle ve kapat
      setFormData({ title: '', description: '' });
      setShowForm(false);
      
      // Şikayetleri yeniden yükle
      fetchComplaints();
      
      alert('Şikayetiniz başarıyla gönderildi!');
    } catch (error) {
      console.error('Şikayet gönderilirken hata:', error);
      alert('Şikayet gönderilirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Durum renklerini belirle
  const getStatusColor = (status) => {
    switch (status) {
      case 'beklemede':
        return '#ff9800';
      case 'personele_atandi':
        return '#2196f3';
      case 'cozuluyor':
        return '#9c27b0';
      case 'cozuldu':
        return '#4caf50';
      default:
        return '#757575';
    }
  };

  // Durum metinlerini Türkçeleştir
  const getStatusText = (status) => {
    const statusMap = {
      'beklemede': 'Beklemede',
      'personele_atandi': 'Personele Atandı',
      'cozuluyor': 'Çözülüyor',
      'cozuldu': 'Çözüldü'
    };
    return statusMap[status] || status;
  };

  return (
    <div className="user-view">
      {/* Kullanıcı bilgileri */}
      <div className="user-info-card">
        <h2>Hoş geldiniz, {user.name}</h2>
        <p>Daire: {user.apartmentNumber}</p>
      </div>

      {/* Yeni şikayet butonu */}
      <div className="action-section">
        <button 
          className="btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '❌ İptal' : '➕ Yeni Şikayet Oluştur'}
        </button>
      </div>

      {/* Şikayet formu */}
      {showForm && (
        <div className="complaint-form-card">
          <h3>Yeni Şikayet</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Başlık *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Şikayet başlığını girin"
                maxLength={100}
              />
            </div>
            
            <div className="form-group">
              <label>Açıklama *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Şikayet detaylarını açıklayın"
                rows="5"
                maxLength={500}
              />
            </div>
            
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Gönderiliyor...' : 'Şikayeti Gönder'}
            </button>
          </form>
        </div>
      )}

      {/* Şikayet listesi */}
      <div className="complaints-section">
        <h2>Şikayetlerim ({complaints.length})</h2>
        
        {loading && complaints.length === 0 ? (
          <div className="loading">Yükleniyor...</div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <p>Henüz şikayetiniz bulunmuyor.</p>
            <p>Yeni bir şikayet oluşturmak için yukarıdaki butonu kullanın.</p>
          </div>
        ) : (
          <div className="complaints-list">
            {complaints.map(complaint => (
              <div key={complaint.id} className="complaint-card">
                <div className="complaint-header">
                  <h3>{complaint.title}</h3>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(complaint.status) }}
                  >
                    {getStatusText(complaint.status)}
                  </span>
                </div>
                
                <p className="complaint-description">{complaint.description}</p>
                
                <div className="complaint-footer">
                  <div className="complaint-meta">
                    <span>📅 {new Date(complaint.createdAt).toLocaleDateString('tr-TR')}</span>
                    {complaint.assignedTo && (
                      <span>👤 Personel: {complaint.assignedTo}</span>
                    )}
                  </div>
                  
                  {/* Yönetici notları */}
                  {complaint.notes && complaint.notes.length > 0 && (
                    <div className="complaint-notes">
                      <strong>Yönetici Notları:</strong>
                      {complaint.notes.map((note, index) => (
                        <div key={index} className="note-item">
                          <span className="note-date">
                            {new Date(note.date).toLocaleDateString('tr-TR')}
                          </span>
                          <p>{note.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserView;


