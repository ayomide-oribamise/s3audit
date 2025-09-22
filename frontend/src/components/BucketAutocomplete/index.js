import React, { useState, useEffect, useCallback } from 'react';
import { AutoComplete, Button } from 'rsuite';
import { Search, Reload } from '@rsuite/icons';
import { debounce } from 'utils/debounce';
import { api } from 'services/api';
import LoadingSkeleton from 'components/LoadingSkeleton';

const BucketAutocomplete = ({ 
  value, 
  onChange, 
  onSelect, 
  placeholder = "Search buckets...",
  className = "",
  disabled = false 
}) => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query) => {
      if (!query || query.length < 2) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Search for buckets that match the query
        const searchParams = {
          q: query,
          t: 'search', // Search type
          pp: 20 // Limit results
        };
        
        const data = await api.search(searchParams);
        
        // Extract unique bucket names from search results
        const buckets = new Set();
        if (data.hits && data.hits.hits) {
          data.hits.hits.forEach(hit => {
            if (hit._source && hit._source.bucket) {
              buckets.add(hit._source.bucket);
            }
          });
        }
        
        // Also check aggregations for bucket names
        if (data.aggregations && data.aggregations.by_bucket) {
          data.aggregations.by_bucket.buckets.forEach(bucket => {
            buckets.add(bucket.key);
          });
        }
        
        setSuggestions(Array.from(buckets).slice(0, 10));
      } catch (err) {
        console.error('Bucket search error:', err);
        setError('Failed to search buckets');
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  // Handle input change
  const handleChange = useCallback((value) => {
    onChange(value);
    debouncedSearch(value);
  }, [onChange, debouncedSearch]);

  // Handle selection
  const handleSelect = useCallback((value) => {
    onChange(value);
    if (onSelect) {
      onSelect(value);
    }
  }, [onChange, onSelect]);

  // Clear suggestions when value is cleared
  useEffect(() => {
    if (!value) {
      setSuggestions([]);
    }
  }, [value]);

  return (
    <div className={`bucket-autocomplete ${className}`}>
      <AutoComplete
        value={value}
        onChange={handleChange}
        onSelect={handleSelect}
        data={suggestions}
        placeholder={placeholder}
        disabled={disabled}
        style={{
          width: "100%",
          paddingLeft: "2.5rem",
          paddingRight: "1rem",
          paddingTop: "0.75rem",
          paddingBottom: "0.75rem",
          fontSize: "1rem",
          border: "1px solid #d1d5db",
          borderRadius: "0.5rem",
          backgroundColor: "#ffffff"
        }}
        onKeyUp={(e) => {
          if (e.key === 'Enter') {
            handleSelect(value);
          }
        }}
        renderItem={(item) => (
          <div className="flex items-center justify-between p-2 hover:bg-gray-50">
            <span className="text-sm font-medium text-gray-900">{item}</span>
            <span className="text-xs text-gray-500">bucket</span>
          </div>
        )}
        renderMenu={(menu) => {
          if (loading) {
            return (
              <div className="p-4">
                <LoadingSkeleton type="tree" rows={3} />
              </div>
            );
          }
          
          if (error) {
            return (
              <div className="p-4 text-center">
                <div className="text-sm text-red-600 mb-2">{error}</div>
                <Button 
                  size="sm" 
                  appearance="subtle" 
                  startIcon={<Reload />}
                  onClick={() => debouncedSearch(value)}
                >
                  Retry
                </Button>
              </div>
            );
          }
          
          if (suggestions.length === 0 && value && value.length >= 2) {
            return (
              <div className="p-4 text-center text-sm text-gray-500">
                No buckets found matching "{value}"
              </div>
            );
          }
          
          return menu;
        }}
      />
      
      {/* Search icon */}
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-gray-400" />
      </div>
    </div>
  );
};

export default BucketAutocomplete;
