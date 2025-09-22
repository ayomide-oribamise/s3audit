/**
 * URL Builder utility for API calls
 * Ensures correct parameter mapping to Lambda functions
 */

const API_BASE_URL = process.env.REACT_APP_API_GATEWAY_URL;

/**
 * Build search URL with correct parameters
 * @param {Object} params - Search parameters
 * @returns {string} Complete search URL
 */
export const buildSearchUrl = (params) => {
  const searchParams = new URLSearchParams();
  
  // Core search parameters
  if (params.q) searchParams.append('q', params.q);
  if (params.bucket) searchParams.append('bucket', params.bucket);
  if (params.prefix) searchParams.append('prefix', params.prefix);
  
  // Pagination parameters
  if (params.p) searchParams.append('p', params.p);
  if (params.pp) searchParams.append('pp', params.pp);
  
  // Sorting parameters (Lambda expects sort_col and sort_dir)
  if (params.sort_col) searchParams.append('sort_col', params.sort_col);
  if (params.sort_dir) searchParams.append('sort_dir', params.sort_dir);
  
  // Search type parameter
  if (params.t) searchParams.append('t', params.t);
  
  // Add filters
  Object.entries(params).forEach(([key, value]) => {
    if (key.startsWith('f_') && value) {
      searchParams.append(key, value);
    }
  });
  
  return `${API_BASE_URL}/search?${searchParams.toString()}`;
};

/**
 * Build object URL with correct parameters
 * @param {string} bucket - S3 bucket name
 * @param {string} key - S3 object key
 * @returns {string} Complete object URL
 */
export const buildObjectUrl = (bucket, key) => {
  const params = new URLSearchParams();
  params.append('b', bucket);
  params.append('p', key);
  return `${API_BASE_URL}/object?${params.toString()}`;
};

/**
 * Build autocomplete URL
 * @param {string} query - Search query
 * @returns {string} Complete autocomplete URL
 */
export const buildAutocompleteUrl = (query) => {
  const params = new URLSearchParams();
  params.append('q', query);
  return `${API_BASE_URL}/autocomplete?${params.toString()}`;
};

/**
 * Build tree URL with optional parameters
 * @param {string} bucket - Optional bucket filter
 * @param {string} prefix - Optional prefix filter
 * @returns {string} Complete tree URL
 */
export const buildTreeUrl = (bucket = '', prefix = '') => {
  const params = new URLSearchParams();
  if (bucket) params.append('bucket', bucket);
  if (prefix) params.append('prefix', prefix);
  const queryString = params.toString();
  return `${API_BASE_URL}/gettree${queryString ? '?' + queryString : ''}`;
};

/**
 * Build export URL
 * @returns {string} Complete export URL
 */
export const buildExportUrl = () => {
  return `${API_BASE_URL}/export`;
};

/**
 * Build buckets URL
 * @returns {string} Complete buckets URL
 */
export const buildBucketsUrl = () => {
  return `${API_BASE_URL}/buckets`;
};

export default {
  buildSearchUrl,
  buildObjectUrl,
  buildAutocompleteUrl,
  buildTreeUrl,
  buildExportUrl,
  buildBucketsUrl
};
