import { 
  buildSearchUrl, 
  buildObjectUrl, 
  buildAutocompleteUrl, 
  buildTreeUrl, 
  buildExportUrl, 
  buildBucketsUrl 
} from 'utils/urlBuilder';

// Generic API call function with CORS headers
const apiCall = async (url, options = {}) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
      error.status = response.status;
      error.statusText = response.statusText;
      throw error;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    // Enhance error with more context
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      const networkError = new Error('Network error: Unable to connect to the server');
      networkError.type = 'NETWORK_ERROR';
      throw networkError;
    }
    
    if (error.status === 403) {
      const permissionError = new Error('Access denied: You do not have permission to access this resource');
      permissionError.type = 'PERMISSION_ERROR';
      throw permissionError;
    }
    
    if (error.status >= 500) {
      const serverError = new Error('Server error: Please try again later');
      serverError.type = 'SERVER_ERROR';
      throw serverError;
    }
    
    throw error;
  }
};

// API service functions
export const api = {
  // Search endpoints
  search: (params) => {
    const url = buildSearchUrl(params);
    return apiCall(url);
  },

  autocomplete: (query) => {
    const url = buildAutocompleteUrl(query);
    return apiCall(url);
  },

  // Bucket endpoints
  getBuckets: () => {
    const url = buildBucketsUrl();
    return apiCall(url);
  },

  getTree: (bucket = '', prefix = '') => {
    const url = buildTreeUrl(bucket, prefix);
    return apiCall(url);
  },

  // Object endpoints
  getObject: (bucket, key) => {
    const url = buildObjectUrl(bucket, key);
    return apiCall(url);
  },

  // Export endpoints
  export: (searchState) => {
    const url = buildExportUrl();
    return apiCall(url, {
      method: 'POST',
      body: JSON.stringify(searchState)
    });
  }
};

// Utility functions
export const buildSearchParams = (searchState) => {
  const { query } = searchState;
  const params = {};
  
  // Core search parameters
  if (query.q) params.q = query.q;
  if (query.bucket) params.bucket = query.bucket;
  if (query.path) params.prefix = query.path;
  
  // Pagination parameters
  if (query.page) params.p = query.page;
  if (query.per_page) params.pp = query.per_page;
  
  // Sorting parameters (Lambda expects sort_col and sort_dir)
  if (query.sort) params.sort_col = query.sort;
  if (query.sort_dir) params.sort_dir = query.sort_dir;
  
  // Search type parameter
  if (query.t) params.t = query.t;
  
  // Add filters
  Object.entries(query.filters || {}).forEach(([key, value]) => {
    if (value) {
      params[`f_${key}`] = value;
    }
  });
  
  return params;
};

export default api;
