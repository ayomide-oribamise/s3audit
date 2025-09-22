import React from "react";
import { useApp } from "context/AppContext";
import { api } from "services/api";
import useApiCall from "hooks/useApiCall";
import Tree from "components/Tree";
import LoadingSkeleton from "components/LoadingSkeleton";
import EmptyState from "components/EmptyState";

export const Navbar = () => {
    const { searchState, actions } = useApp();
    
    const { 
        data: treeData, 
        loading: isLoading, 
        error, 
        execute: fetchTree 
    } = useApiCall(api.getTree);

    React.useEffect(() => {
        fetchTree();
    }, [fetchTree]);

    const handleRetry = () => {
        fetchTree();
    };

    return (
        <div className="px-4 py-2">
            <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Browse Buckets
                </h3>
                {isLoading ? (
                    <LoadingSkeleton type="tree" rows={5} />
                ) : error ? (
                    <EmptyState 
                        type="search-error"
                        title="Failed to load navigation"
                        description={error.message || 'Unable to load bucket tree'}
                        actions={[
                            { label: 'Retry', onClick: handleRetry }
                        ]}
                    />
                ) : treeData && treeData.length > 0 ? (
                    <Tree 
                        data={treeData} 
                        searchState={searchState} 
                        setSearchState={actions.setSearchState} 
                    />
                ) : (
                    <EmptyState 
                        type="no-buckets"
                        title="No buckets available"
                        description="No S3 buckets found with your current permissions"
                        actions={[
                            { label: 'Refresh', onClick: handleRetry }
                        ]}
                    />
                )}
            </div>
        </div>
    );
};

export default Navbar;