// API base URL konfigürasyonu
// Production'da Vercel otomatik olarak /api/ route'unu kullanır
// Development'ta proxy kullanılır (package.json'da tanımlı)
const API_BASE_URL = process.env.REACT_APP_API_URL || '';

export default API_BASE_URL;


