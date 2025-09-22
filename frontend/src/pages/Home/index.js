import React, { useCallback, useMemo } from "react";
import { AutoComplete, Button, Message } from 'rsuite';
import { Search, Gear, Reload } from '@rsuite/icons';
import { useApp } from 'context/AppContext';
import { api, buildSearchParams } from 'services/api';
import useApiCall from 'hooks/useApiCall';
import { debounce } from 'utils/debounce';
import Results from "components/Results"
import LoadingSkeleton from "components/LoadingSkeleton"
import EmptyState from "components/EmptyState"
import BucketAutocomplete from "components/BucketAutocomplete"

const Home = () => {
    const { searchState, searchResults, actions } = useApp();
    const [searchTerm, setSearchTerm] = React.useState('')
    const [searchTerms, setSearchTerms] = React.useState([])

    // API calls with error handling
    const { 
        data: buckets, 
        loading: bucketsLoading, 
        error: bucketsError,
        execute: fetchBuckets 
    } = useApiCall(api.getBuckets);

    const { 
        data: autocompleteData, 
        loading: autocompleteLoading,
        execute: fetchAutocomplete 
    } = useApiCall(api.autocomplete, { debounceMs: 300 });

    const { 
        data: searchData, 
        loading: searchLoading, 
        error: searchError,
        execute: performSearch 
    } = useApiCall(api.search);

    // Fetch buckets on mount
    React.useEffect(() => {
        fetchBuckets();
    }, [fetchBuckets]);

    // Debounced autocomplete function
    const debouncedAutocomplete = useCallback(
        debounce(async (query) => {
            if (query.length < 2) {
                setSearchTerms([]);
                return;
            }

            try {
                const data = await fetchAutocomplete(query);
                const suggestions = data.map(item => item.search_field?.toLowerCase() || '').filter(Boolean);
                setSearchTerms(suggestions);
            } catch (error) {
                console.error('Autocomplete error:', error);
                setSearchTerms([]);
            }
        }, 300),
        [fetchAutocomplete]
    );

    // Handle autocomplete
    React.useEffect(() => {
        debouncedAutocomplete(searchTerm);
    }, [searchTerm, debouncedAutocomplete]);

    // Update search results when search data changes
    React.useEffect(() => {
        if (searchData) {
            actions.setSearchResults(searchData);
        }
    }, [searchData, actions]);

    // function autocompleteMatch(input) {
    //     if (input == '') {
    //         return [];
    //         //setSearchTerms('')
    //     }

    //     const reg = new RegExp(input)
    //     return search_terms.filter(function(term) {
    //         if (term.match(reg)) {
    //             return term;
    //         }
    //     }); 
    // }

    // function showResults(val) {
    //     let res = document.getElementById("result");
    //     res.innerHTML = '';
    //     let list = '';
    //     let terms = autocompleteMatch(searchTerm);
    //     for (let i=0; i<terms.length; i++) {
    //         list += '<li>' + terms[i] + '</li>';
    //     }
    //     res.innerHTML = '<ul>' + list + '</ul>';
    //     res.style.display = "block"
    // }
    
    const handleChange = useCallback((value) => {
        setSearchTerm(value);
        actions.clearError();
        
        // Trigger debounced search for live search
        if (value && value.trim()) {
            debouncedSearch(value);
        }
    }, [actions, debouncedSearch]);

    // Debounced search function
    const debouncedSearch = useCallback(
        debounce(async (searchValue) => {
            if (!searchValue || !searchValue.trim()) return;

            const newSearchState = {
                query: {
                    ...searchState.query,
                    t: 'search',
                    q: searchValue,
                    page: 1
                }
            };

            actions.setSearchState(newSearchState);
            setSearchTerms([]);

            try {
                const params = buildSearchParams(newSearchState);
                await performSearch(params);
            } catch (error) {
                console.error('Search error:', error);
            }
        }, 500),
        [searchState, actions, performSearch]
    );

    const handleSubmit = useCallback(async (searchValue) => {
        const search_string = searchValue || searchTerm;
        if (!search_string.trim()) return;

        // Immediate search on submit
        const newSearchState = {
            query: {
                ...searchState.query,
                t: 'search',
                q: search_string,
                page: 1
            }
        };

        actions.setSearchState(newSearchState);
        setSearchTerms([]);

        try {
            const params = buildSearchParams(newSearchState);
            await performSearch(params);
        } catch (error) {
            console.error('Search error:', error);
        }
    }, [searchTerm, searchState, actions, performSearch]);

    const handleBucketSelect = useCallback((bucket) => {
        const newSearchState = {
            query: {
                ...searchState.query,
                t: 'path',
                q: '',
                bucket: bucket,
                page: 1
            }
        };

        actions.setSearchState(newSearchState);
        actions.setSelectedBucket(bucket);

        try {
            const params = buildSearchParams(newSearchState);
            performSearch(params);
        } catch (error) {
            console.error('Bucket search error:', error);
        }
    }, [searchState, actions, performSearch]);

    const handleClearSearch = useCallback(() => {
        setSearchTerm('');
        actions.setSearchState({
            query: {
                sort: 'object_name',
                sort_dir: 'asc',
                t: '',
                q: '',
                bucket: '',
                path: '',
                per_page: 50,
                page: 1,
                filters: {}
            }
        });
        actions.setSelectedBucket('');
        actions.clearError();
    }, [actions]);

    const handleRetry = useCallback(() => {
        if (searchState.query.q || searchState.query.bucket) {
            const params = buildSearchParams(searchState);
            performSearch(params);
        }
    }, [searchState, performSearch]);

    const hasResults = searchResults && ('items' in searchResults || 'hits' in searchResults);
    const hasActiveSearch = searchState.query.q || searchState.query.bucket;

    return (
        <div className="flex flex-col h-full">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">S3 Search & Audit</h1>
                    <p className="text-gray-600">Search and explore your S3 buckets and objects</p>
                </div>
            </div>

            {/* Search Section */}
            <div className="bg-gray-50 px-6 py-6">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        {/* Error Display */}
                        {(searchError || bucketsError) && (
                            <Message 
                                type="error" 
                                showIcon 
                                className="mb-4"
                                action={
                                    <Button size="sm" onClick={handleRetry} startIcon={<Reload />}>
                                        Retry
                                    </Button>
                                }
                            >
                                {searchError?.message || bucketsError?.message || 'An error occurred'}
                            </Message>
                        )}

                        {/* Bucket Selection */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bucket Filter (Optional)
                            </label>
                            <div className="flex gap-2">
                                <div className="flex-1 relative">
                                    <BucketAutocomplete
                                        value={searchState.query.bucket}
                                        onChange={(value) => {
                                            const newSearchState = {
                                                query: {
                                                    ...searchState.query,
                                                    bucket: value,
                                                    page: 1
                                                }
                                            };
                                            actions.setSearchState(newSearchState);
                                        }}
                                        onSelect={(value) => {
                                            handleBucketSelect(value);
                                        }}
                                        placeholder="Search or select a bucket..."
                                        disabled={searchLoading}
                                    />
                                </div>
                                <Button
                                    appearance="subtle"
                                    onClick={() => handleBucketSelect('')}
                                    disabled={searchLoading}
                                >
                                    Clear
                                </Button>
                            </div>
                        </div>

                        {/* Search Input */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search
                            </label>
                            <div className="flex gap-2">
                                <div className="flex-1 relative">
            <AutoComplete
                    id="auto_complete"
                    data={searchTerms}
                                        value={searchTerm}
                                        onChange={handleChange}
                                        onSelect={handleSubmit}
                                        placeholder="Search S3 objects, buckets, or accounts..."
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
                                        onKeyUp={e => {
                                            if (e.key === 'Enter') {
                                                handleSubmit()
                                            }
                                        }}
                                    />
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Search className="h-5 w-5 text-gray-400" />
                                    </div>
                                </div>
                                <Button
                                    appearance="primary"
                                    loading={searchLoading}
                                    onClick={() => handleSubmit()}
                                    disabled={!searchTerm.trim()}
                                >
                                    <Search className="mr-2" />
                                    Search
                                </Button>
                                {hasActiveSearch && (
                                    <Button
                                        appearance="subtle"
                                        onClick={handleClearSearch}
                                    >
                                        Clear
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Search Status */}
                        {searchLoading && (
                            <div className="flex items-center text-sm text-gray-600">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                                Searching...
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Results Section */}
            <div className="flex-1 overflow-hidden">
                {searchLoading ? (
                    <div className="p-6">
                        <LoadingSkeleton type="table" rows={8} />
                    </div>
                ) : !hasResults && !hasActiveSearch ? (
                    <EmptyState 
                        type="no-results"
                        actions={[
                            { label: 'Clear Filters', onClick: handleClearSearch }
                        ]}
                    />
                ) : !hasResults && hasActiveSearch ? (
                    <EmptyState 
                        type="no-results"
                        title="No results found"
                        description="Try adjusting your search criteria or using wildcard search (*)"
                        actions={[
                            { label: 'Clear Search', onClick: handleClearSearch },
                            { label: 'Try Wildcard', onClick: () => handleSubmit('*') }
                        ]}
                    />
                ) : (
                    <Results 
                        searchState={searchState} 
                        setSearchState={actions.setSearchState} 
                        searchResults={searchResults} 
                        isLoading={searchLoading}
                        key="results" 
                    />
                )}
            </div>
        </div>
    );
};

export default Home;
