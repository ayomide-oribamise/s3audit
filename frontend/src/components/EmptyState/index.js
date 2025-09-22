import React from 'react';
import { Button } from 'rsuite';
import { Search, Gear, Reload } from '@rsuite/icons';

const EmptyState = ({ 
  type = 'no-results', 
  title, 
  description, 
  actions = [], 
  icon: Icon = Search 
}) => {
  const getDefaultContent = () => {
    switch (type) {
      case 'no-results':
        return {
          title: 'No objects found',
          description: 'Try adjusting your search criteria or filters to find what you\'re looking for.',
        actions: [
          { label: 'Clear Filters', icon: Gear, action: 'clearFilters' },
          { label: 'Try Wildcard Search', icon: Search, action: 'wildcardSearch' }
        ]
        };
      
      case 'no-buckets':
        return {
          title: 'No buckets available',
          description: 'There are no S3 buckets accessible with your current permissions.',
        actions: [
          { label: 'Refresh', icon: Reload, action: 'refresh' }
        ]
        };
      
      case 'search-error':
        return {
          title: 'Search failed',
          description: 'Unable to perform search. Please check your connection and try again.',
        actions: [
          { label: 'Retry', icon: Reload, action: 'retry' }
        ]
        };
      
      default:
        return {
          title: title || 'Nothing to show',
          description: description || 'No data available at the moment.',
          actions: []
        };
    }
  };

  const content = getDefaultContent();

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {content.title}
      </h3>
      
      <p className="text-gray-600 text-center max-w-md mb-6">
        {content.description}
      </p>
      
      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center">
          {actions.map((action, index) => (
            <Button
              key={index}
              appearance={index === 0 ? 'primary' : 'default'}
              startIcon={action.icon && <action.icon />}
              onClick={action.onClick}
              className="min-w-0"
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
