// Yönetici görünümü bileşeni - Şikayetleri görüntüleme ve yönetme
import React, { useState, useEffect } from 'react';
import './AdminView.css';
import axios from 'axios';

function AdminView() {
  // Şikayet listesi ve filtreleme
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Personel atama ve durum güncelleme formu
  const [actionForm, setActionForm] = useState({
    status: '',
    assignedTo: '',
    note: ''
  });

  // Sayfa yüklendiğinde tüm şikayetleri getir
  useEffect(() => {
    fetchComplaints();
    // Her 5 saniyede bir şikayetleri yenile (gerçek zamanlı güncelleme için)
    const interval = setInterval(fetchComplaints, 5000);
    return () => clearInterval(interval);
  }, []);

  // Tüm şikayetleri API'den çek
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/complaints');
      setComplaints(response.data);
    } catch (error) {
      console.error('Şikayetler yüklenirken hata:', error);
      alert('Şikayetler yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Şikayet detayını aç/kapat
  const toggleComplaintDetail = (complaint) => {
    if (selectedComplaint?.id === complaint.id) {
      setSelectedComplaint(null);
      setActionForm({ status: '', assignedTo: '', note: '' });
    } else {
      setSelectedComplaint(complaint);
      setActionForm({
        status: complaint.status,
        assignedTo: complaint.assignedTo || '',
        note: ''
      });
    }
  };

  // Şikayet durumunu güncelle ve personele ata
  const handleUpdateComplaint = async () => {
    if (!selectedComplaint) return;

    try {
      setLoading(true);
      await axios.put(`/api/complaints/${selectedComplaint.id}`, {
        status: actionForm.status || selectedComplaint.status,
        assignedTo: actionForm.assignedTo || null,
        note: actionForm.note || null
      });
      
      // Şikayetleri yenile
      await fetchComplaints();
      
      // Formu temizle ve detayı kapat
      setActionForm({ status: '', assignedTo: '', note: '' });
      setSelectedComplaint(null);
      
      alert('Şikayet başarıyla güncellendi!');
    } catch (error) {
      console.error('Şikayet güncellenirken hata:', error);
      alert('Şikayet güncellenirken bir hata oluştu');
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

  // Filtrelenmiş şikayetleri getir
  const filteredComplaints = filterStatus === 'all' 
    ? complaints 
    : complaints.filter(c => c.status === filterStatus);

  // İstatistikler
  const stats = {
    total: complaints.length,
    beklemede: complaints.filter(c => c.status === 'beklemede').length,
    personele_atandi: complaints.filter(c => c.status === 'personele_atandi').length,
    cozuluyor: complaints.filter(c => c.status === 'cozuluyor').length,
    cozuldu: complaints.filter(c => c.status === 'cozuldu').length
  };

  return (
    <div className="admin-view">
      {/* İstatistik kartları */}
      <div className="stats-section">
        <div className="stat-card">
          <h3>Toplam Şikayet</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        <div className="stat-card beklemede">
          <h3>Beklemede</h3>
          <p className="stat-number">{stats.beklemede}</p>
        </div>
        <div className="stat-card personele_atandi">
          <h3>Personele Atandı</h3>
          <p className="stat-number">{stats.personele_atandi}</p>
        </div>
        <div className="stat-card cozuluyor">
          <h3>Çözülüyor</h3>
          <p className="stat-number">{stats.cozuluyor}</p>
        </div>
        <div className="stat-card cozuldu">
          <h3>Çözüldü</h3>
          <p className="stat-number">{stats.cozuldu}</p>
        </div>
      </div>

      {/* Filtre butonları */}
      <div className="filter-section">
        <h3>Filtrele:</h3>
        <div className="filter-buttons">
          <button 
            className={filterStatus === 'all' ? 'active' : ''}
            onClick={() => setFilterStatus('all')}
          >
            Tümü
          </button>
          <button 
            className={filterStatus === 'beklemede' ? 'active' : ''}
            onClick={() => setFilterStatus('beklemede')}
          >
            Beklemede ({stats.beklemede})
          </button>
          <button 
            className={filterStatus === 'personele_atandi' ? 'active' : ''}
            onClick={() => setFilterStatus('personele_atandi')}
          >
            Personele Atandı ({stats.personele_atandi})
          </button>
          <button 
            className={filterStatus === 'cozuluyor' ? 'active' : ''}
            onClick={() => setFilterStatus('cozuluyor')}
          >
            Çözülüyor ({stats.cozuluyor})
          </button>
          <button 
            className={filterStatus === 'cozuldu' ? 'active' : ''}
            onClick={() => setFilterStatus('cozuldu')}
          >
            Çözüldü ({stats.cozuldu})
          </button>
        </div>
      </div>

      {/* Şikayet listesi */}
      <div className="complaints-section">
        <h2>Şikayetler ({filteredComplaints.length})</h2>
        
        {loading && complaints.length === 0 ? (
          <div className="loading">Yükleniyor...</div>
        ) : filteredComplaints.length === 0 ? (
          <div className="empty-state">
            <p>Bu kategoride şikayet bulunmuyor.</p>
          </div>
        ) : (
          <div className="complaints-list">
            {filteredComplaints.map(complaint => (
              <div key={complaint.id} className="complaint-card">
                <div className="complaint-header">
                  <div className="complaint-info">
                    <h3>{complaint.title}</h3>
                    <div className="complaint-meta">
                      <span>👤 {complaint.userName}</span>
                      <span>🏠 Daire: {complaint.apartmentNumber}</span>
                      <span>📅 {new Date(complaint.createdAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(complaint.status) }}
                  >
                    {getStatusText(complaint.status)}
                  </span>
                </div>
                
                <p className="complaint-description">{complaint.description}</p>
                
                {complaint.assignedTo && (
                  <div className="assigned-info">
                    <strong>Atanan Personel:</strong> {complaint.assignedTo}
                  </div>
                )}
                
                <button 
                  className="btn-detail"
                  onClick={() => toggleComplaintDetail(complaint)}
                >
                  {selectedComplaint?.id === complaint.id ? 'Detayları Gizle' : 'Detayları Gör / İşlem Yap'}
                </button>

                {/* Şikayet detay ve işlem formu */}
                {selectedComplaint?.id === complaint.id && (
                  <div className="complaint-detail">
                    <h4>Şikayet Yönetimi</h4>
                    
                    <div className="form-group">
                      <label>Durum Güncelle</label>
                      <select
                        value={actionForm.status}
                        onChange={(e) => setActionForm({ ...actionForm, status: e.target.value })}
                      >
                        <option value="beklemede">Beklemede</option>
                        <option value="personele_atandi">Personele Atandı</option>
                        <option value="cozuluyor">Çözülüyor</option>
                        <option value="cozuldu">Çözüldü</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Personele Ata</label>
                      <input
                        type="text"
                        value={actionForm.assignedTo}
                        onChange={(e) => setActionForm({ ...actionForm, assignedTo: e.target.value })}
                        placeholder="Personel adını girin (örn: Mehmet Yıldız)"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Not Ekle (Kullanıcıya gösterilecek)</label>
                      <textarea
                        value={actionForm.note}
                        onChange={(e) => setActionForm({ ...actionForm, note: e.target.value })}
                        placeholder="Şikayet durumu hakkında kullanıcıya bilgi verin..."
                        rows="3"
                      />
                    </div>
                    
                    <button 
                      className="btn-update"
                      onClick={handleUpdateComplaint}
                      disabled={loading}
                    >
                      {loading ? 'Güncelleniyor...' : 'Güncelle'}
                    </button>

                    {/* Önceki notlar */}
                    {complaint.notes && complaint.notes.length > 0 && (
                      <div className="previous-notes">
                        <h5>Önceki Notlar:</h5>
                        {complaint.notes.map((note, index) => (
                          <div key={index} className="note-item">
                            <span className="note-date">
                              {new Date(note.date).toLocaleDateString('tr-TR')} - {new Date(note.date).toLocaleTimeString('tr-TR')}
                            </span>
                            <p>{note.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminView;


