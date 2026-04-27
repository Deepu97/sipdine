import axios from 'axios';
import { CongoDBAxios } from '../lib/CongoDBAxios.js';
import db from '../db/congoDb.js';


const API_BASE_URL = 'http://localhost:3001/api';

const baseAxios = axios.create({
    baseURL: API_BASE_URL,
    timeout: 1000,
});

const congoAxios = new CongoDBAxios({
    db: db,
    axios: baseAxios,
    autoSync: true,
});

const apiClient = {

    get: (url: String, options?: any) => congoAxios.get(url, options),
    request: (config: any) => congoAxios.request(config),
    sync: (handlersProvider?: any) => congoAxios.sync(handlersProvider),
};

export default apiClient;
