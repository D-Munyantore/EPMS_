import axios from 'axios';

axios.defaults.baseURL =
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'http://localhost:5000' : '');
axios.defaults.timeout = 10000;

export default axios;
