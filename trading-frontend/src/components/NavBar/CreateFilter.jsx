import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const CreateFilter = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    const handlePanelClick = (path) => {
        navigate(path);
    };

    const getHighlightedPanel = () => {
        const path = location.pathname;
        if (path.includes('/analysis')) return 'analysis';
        if (path.includes('/filter')) return 'filter';
        return 'create';  // default route for orders
    };

    return (
        <ul className="create-filter flex gap-2">
            <li 
                onClick={() => handlePanelClick("/create")} 
                className={`cursor-pointer transition-all duration-200 px-2.5 py-1 rounded-md text-xs ${
                    getHighlightedPanel() === "create" 
                    ? "bg-cyan-600/50 text-white shadow-xs" 
                    : "text-slate-600 hover:bg-cyan-50/40 hover:text-cyan-600"
                }`}
            >
                Order
            </li>
            <li 
                onClick={() => handlePanelClick("/filter")} 
                className={`cursor-pointer transition-all duration-200 px-2.5 py-1 rounded-md text-xs ${
                    getHighlightedPanel() === "filter" 
                    ? "bg-cyan-600/50 text-white shadow-xs" 
                    : "text-slate-600 hover:bg-cyan-50/40 hover:text-cyan-600"
                }`}
            >
                Filter
            </li>
            <li 
                onClick={() => handlePanelClick("/analysis")} 
                className={`cursor-pointer transition-all duration-200 px-2.5 py-1 rounded-md text-xs ${
                    getHighlightedPanel() === "analysis" 
                    ? "bg-cyan-600/50 text-white shadow-xs" 
                    : "text-slate-600 hover:bg-cyan-50/40 hover:text-cyan-600"
                }`}
            >
                Analysis
            </li>
        </ul>
    );
}
export default CreateFilter;