import React, { createContext, useContext, useReducer, useCallback } from 'react';

const AppContext = createContext();

// Action types
const ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_SEARCH_STATE: 'SET_SEARCH_STATE',
  SET_SEARCH_RESULTS: 'SET_SEARCH_RESULTS',
  SET_SELECTED_BUCKET: 'SET_SELECTED_BUCKET',
  SET_SELECTED_OBJECT: 'SET_SELECTED_OBJECT',
  SET_THEME: 'SET_THEME',
  SET_SIDEBAR_OPEN: 'SET_SIDEBAR_OPEN'
};

// Initial state
const initialState = {
  loading: false,
  error: null,
  searchState: {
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
  },
  searchResults: {},
  selectedBucket: '',
  selectedObject: null,
  theme: 'light',
  sidebarOpen: false
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    
    case ACTIONS.SET_SEARCH_STATE:
      return { ...state, searchState: action.payload };
    
    case ACTIONS.SET_SEARCH_RESULTS:
      return { ...state, searchResults: action.payload };
    
    case ACTIONS.SET_SELECTED_BUCKET:
      return { ...state, selectedBucket: action.payload };
    
    case ACTIONS.SET_SELECTED_OBJECT:
      return { ...state, selectedObject: action.payload };
    
    case ACTIONS.SET_THEME:
      return { ...state, theme: action.payload };
    
    case ACTIONS.SET_SIDEBAR_OPEN:
      return { ...state, sidebarOpen: action.payload };
    
    default:
      return state;
  }
};

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Action creators
  const setLoading = useCallback((loading) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: error });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  }, []);

  const setSearchState = useCallback((searchState) => {
    dispatch({ type: ACTIONS.SET_SEARCH_STATE, payload: searchState });
  }, []);

  const setSearchResults = useCallback((searchResults) => {
    dispatch({ type: ACTIONS.SET_SEARCH_RESULTS, payload: searchResults });
  }, []);

  const setSelectedBucket = useCallback((bucket) => {
    dispatch({ type: ACTIONS.SET_SELECTED_BUCKET, payload: bucket });
  }, []);

  const setSelectedObject = useCallback((object) => {
    dispatch({ type: ACTIONS.SET_SELECTED_OBJECT, payload: object });
  }, []);

  const setTheme = useCallback((theme) => {
    dispatch({ type: ACTIONS.SET_THEME, payload: theme });
  }, []);

  const setSidebarOpen = useCallback((open) => {
    dispatch({ type: ACTIONS.SET_SIDEBAR_OPEN, payload: open });
  }, []);

  const value = {
    ...state,
    actions: {
      setLoading,
      setError,
      clearError,
      setSearchState,
      setSearchResults,
      setSelectedBucket,
      setSelectedObject,
      setTheme,
      setSidebarOpen
    }
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
